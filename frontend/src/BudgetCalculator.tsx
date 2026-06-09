import { useEffect, useState } from "react";
import { Wallet, ShoppingBag, PiggyBank } from "lucide-react";

interface BudgetData {
  income: number;
  essentials: number;
  wants: number;
  savings: number;
}

export default function BudgetCalculator() {
  const [income, setIncome] = useState(50000);

  const [budget, setBudget] = useState<BudgetData>({
    income: 50000,
    essentials: 25000,
    wants: 15000,
    savings: 10000,
  });

  useEffect(() => {
    const calculateBudget = async () => {
      try {
        const response = await fetch(
          "http://127.0.0.1:8000/api/calculate-budget",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              monthly_income: income,
            }),
          }
        );

        const result = await response.json();

        setBudget(result.data);
      } catch (error) {
        console.error("API Error:", error);
      }
    };

    calculateBudget();
  }, [income]);

  const formatCurrency = (value: number) => {
    return `₹${value.toLocaleString("en-IN")}`;
  };

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white p-8">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-4xl font-bold text-[#FF4500] mb-8 text-center">
          Vaultic Budget Calculator
        </h1>

        <div className="border border-white/10 rounded-xl p-6 mb-8">
          <label htmlFor="income-range" className="mb-4 text-gray-300 block">
            Monthly Income:{" "}
            <span className="text-[#FF4500] font-bold">
              {formatCurrency(income)}
            </span>
          </label>

          <input
            id="income-range"
            type="range"
            min="10000"
            max="2500000"
            step="5000"
            value={income}
            onChange={(e) => setIncome(Number(e.target.value))}
            className="w-full accent-[#FF4500]"
          />
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div className="border border-white/10 rounded-xl p-6">
            <Wallet className="text-[#FF4500] mb-4" size={32} />
            <h2 className="text-lg text-gray-400">Essentials (50%)</h2>
            <p className="text-3xl font-bold text-[#FF4500]">
              {formatCurrency(budget.essentials)}
            </p>
          </div>

          <div className="border border-white/10 rounded-xl p-6">
            <ShoppingBag className="text-[#FF4500] mb-4" size={32} />
            <h2 className="text-lg text-gray-400">Wants (30%)</h2>
            <p className="text-3xl font-bold text-[#FF4500]">
              {formatCurrency(budget.wants)}
            </p>
          </div>

          <div className="border border-white/10 rounded-xl p-6">
            <PiggyBank className="text-[#FF4500] mb-4" size={32} />
            <h2 className="text-lg text-gray-400">Savings (20%)</h2>
            <p className="text-3xl font-bold text-[#FF4500]">
              {formatCurrency(budget.savings)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}