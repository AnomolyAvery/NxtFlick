from fastapi import APIRouter, HTTPException, status
from models.user import User, UserPublic
from schemas.user import UserCreate, UserUpdate
from database import SessionDep
from dependencies import CurrentUser
from sqlmodel import select
from security import hash_password

router = APIRouter(
    tags=["users"],
    prefix="/v1/users"
)


@router.post("", response_model=UserPublic, status_code=status.HTTP_201_CREATED)
def create_user(
    body: UserCreate,
    session: SessionDep,
):
    email = body.email.lower()

    if session.exec(select(User).where(User.email == email)).first():
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered"
        )

    user = User(
        email=email,
        hashed_password=hash_password(body.password),
        first_name=body.first_name,
        last_name=body.last_name,
    )

    session.add(user)
    session.commit()
    session.refresh(user)

    return user


@router.get("/me", response_model=UserPublic)
def read_me(current_user: CurrentUser):
    return current_user


@router.patch("/me", response_model=UserPublic)
def update_me(
    body: UserUpdate,
    current_user: CurrentUser,
    session: SessionDep,
):
    if body.email is not None:
        email = body.email.lower()
        if email != current_user.email:
            taken = session.exec(select(User).where(
                User.email == email)).first()
            if taken:
                raise HTTPException(
                    status_code=status.HTTP_409_CONFLICT,
                    detail="Email already registered"
                )

            current_user.email = email

    if body.password is not None:
        current_user.hashed_password = hash_password(body.password)

    session.add(current_user)
    session.commit()
    session.refresh(current_user)
    return current_user
