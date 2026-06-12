import { create } from "zustand";

export type BudgetData = {
  income?: number;
  total_expenses?: number;
  essentials?: number;
  wants?: number;
  savings?: number;
  ai_anomaly_insight?: {
    risk_score?: number;
    confidence_interval?: number;
  };
  forecast_metrics?: {
    years_remaining?: number;
  };
  target_financial_freedom_pool?: number;
};

interface FinanceState {

  monthlyIncome: number;

  setMonthlyIncome: (
    income: number
  ) => void;

  budgetData: BudgetData | null;

  setBudgetData: (
    data: BudgetData | null
  ) => void;
}

export const useFinanceStore =
  create<FinanceState>((set) => ({

    monthlyIncome: 50000,

    budgetData: null,

    setMonthlyIncome: (income) =>
      set({
        monthlyIncome: income
      }),

    setBudgetData: (data) =>
      set({
        budgetData: data
      })
}));
