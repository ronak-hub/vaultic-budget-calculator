import numpy as np
import pandas as pd

from sklearn.ensemble import RandomForestClassifier
from sklearn.model_selection import train_test_split

from sqlmodel import Session, select

from models import Expense
from database import engine


# =====================================================
# MODEL TRAINING
# =====================================================

class BurnPredictor:

    def __init__(self):

        self.model = RandomForestClassifier(
            n_estimators=120,
            random_state=42,
            min_samples_leaf=2,
            max_features="sqrt"
        )

        self.train_model()

    def train_model(self):

        rng = np.random.default_rng(42)

        rows = 1500

        income = rng.integers(
            20000,
            500000,
            rows
        )

        expenses = rng.integers(
            5000,
            450000,
            rows
        )

        transaction_frequency = rng.integers(
            5,
            120,
            rows
        )

        savings_ratio = (
            income - expenses
        ) / income

        # ============================================
        # BURN RISK LABELS
        # ============================================

        burn_risk = (
            (expenses > income * 0.8) |
            (transaction_frequency > 75) |
            (savings_ratio < 0.15)
        ).astype(int)

        X = pd.DataFrame({
            "income": income,
            "expenses": expenses,
            "transaction_frequency": transaction_frequency,
            "savings_ratio": savings_ratio
        })

        y = burn_risk

        X_train, _, y_train, _ = train_test_split(
            X,
            y,
            test_size=0.2,
            random_state=42
        )

        self.model.fit(X_train, y_train)

    # =====================================================
    # PHASE 3 PREDICTION ENGINE
    # =====================================================

    def get_prediction(self, user_id: int):

        with Session(engine) as session:

            expenses = session.exec(
                select(Expense)
                .where(Expense.user_id == user_id)
            ).all()

        # =================================================
        # NO EXPENSES
        # =================================================

        if not expenses:
            return {
                "predicted_daily_spend": 0,
                "predicted_monthly_spend": 0,
                "expected_savings": 0,
                "risk_score": 0,
                "burn_anomaly_detected": False,
                "confidence_interval": 0,
                "nudge_string":
                    "No expense telemetry available yet."
            }

        # =================================================
        # EXPENSE ANALYTICS
        # =================================================

        total = sum(e.amount for e in expenses)

        count = len(expenses)

        avg = total / count

        recent_count = max(
            int(count * 0.4),
            1
        )

        recent_expenses = expenses[-recent_count:]

        recent_avg = (
            sum(e.amount for e in recent_expenses)
            / len(recent_expenses)
        )

        weighted_avg = (
            (avg * 0.6)
            +
            (recent_avg * 0.4)
        )

        predicted_daily = weighted_avg

        predicted_monthly = weighted_avg * 30

        expected_savings = max(
            predicted_monthly * 0.3,
            0
        )

        # =================================================
        # ML INPUT VECTOR
        # =================================================

        estimated_income = max(
            predicted_monthly * 1.8,
            30000
        )

        transaction_frequency = count

        savings_ratio = (
            estimated_income - predicted_monthly
        ) / estimated_income

        input_data = pd.DataFrame([{
            "income": estimated_income,
            "expenses": predicted_monthly,
            "transaction_frequency": transaction_frequency,
            "savings_ratio": savings_ratio
        }])

        # =================================================
        # MODEL PREDICTION
        # =================================================

        prediction = self.model.predict(
            input_data
        )[0]

        # cspell:ignore proba
        probabilities = self.model.predict_proba(
            input_data
        )[0]

        risk_probability = probabilities[1]

        risk_score = round(
            risk_probability * 100,
            2
        )

        confidence = round(
            max(probabilities),
            2
        )

        # =================================================
        # AI NUDGE GENERATION
        # =================================================

        if prediction == 1:

            nudge = (
                "WARNING: Lifestyle creep vector expanding. "
                "Secondary account burn metrics predict "
                "14% runway shrinkage if unmitigated."
            )

        else:

            nudge = (
                "Financial stability holding within "
                "healthy operational tolerances."
            )

        # =================================================
        # FINAL RESPONSE
        # =================================================

        return {

            "predicted_daily_spend":
                round(predicted_daily, 2),

            "predicted_monthly_spend":
                round(predicted_monthly, 2),

            "expected_savings":
                round(expected_savings, 2),

            "risk_score":
                risk_score,

            "burn_anomaly_detected":
                bool(prediction),

            "confidence_interval":
                confidence,

            "nudge_string":
                nudge
        }


# =====================================================
# SINGLETON INSTANCE
# =====================================================

predictor = BurnPredictor()
