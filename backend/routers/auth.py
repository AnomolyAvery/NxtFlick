from typing import Annotated
from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.security import OAuth2PasswordRequestForm
from schemas.auth import Token
from services.auth import AuthServiceDep

router = APIRouter(
    tags=["auth"],
    prefix="/v1/auth"
)


@router.post("/login", response_model=Token)
def login(
    form: Annotated[OAuth2PasswordRequestForm, Depends()],
    service: AuthServiceDep,
):
    token = service.authenticate(form.username, form.password)
    if token is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
            headers={"WWW-Authenticate": "Bearer"},
        )

    return token


@router.post("/refresh", response_model=Token)
def refresh(
    service: AuthServiceDep
):
    token = service.refresh_acccess()
    if token is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired refresh token"
        )

    return token


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT)
def logout(service: AuthServiceDep):
    service.logout()
