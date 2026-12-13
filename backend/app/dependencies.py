"""Shared FastAPI dependencies for multi-user session lookup."""
from typing import Optional

from fastapi import Depends, Header, HTTPException, Query
from sqlalchemy.orm import Session

from app.database import get_db
from app.models import User


def get_current_user_id(
    user_id: Optional[int] = Query(default=None),
    x_user_id: Optional[int] = Header(default=None, alias="X-User-Id"),
) -> int:
    """Resolve active user_id from query param or X-User-Id header, defaulting to 1."""
    if user_id is not None:
        return user_id
    if x_user_id is not None:
        return x_user_id
    return 1


def get_current_user(
    current_user_id: int = Depends(get_current_user_id),
    db: Session = Depends(get_db),
) -> User:
    """Load the active User row or raise 404."""
    user = db.query(User).filter(User.id == current_user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user
