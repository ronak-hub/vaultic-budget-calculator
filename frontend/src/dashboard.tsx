import { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import Navbar from "./components/Navbar";
import OverviewCards from "./components/overviewcards";
import ExpenseForm from "./components/ExpenseForm";
import ExpenseList from "./components/ExpenseList";

import AnalyticsPanel from "./components/AnalyticsPanel";
import BudgetPanel from "./components/BudgetPanel";
import PredictionPanel from "./components/PredictionPanel";
import { API_BASE_URL } from "./services/config";

interface Expense {
  id: number;
  title: string;
  amount: number;
  category: string;
}

interface AnalyticsData {
  total_expenses: number;
  expense_count: number;
  average_expense: number;
}

export default function Dashboard() {
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState("dashboard");

  const [userId] = useState<number | null>(() => {
    const user = localStorage.getItem("user");
    return user ? JSON.parse(user).id : null;
  });

  const [expenses, setExpenses] = useState<Expense[]>([]);

  const [analytics, setAnalytics] = useState<AnalyticsData>({
    total_expenses: 0,
    expense_count: 0,
    average_expense: 0,
  });

  const [loading, setLoading] = useState(true);

  const loadDashboardData = useCallback(async (id: number) => {
    try {
      setLoading(true);

      const [expenseRes, analyticsRes] = await Promise.all([
        fetch(`${API_BASE_URL}/api/expenses/${id}`),
        fetch(`${API_BASE_URL}/api/analytics/${id}`)
      ]);

      const expenseResult = await expenseRes.json();
      const analyticsResult = await analyticsRes.json();

      // ✅ FIXED RESPONSE HANDLING
      setExpenses(expenseResult.data || []);
      setAnalytics(analyticsResult.data || {
        total_expenses: 0,
        expense_count: 0,
        average_expense: 0,
      });

    } catch (error) {
      console.error("Dashboard Error:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const user = localStorage.getItem("user");

    if (!token || !user) {
      navigate("/");
      return;
    }

    if (userId !== null) {
      // schedule the data load to avoid calling setState synchronously inside the effect
      const t = setTimeout(() => {
        loadDashboardData(userId);
      }, 0);

      return () => clearTimeout(t);
    }
  }, [userId, navigate, loadDashboardData]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0d0d0d] text-white flex items-center justify-center">
        Loading Dashboard...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white flex">

      {/* ================= SIDEBAR ================= */}
      <div className="w-64 fixed h-full bg-[#0b0b0b] border-r border-white/10 p-4">

        <h2 className="text-xl font-bold text-[#FF4500] mb-6">
          Vaultic
        </h2>

        <button
          onClick={() => setActiveTab("dashboard")}
          className={`w-full text-left px-4 py-2 rounded-lg mb-2 ${
            activeTab === "dashboard"
              ? "bg-[#FF4500]"
              : "hover:bg-white/10"
          }`}
        >
          📊 Dashboard
        </button>

        <button
          onClick={() => setActiveTab("analytics")}
          className={`w-full text-left px-4 py-2 rounded-lg mb-2 ${
            activeTab === "analytics"
              ? "bg-[#FF4500]"
              : "hover:bg-white/10"
          }`}
        >
          📈 Analytics
        </button>

        <button
          onClick={() => setActiveTab("predictions")}
          className={`w-full text-left px-4 py-2 rounded-lg mb-2 ${
            activeTab === "predictions"
              ? "bg-[#FF4500]"
              : "hover:bg-white/10"
          }`}
        >
          🧠 Predictions
        </button>

        <button
          onClick={() => setActiveTab("budget")}
          className={`w-full text-left px-4 py-2 rounded-lg ${
            activeTab === "budget"
              ? "bg-[#FF4500]"
              : "hover:bg-white/10"
          }`}
        >
          💰 Budget
        </button>

      </div>

      {/* ================= MAIN CONTENT ================= */}
      <div className="ml-64 flex-1">

        <Navbar />

        <div className="max-w-7xl mx-auto p-6 space-y-6">

          {/* ================= DASHBOARD ================= */}
          {activeTab === "dashboard" && (
            <>
              <OverviewCards
                totalExpenses={analytics.total_expenses}
                expenseCount={analytics.expense_count}
                averageExpense={analytics.average_expense}
              />

                  {userId !== null && (
                    <ExpenseForm
                      userId={userId}
                      onExpenseAdded={() => loadDashboardData(userId)}
                    />
                  )}

              <ExpenseList expenses={expenses} />
            </>
          )}

          {/* ================= ANALYTICS ================= */}
          {activeTab === "analytics" && (
            <AnalyticsPanel />
          )}

          {/* ================= PREDICTIONS ================= */}
          {activeTab === "predictions" && (
            <PredictionPanel />
          )}

          {/* ================= BUDGET ================= */}
          {activeTab === "budget" && (
            <BudgetPanel />
          )}

        </div>
      </div>

    </div>
  );
}