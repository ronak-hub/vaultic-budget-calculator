from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

class BudgetRequest(BaseModel):
    monthly_income: float

@app.get("/")
def home():
    return {"message": "Vaultic Backend Running"}

@app.post("/api/calculate-budget")
def calculate_budget(request: BudgetRequest):
    income = request.monthly_income

    return {
        "status": "success",
        "data": {
            "income": income,
            "essentials": income * 0.50,
            "wants": income * 0.30,
            "savings": income * 0.20,
        },
    }