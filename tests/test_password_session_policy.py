import tempfile
import unittest
from pathlib import Path

from safepckids.password_session_policy import (
    PasswordSessionDecision as D,
    decide_unidentified_session as decide,
)
from safepckids.storage import Storage


class PasswordSessionPolicyTests(unittest.TestCase):
    def test_waits_during_grace(self):
        self.assertIs(decide(5, "NO_FACE", False), D.WAIT)

    def test_unrecognized_face_locks_after_grace(self):
        self.assertIs(decide(25, "DENY_UNKNOWN", False), D.LOCK_UNRECOGNIZED)

    def test_busy_camera_tolerated(self):
        self.assertIs(decide(600, "ERROR_CAMERA", False), D.WAIT)

    def test_timeout_after_30_minutes(self):
        self.assertIs(decide(1800, "ERROR_CAMERA", False), D.LOCK_TIMEOUT)

    def test_pending_lockout_requires_recognition(self):
        self.assertIs(decide(21, None, True), D.LOCK_UNRECOGNIZED)
        self.assertIs(decide(5, None, True), D.WAIT)

    def test_lockout_flag_roundtrip(self):
        with tempfile.TemporaryDirectory() as d:
            store = Storage(Path(d) / "t.db")
            self.assertFalse(store.is_password_lockout_active())
            store.set_password_lockout()
            self.assertTrue(store.is_password_lockout_active())
            store.clear_password_lockout()
            self.assertFalse(store.is_password_lockout_active())
            store.close()


if __name__ == "__main__":
    unittest.main()
