from pydantic import BaseModel

from sqlmodel import Session, select

from database import engine
from models import User

from security import (
    hash_password,
    verify_password,
    create_access_token
)


class RegisterRequest(BaseModel):
    name: str
    email: str
    password: str


class LoginRequest(BaseModel):
    email: str
    password: str


def register_user(
    request: RegisterRequest
):
    with Session(engine) as session:

        if session.exec(
            select(User).where(
                User.email == request.email
            )
        ).first():
            return {
                "status": "error",
                "message": "Email already exists"
            }

        user = User(
            name=request.name,
            email=request.email,
            password_hash=hash_password(
                request.password
            )
        )

        session.add(user)
        session.commit()
        session.refresh(user)

        return {
            "status": "success",
            "message": "User registered successfully"
        }


def login_user(
    request: LoginRequest
):
    with Session(engine) as session:

        user = session.exec(
            select(User).where(
                User.email == request.email
            )
        ).first()

        if not user:
            return {
                "status": "error",
                "message": "Invalid email or password"
            }

        if not verify_password(
            request.password,
            user.password_hash
        ):
            return {
                "status": "error",
                "message": "Invalid email or password"
            }

        token = create_access_token(
            {
                "user_id": user.id,
                "email": user.email
            }
        )

        return {
            "status": "success",
            "access_token": token,
            "user": {
                "id": user.id,
                "name": user.name,
                "email": user.email
            }
        }