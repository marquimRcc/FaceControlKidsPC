"""Testes unitarios do responder mDNS leve (controle-remoto-pckids.local)."""
from __future__ import annotations

import socket
import struct
import unittest

from unittest.mock import MagicMock

from safepckids.mdns_responder import (
    DEFAULT_REMOTE_HOSTNAME,
    MDNS_ADDR,
    MDNS_PORT,
    MdnsResponder,
    _encode_dns_name,
    _is_usable_lan_ip,
    _match_mdns_question,
    build_mdns_a_response,
    should_answer_mdns_query,
)


def _build_query(name: str, qtype: int = 1, qclass: int = 1) -> bytes:
    header = struct.pack("!HHHHHH", 0x1234, 0x0000, 1, 0, 0, 0)
    return header + _encode_dns_name(name) + struct.pack("!HH", qtype, qclass)


class TestMdnsResponder(unittest.TestCase):
    def test_matches_target_hostname_case_insensitive(self):
        q = _build_query("Controle-Remoto-PCKids.local", qtype=1)
        self.assertTrue(should_answer_mdns_query(q, DEFAULT_REMOTE_HOSTNAME))

    def test_ignores_other_hostnames_and_responses(self):
        other = _build_query("outro-pc.local", qtype=1)
        self.assertFalse(should_answer_mdns_query(other, DEFAULT_REMOTE_HOSTNAME))

        resp = build_mdns_a_response(DEFAULT_REMOTE_HOSTNAME, "192.168.0.51")
        self.assertFalse(should_answer_mdns_query(resp, DEFAULT_REMOTE_HOSTNAME))

    def test_build_response_encodes_a_record_and_ip(self):
        pkt = build_mdns_a_response(DEFAULT_REMOTE_HOSTNAME, "192.168.0.51", ttl=60)
        txid, flags, qd, an, ns, ar = struct.unpack("!HHHHHH", pkt[:12])
        self.assertEqual((txid, flags, qd, an, ns, ar), (0, 0x8400, 0, 1, 0, 0))
        self.assertTrue(pkt.endswith(socket.inet_aton("192.168.0.51")))

    def test_is_usable_lan_ip_filters_loopback_and_apipa(self):
        self.assertFalse(_is_usable_lan_ip(""))
        self.assertFalse(_is_usable_lan_ip("0.0.0.0"))
        self.assertFalse(_is_usable_lan_ip("127.0.0.1"))
        self.assertFalse(_is_usable_lan_ip("169.254.212.71"))
        self.assertTrue(_is_usable_lan_ip("192.168.0.24"))

    def test_match_mdns_question_detects_unicast_qu_bit(self):
        q_mc = _build_query(DEFAULT_REMOTE_HOSTNAME, qtype=1, qclass=1)
        q_qu = _build_query(DEFAULT_REMOTE_HOSTNAME, qtype=1, qclass=0x8001)
        self.assertEqual(_match_mdns_question(q_mc, DEFAULT_REMOTE_HOSTNAME), (True, False))
        self.assertEqual(_match_mdns_question(q_qu, DEFAULT_REMOTE_HOSTNAME), (True, True))

    def test_sync_network_reannounces_when_lan_ip_becomes_available_after_boot(self):
        ips = iter(["127.0.0.1", "192.168.0.24", "192.168.0.24"])
        current = {"ip": "127.0.0.1"}

        def provider():
            try:
                current["ip"] = next(ips)
            except StopIteration:
                pass
            return current["ip"]

        responder = MdnsResponder(DEFAULT_REMOTE_HOSTNAME, ip_provider=provider, announce_interval=30.0)
        fake_sock = MagicMock()
        responder._sock = fake_sock
        responder._joined_ip = None

        # Primeiro ciclo ainda sem DHCP (127.0.0.1): nao anuncia nem fixa IP
        responder._sync_network()
        fake_sock.sendto.assert_not_called()
        self.assertIsNone(responder._joined_ip)

        # Assim que o DHCP entrega 192.168.0.24: reconfigura multicast e anuncia
        responder._sync_network()
        self.assertEqual(responder._joined_ip, "192.168.0.24")
        fake_sock.sendto.assert_called_once()
        payload, dest = fake_sock.sendto.call_args[0]
        self.assertEqual(dest, (MDNS_ADDR, MDNS_PORT))
        self.assertTrue(payload.endswith(socket.inet_aton("192.168.0.24")))


if __name__ == "__main__":
    unittest.main()
