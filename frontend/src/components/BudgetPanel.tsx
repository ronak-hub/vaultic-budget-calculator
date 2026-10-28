import { useCallback, useEffect, useState } from "react";

import { type BudgetData, useFinanceStore }
from "../store/useFinanceStore";
import { API_BASE_URL } from "../services/config";

export default function BudgetPanel() {

  // =====================================
  // GLOBAL STORE
  // =====================================

  const {

    monthlyIncome,

    setMonthlyIncome,

    budgetData,

    setBudgetData

  } = useFinanceStore();

  // =====================================
  // LOCAL UI STATE
  // =====================================

  const [loading, setLoading] =
    useState(false);

  // =====================================
  // FETCH BUDGET ENGINE
  // =====================================

  const fetchBudget = useCallback(async () => {

    const user =
      localStorage.getItem("user");

    if (!user) return;

    const userId =
      JSON.parse(user).id;

    try {

      setLoading(true);

      const res = await fetch(
        `${API_BASE_URL}/api/calculate-budget`,
        {
          method: "POST",

          headers: {
            "Content-Type":
              "application/json",
          },

          body: JSON.stringify({

            user_id: userId,

            monthly_income:
              monthlyIncome,

          }),
        }
      );

      const result = await res.json() as { data: BudgetData };

      setBudgetData(result.data);

    } catch (err) {

      console.error(
        "Budget error:",
        err
      );

    } finally {

      setLoading(false);
    }
  }, [monthlyIncome, setBudgetData]);

  // =====================================
  // AUTO REFRESH
  // =====================================

  useEffect(() => {

    if (monthlyIncome > 0) {

      const timeoutId = globalThis.setTimeout(fetchBudget, 0);

      return () => {
        globalThis.clearTimeout(timeoutId);
      };
    }

  }, [fetchBudget, monthlyIncome]);

  return (

    <div className="space-y-6">

      {/* =============================== */}
      {/* INPUT SECTION */}
      {/* =============================== */}

      <div className="
        bg-[#111]
        p-6
        rounded-xl
        border
        border-white/10
      ">

        <h2 className="
          text-xl
          font-bold
          mb-4
        ">

          💰 Budget Planner

        </h2>

        {/* =========================== */}
        {/* SLIDER */}
        {/* =========================== */}

        <label htmlFor="monthlyIncomeRange" className="block text-sm font-medium text-white mb-2">
          Monthly Income
        </label>

        <input
          type="range"
          id="monthlyIncomeRange"

          min={10000}

          max={2500000}

          step={5000}

          value={monthlyIncome}

          onChange={(e) =>
            setMonthlyIncome(
              Number(e.target.value)
            )
          }

          className="w-full"
        />

        {/* =========================== */}
        {/* NUMBER INPUT */}
        {/* =========================== */}

        <label htmlFor="monthlyIncomeNumber" className="sr-only">
          Monthly Income Amount
        </label>

        <input
          type="number"
          id="monthlyIncomeNumber"

          placeholder="Enter Monthly Income"

          className="
            mt-4
            w-full
            p-3
            rounded-lg
            bg-black
            border
            border-white/10
            text-white
          "

          value={monthlyIncome}

          onChange={(e) =>
            setMonthlyIncome(
              Number(e.target.value)
            )
          }
        />

        {/* =========================== */}
        {/* DISPLAY */}
        {/* =========================== */}

        <div className="
          mt-4
          text-2xl
          font-bold
          text-orange-400
        ">

          ₹{
            monthlyIncome.toLocaleString(
              "en-IN"
            )
          }

        </div>

      </div>

      {/* =============================== */}
      {/* LOADING */}
      {/* =============================== */}

      {loading && (

        <div className="text-white">

          Calculating AI financial telemetry...

        </div>
      )}

      {/* =============================== */}
      {/* RESULT CARDS */}
      {/* =============================== */}

      {budgetData && (

        <div className="
          grid
          grid-cols-1
          md:grid-cols-2
          gap-4
        ">

          {/* INCOME */}

          <div className="
            bg-[#111]
            p-5
            rounded-xl
            border
            border-white/10
          ">

            <p className="text-gray-400">
              Income
            </p>

            <h2 className="
              text-2xl
              text-blue-400
              font-bold
            ">

              ₹{
                budgetData.income
                  ?.toLocaleString("en-IN")
              }

            </h2>

          </div>

          {/* EXPENSES */}

          <div className="
            bg-[#111]
            p-5
            rounded-xl
            border
            border-white/10
          ">

            <p className="text-gray-400">
              Total Expenses
            </p>

            <h2 className="
              text-2xl
              text-red-400
              font-bold
            ">

              ₹{
                budgetData.total_expenses
                  ?.toLocaleString("en-IN")
              }

            </h2>

          </div>

          {/* ESSENTIALS */}

          <div className="
            bg-[#111]
            p-5
            rounded-xl
            border
            border-white/10
          ">

            <p className="text-gray-400">
              Essentials
            </p>

            <h2 className="
              text-2xl
              text-yellow-400
              font-bold
            ">

              ₹{
                budgetData.essentials
                  ?.toLocaleString("en-IN")
              }

            </h2>

          </div>

          {/* WANTS */}

          <div className="
            bg-[#111]
            p-5
            rounded-xl
            border
            border-white/10
          ">

            <p className="text-gray-400">
              Wants
            </p>

            <h2 className="
              text-2xl
              text-purple-400
              font-bold
            ">

              ₹{
                budgetData.wants
                  ?.toLocaleString("en-IN")
              }

            </h2>

          </div>

          {/* SAVINGS */}

          <div className="
            bg-[#111]
            p-5
            rounded-xl
            border
            border-white/10
            md:col-span-2
          ">

            <p className="text-gray-400">
              Recommended Savings
            </p>

            <h2 className="
              text-3xl
              text-green-400
              font-bold
            ">

              ₹{
                budgetData.savings
                  ?.toLocaleString("en-IN")
              }

            </h2>

          </div>

        </div>
      )}

    </div>
  );
}
