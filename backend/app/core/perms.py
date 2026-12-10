"""Role helpers + optional-auth dependency shared by the repository and indicator endpoints."""
from typing import Optional

from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from jose import JWTError
from sqlalchemy.orm import Session

from backend.app.core.config import settings
from backend.app.core.security import decode_token, is_token_blacklisted
from backend.app.db.database import get_db
from backend.app.models.user import User

STAFF_ROLES = {"SUPERADMIN", "MODERATOR", "CONTENTEDITOR"}
CONTRIBUTOR_ROLES = STAFF_ROLES | {"UNIVERSITY", "RESEARCHER"}

_optional_scheme = OAuth2PasswordBearer(tokenUrl=f"{settings.API_V1_STR}/auth/login", auto_error=False)


def norm_role(user: Optional[User]) -> str:
    return str(user.role).upper().replace(" ", "").replace("_", "") if user is not None and user.role else ""


def is_staff(user: Optional[User]) -> bool:
    return norm_role(user) in STAFF_ROLES


def is_contributor(user: Optional[User]) -> bool:
    return norm_role(user) in CONTRIBUTOR_ROLES


def get_optional_user(token: Optional[str] = Depends(_optional_scheme), db: Session = Depends(get_db)) -> Optional[User]:
    """Returns the logged-in user, or None for anonymous / invalid tokens (public pages)."""
    if not token:
        return None
    try:
        payload = decode_token(token)
        if payload.get("type", "access") != "access" or not payload.get("jti") or not payload.get("sub"):
            return None
        if is_token_blacklisted(payload["jti"], db):
            return None
        user = db.query(User).filter(User.id == int(payload["sub"])).first()
    except (JWTError, ValueError):
        return None
    return user if user is not None and user.is_active else None


def require_staff_user(user: User) -> User:
    if not is_staff(user):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN,
                            detail="Bu amal faqat Moderator yoki Superadmin uchun ruxsat etilgan.")
    return user


def require_contributor_user(user: User) -> User:
    if not is_contributor(user):
        raise HTTPException(status_code=status.HTTP_403_FORBIDDEN,
                            detail="Ma'lumot kiritish uchun Universitet, Tadqiqotchi, Moderator yoki Admin roli talab qilinadi.")
    return user
