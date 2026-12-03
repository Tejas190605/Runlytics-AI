from datetime import UTC, datetime, timedelta

from jose import JWTError, jwt
from pwdlib import PasswordHash

from app.core.config import get_settings

password_hash = PasswordHash.recommended()


def hash_password(value: str) -> str:
    return password_hash.hash(value)


def verify_password(value: str, hashed: str) -> bool:
    return password_hash.verify(value, hashed)


def token_for(subject: str) -> str:
    settings = get_settings()
    now = datetime.now(UTC)
    return jwt.encode(
        {
            "sub": subject,
            "iss": settings.jwt_issuer,
            "iat": now,
            "exp": now + timedelta(minutes=settings.access_token_expire_minutes),
        },
        settings.jwt_secret,
        algorithm="HS256",
    )


def subject_from(token: str) -> str:
    settings = get_settings()
    try:
        return str(
            jwt.decode(
                token, settings.jwt_secret, algorithms=["HS256"], issuer=settings.jwt_issuer
            )["sub"]
        )
    except (JWTError, KeyError) as exc:
        raise ValueError("Invalid authentication token") from exc
