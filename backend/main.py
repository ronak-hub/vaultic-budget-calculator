# =====================================
# BUDGET CALCULATOR + PHASE 3 ENGINE
# =====================================

from collections import defaultdict
from datetime import datetime
from math import ceil, log
import os
from typing import Dict, List
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlmodel import SQLModel, Session, select

from auth import LoginRequest, RegisterRequest, login_user, register_user
from database import create_db_and_tables, engine
from models import Expense, User
from security import hash_password

from ml import predictor


# =====================================
# REQUEST MODELS
# =====================================

class BudgetRequest(SQLModel):
    user_id: int
    monthly_income: float


class UserCreate(SQLModel):
    name: str


class ExpenseCreate(SQLModel):
    user_id: int
    title: str
    amount: float
    category: str = "General"


# =====================================
# FASTAPI INIT
# =====================================

app = FastAPI()

cors_origins = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,"
        "http://localhost:5174,http://127.0.0.1:5174",
    ).split(",")
    if origin.strip()
]


# =====================================
# CORS FIX
# =====================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# =====================================
# HEALTH CHECK
# =====================================

@app.get("/")
def health():

    return {
        "status": "Vaultic backend online"
    }


@app.get("/health")
def health_check():
    return {"status": "ok"}


@app.on_event("startup")
def on_startup():
    create_db_and_tables()


@app.post("/api/auth/register")
def api_register(request: RegisterRequest):
    return register_user(request)


@app.post("/api/auth/login")
def api_login(request: LoginRequest):
    return login_user(request)


@app.get("/api/users")
def get_users():
    with Session(engine) as session:
        users = session.exec(select(User)).all()

    return {
        "users": [
            {
                "id": user.id,
                "name": user.name,
                "email": user.email,
            }
            for user in users
        ]
    }


@app.post("/api/users")
def create_user(request: UserCreate):
    with Session(engine) as session:
        generated_email = (
            f"{request.name.strip().lower().replace(' ', '.')}_{uuid4().hex[:6]}@vaultic.app"
        )

        user = User(
            name=request.name.strip(),
            email=generated_email,
            password_hash=hash_password("vaultic123"),
        )

        session.add(user)
        session.commit()
        session.refresh(user)

    return {
        "status": "success",
        "user": {
            "id": user.id,
            "name": user.name,
            "email": user.email,
        },
    }


@app.get("/api/expenses/{user_id}")
def get_expenses(user_id: int):
    with Session(engine) as session:
        expenses = session.exec(
            select(Expense)
            .where(Expense.user_id == user_id)
            .order_by(Expense.created_at.desc())
        ).all()

    return {
        "data": expenses
    }


@app.post("/api/expenses", responses={404: {"description": "User not found"}})
def add_expense(request: ExpenseCreate):
    with Session(engine) as session:
        if session.get(User, request.user_id) is None:
            raise HTTPException(
                status_code=404,
                detail="User not found",
            )

        expense = Expense(**request.dict())
        session.add(expense)
        session.commit()
        session.refresh(expense)

    return {
        "status": "success",
        "data": expense,
    }


@app.delete("/api/expenses/{expense_id}", responses={404: {"description": "Expense not found"}})
def delete_expense(expense_id: int):
    with Session(engine) as session:
        expense = session.get(Expense, expense_id)

        if expense is None:
            raise HTTPException(
                status_code=404,
                detail="Expense not found",
            )

        session.delete(expense)
        session.commit()

    return {
        "status": "success"
    }


@app.get("/api/analytics/{user_id}")
def get_analytics(user_id: int):
    with Session(engine) as session:
        expenses = session.exec(
            select(Expense).where(Expense.user_id == user_id)
        ).all()

    total_expenses = round(sum(e.amount for e in expenses), 2)
    expense_count = len(expenses)
    average_expense = (
        round(total_expenses / expense_count, 2)
        if expense_count
        else 0
    )

    highest_expense = None
    if expenses:
        top_expense = max(expenses, key=lambda item: item.amount)
        highest_expense = {
            "title": top_expense.title,
            "amount": top_expense.amount,
        }

    return {
        "data": {
            "total_expenses": total_expenses,
            "expense_count": expense_count,
            "average_expense": average_expense,
            "highest_expense": highest_expense,
        }
    }


@app.get("/api/category-summary/{user_id}")
def get_category_summary(user_id: int):
    with Session(engine) as session:
        expenses = session.exec(
            select(Expense).where(Expense.user_id == user_id)
        ).all()

    summary: Dict[str, float] = {}
    for expense in expenses:
        summary[expense.category] = (
            summary.get(expense.category, 0) + expense.amount
        )

    return {
        "data": summary
    }


@app.get("/api/monthly-trend/{user_id}")
def get_monthly_trend(user_id: int):
    with Session(engine) as session:
        expenses = session.exec(
            select(Expense).where(Expense.user_id == user_id)
        ).all()

    trend: Dict[str, float] = defaultdict(float)
    for expense in expenses:
        month_label = expense.created_at.strftime("%b %Y")
        trend[month_label] += expense.amount

    sorted_trend = sorted(
        trend.items(),
        key=lambda item: datetime.strptime(item[0], "%b %Y"),
    )

    return {
        "data": [
            {"date": label, "amount": amount}
            for label, amount in sorted_trend
        ]
    }


@app.get("/api/predict/{user_id}")
@app.get("/api/prediction/{user_id}")
def get_prediction(user_id: int):
    prediction = predictor.get_prediction(user_id)
    return {
        "data": prediction
    }


# =====================================
# MAIN ENGINE
# =====================================

@app.post("/api/calculate-budget")
def calculate_budget(request: BudgetRequest):

    with Session(engine) as session:

        expenses = session.exec(
            select(Expense).where(
                Expense.user_id == request.user_id
            )
        ).all()

    # =====================================
    # CORE FINANCIALS
    # =====================================

    total_expenses = sum(
        e.amount for e in expenses
    )

    savings = request.monthly_income * 0.20

    wants = max(
        request.monthly_income
        - total_expenses
        - savings,
        0
    )

    # =====================================
    # PHASE 3:
    # RUNWAY FORECAST ENGINE
    # =====================================

    monthly_savings_velocity = savings

    # =====================================
    # TARGET FINANCIAL POOL
    # =====================================

    target_financial_pool = (
        total_expenses * 12
    ) / 0.06

    # =====================================
    # COMPOUND GROWTH RATE
    # =====================================

    r = 0.12 / 12

    # =====================================
    # SAFETY CHECK
    # =====================================

    if monthly_savings_velocity <= 0:

        months_required = 0
        years_remaining = 0

        target_exit_date = "Unavailable"

    else:

        months_required = ceil(

            log(
                1 + (
                    (
                        target_financial_pool * r
                    )
                    /
                    monthly_savings_velocity
                )
            )
            /
            log(1 + r)

        )

        years_remaining = round(
            months_required / 12,
            1
        )

        # =====================================
        # TARGET DATE CALCULATION
        # =====================================

        current_date = datetime.now()

        target_year = (
            current_date.year
            + (months_required // 12)
        )

        target_month = (
            current_date.month
            + (months_required % 12)
        )

        if target_month > 12:

            target_month -= 12
            target_year += 1

        target_exit_date = datetime(
            target_year,
            target_month,
            1
        ).strftime("%B %Y")

    # =====================================
    # AI ENGINE
    # =====================================

    ai_result = predictor.get_prediction(
        request.user_id
    )

    # =====================================
    # FINAL RESPONSE
    # =====================================

    return {

        "status": "success",

        "data": {

            # =================================
            # PHASE 2 VALUES
            # =================================

            "income":
                request.monthly_income,

            "essentials":
                total_expenses,

            "wants":
                wants,

            "savings":
                savings,

            "total_expenses":
                total_expenses,

            # =================================
            # PHASE 3 FORECAST ENGINE
            # =================================

            "monthly_savings_velocity":
                round(monthly_savings_velocity, 2),

            "target_financial_freedom_pool":
                round(target_financial_pool, 2),

            "forecast_metrics": {

                "months_required":
                    months_required,

                "years_remaining":
                    years_remaining,

                "target_exit_date":
                    target_exit_date
            },

            # =================================
            # AI TELEMETRY
            # =================================

            "ai_anomaly_insight": {

                "risk_score":
                    ai_result["risk_score"],

                "burn_anomaly_detected":
                    ai_result["burn_anomaly_detected"],

                "confidence_interval":
                    ai_result["confidence_interval"],

                "nudge_string":
                    ai_result["nudge_string"]
            },

            # =================================
            # EXISTING PREDICTION DATA
            # =================================

            "prediction_metrics": {

                "predicted_daily_spend":
                    ai_result["predicted_daily_spend"],

                "predicted_monthly_spend":
                    ai_result["predicted_monthly_spend"],

                "expected_savings":
                    ai_result["expected_savings"]
            }
        }
    }
