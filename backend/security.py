from typing import Any, Literal
from pwdlib import PasswordHash
from datetime import UTC, datetime, timedelta
from config import settings
import jwt

TokenType = Literal['access', 'refresh']

password_hasher = PasswordHash.recommended()


def hash_password(password: str) -> str:
    return password_hasher.hash(password)


def verify_password(password: str, hashed_password: str) -> bool:
    return password_hasher.verify(password, hashed_password)


def _create_token(user_id: int, token_type: TokenType, lifetime: timedelta) -> str:
    payload: dict[str, Any] = {
        "sub": str(user_id),
        "type": token_type,
        "exp": datetime.now(UTC) + lifetime,
    }

    return jwt.encode(payload, settings.secret_key, algorithm="HS256")


def create_access_token(user_id: int) -> str:
    return _create_token(
        user_id,
        token_type="access",
        lifetime=timedelta(minutes=settings.access_token_expire_minutes)
    )


def create_refresh_token(user_id: int) -> str:
    return _create_token(
        user_id,
        token_type="refresh",
        lifetime=timedelta(days=settings.refresh_token_expire_days)
    )


def decode_token(token: str, token_type: TokenType) -> int | None:
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=["HS256"])
        if payload.get('type') != token_type:
            return None
        return int(payload['sub'])
    except (jwt.InvalidTokenError, KeyError, ValueError):
        return None
