from typing import Annotated
from fastapi import APIRouter, Response, HTTPException, Depends, Cookie, status
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from security import create_access_token, create_refresh_token, verify_password, decode_token
from config import settings
from database import SessionDep
from sqlmodel import select
from models.user import User

router = APIRouter(
    tags=["auth"],
    prefix="/v1/auth"
)


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


def set_refresh_token(response: Response, user_id: int):
    response.set_cookie(
        key="refresh_token",
        value=create_refresh_token(user_id),
        max_age=settings.refresh_token_expire_days * 24 * 60 * 60,
        httponly=True,
        secure=settings.cookie_secure,
        samesite="lax",
        path="/v1/auth",
    )


@router.post("/login", response_model=Token)
def login(
    form: Annotated[OAuth2PasswordRequestForm, Depends()],
    session: SessionDep,
    response: Response
):
    user = session.exec(select(User).where(
        User.email == form.username.lower())).first()

    if (user is None or user.id is None) or not verify_password(form.password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"}
        )

    set_refresh_token(response, user.id)
    return Token(access_token=create_access_token(user.id))


@router.post("/refresh", response_model=Token)
def refresh(
    session: SessionDep,
    refresh_token: Annotated[str | None, Cookie()] = None,
):
    user_id = decode_token(
        refresh_token, "refresh") if refresh_token is not None else None
    user = session.get(User, user_id) if user_id is not None else None

    if user is None or user.id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token"
        )

    return Token(access_token=create_access_token(user.id))


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(response: Response):
    response.delete_cookie("refresh_token", path="/v1/auth")
