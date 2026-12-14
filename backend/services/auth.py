from typing import Annotated
from fastapi import Response, Depends, Cookie
from sqlmodel import select
from models.user import User
from schemas.auth import Token
from dependencies import SessionDep
from security import create_access_token, create_refresh_token, verify_password, decode_token
from config import settings


REFRESH_COOKIE_NAME = "refresh_token"


class AuthService:

    def __init__(self,
                 session: SessionDep, response: Response,
                 refresh_token: Annotated[str | None,
                                          Cookie(alias=REFRESH_COOKIE_NAME)] = None
                 ) -> None:
        self.session = session
        self.response = response
        self.refresh_token = refresh_token

    def _set_refresh_cookie(self, user_id: int) -> None:
        self.response.set_cookie(
            key=REFRESH_COOKIE_NAME,
            value=create_refresh_token(user_id),
            max_age=settings.refresh_token_expire_days * 24 * 60 * 60,
            httponly=True,
            secure=settings.cookie_secure,
            samesite=settings.cookie_mode,
            path="/v1/auth"
        )

    def refresh_acccess(self) -> Token | None:
        """
            Generate a new access token if refresh token cookie is present
        """
        user_id = decode_token(
            self.refresh_token, "refresh") if self.refresh_token is not None else None
        user = self.session.get(User, user_id) if user_id is not None else None

        if user is None or user.id is None:
            return None
        return Token(access_token=create_access_token(user.id))

    def authenticate(self, email: str, password: str) -> Token | None:
        """
            Authenticate a user via email + password, 
            set refresh token cookie, and generate access token
        """
        user = self.session.exec(
            select(User).where(User.email == email.lower())
        ).first()

        if (user is None or user.id is None) or not verify_password(password, user.hashed_password):
            return None

        self._set_refresh_cookie(user.id)
        return Token(access_token=create_access_token(user_id=user.id))

    def logout(self) -> None:
        """
            Delete the refresh token cookie so no subsequent request
            can generate a new access token
        """
        self.response.delete_cookie("refresh_token", path="/v1/auth")


def get_auth_service(
        session: SessionDep,
        response: Response,
        refresh_token: Annotated[str | None,
                                 Cookie(alias=REFRESH_COOKIE_NAME)] = None
) -> AuthService:
    return AuthService(session, response, refresh_token)


AuthServiceDep = Annotated[AuthService, Depends(get_auth_service)]
