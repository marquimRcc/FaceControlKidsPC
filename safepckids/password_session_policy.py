"""Politica para sessoes da conta Filhos iniciadas sem reconhecimento facial (senha/PIN).

Funcao pura (sem I/O) para ser testavel. Regras:
- Sessao sem crianca identificada vale no maximo ``max_seconds`` (padrao 30 min).
- Se rosto nao reconhecido (NO_FACE/DENY_UNKNOWN) apos ``grace_seconds``, bloqueia.
- Se ja existe bloqueio pendente (``lockout_active``), exige reconhecimento em ``grace_seconds``.
- Webcam ocupada (ERROR_CAMERA) e tolerada: so vale o limite maximo (ou lockout pendente).
O bloqueio persiste ate reconhecimento facial ou liberacao pelos pais.
"""
from __future__ import annotations

from enum import Enum
from typing import Optional

DEFAULT_MAX_SECONDS = 30 * 60.0
DEFAULT_GRACE_SECONDS = 20.0
UNRECOGNIZED_STATUSES = frozenset({"NO_FACE", "DENY_UNKNOWN"})


class PasswordSessionDecision(Enum):
    WAIT = "wait"
    LOCK_TIMEOUT = "lock_timeout"
    LOCK_UNRECOGNIZED = "lock_unrecognized"


def decide_unidentified_session(
    elapsed_seconds: float,
    last_face_status: Optional[str],
    lockout_active: bool,
    max_seconds: float = DEFAULT_MAX_SECONDS,
    grace_seconds: float = DEFAULT_GRACE_SECONDS,
) -> PasswordSessionDecision:
    if elapsed_seconds >= max_seconds:
        return PasswordSessionDecision.LOCK_TIMEOUT
    if elapsed_seconds >= grace_seconds and (
        lockout_active or last_face_status in UNRECOGNIZED_STATUSES
    ):
        return PasswordSessionDecision.LOCK_UNRECOGNIZED
    return PasswordSessionDecision.WAIT
