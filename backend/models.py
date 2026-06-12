from typing import Optional
from datetime import datetime

from sqlmodel import SQLModel, Field


class User(SQLModel, table=True):
    id: Optional[int] = Field(
        default=None,
        primary_key=True
    )

    name: str

    email: str = Field(
        unique=True,
        index=True
    )

    password_hash: str


class Expense(SQLModel, table=True):
    id: Optional[int] = Field(
        default=None,
        primary_key=True
    )

    user_id: int = Field(
        foreign_key="user.id"
    )

    title: str
    amount: float

    category: str = "General"

    created_at: datetime = Field(
        default_factory=datetime.utcnow
    )