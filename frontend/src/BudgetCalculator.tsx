import { useCallback, useEffect, useState } from "react";
import {
  Wallet,
  ShoppingBag,
  PiggyBank,
  PlusCircle,
  User,
  TrendingUp,
  BarChart3,
  Trash2,
} from "lucide-react";
import { API_BASE_URL } from "./services/config";

interface UserType {
  id: number;
  name: string;
}

interface Expense {
  id: number;
  title: string;
  amount: number;
  category: string;
}

interface BudgetData {
  income: number;
  fixed_liabilities: number;
  wants: number;
  savings: number;
}

interface PredictionData {
  predicted_daily_spend: number;
  predicted_monthly_spend: number;
  expected_savings: number;
}

interface AnalyticsData {
  total_expenses: number;
  expense_count: number;
  average_expense: number;
  highest_expense: {
    title: string;
    amount: number;
  } | null;
}

export default function BudgetCalculator() {
  const [income, setIncome] = useState(50000);

  const [users, setUsers] = useState<UserType[]>([]);
  const [selectedUser, setSelectedUser] = useState<number>(0);

  const [newUserName, setNewUserName] = useState("");

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("Housing");

  const [expenses, setExpenses] = useState<Expense[]>([]);

  const [budget, setBudget] = useState<BudgetData>({
    income: 50000,
    fixed_liabilities: 0,
    wants: 0,
    savings: 10000,
  });

  const [prediction, setPrediction] =
    useState<PredictionData>({
      predicted_daily_spend: 0,
      predicted_monthly_spend: 0,
      expected_savings: 0,
    });

  const [analytics, setAnalytics] =
    useState<AnalyticsData>({
      total_expenses: 0,
      expense_count: 0,
      average_expense: 0,
      highest_expense: null,
    });

  const formatCurrency = (value: number) =>
    `₹${value.toLocaleString("en-IN")}`;

  const fetchUsers = useCallback(async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/users`
      );

      const result = await response.json();

      setUsers(result.users || []);

      setSelectedUser((prevSelectedUser) =>
        prevSelectedUser ||
        result.users?.[0]?.id ||
        prevSelectedUser
      );
    } catch (error) {
      console.error(error);
    }
  }, []);

  const fetchExpenses = useCallback(async () => {
    if (!selectedUser) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/expenses/${selectedUser}`
      );

      const result = await response.json();

      setExpenses(result.expenses || []);
    } catch (error) {
      console.error(error);
    }
  }, [selectedUser]);

  const fetchBudget = useCallback(async () => {
    if (!selectedUser) return;

    try {
      const response = await fetch(
        `${API_BASE_URL}/api/calculate-budget`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            user_id: selectedUser,
            monthly_income: income,
          }),
        }
      );

      const result = await response.json();

      setBudget(result.data);
    } catch (error) {
      console.error(error);
    }
  }, [income, selectedUser]);

  const fetchAnalytics =
    useCallback(async () => {
      if (!selectedUser) return;

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/analytics/${selectedUser}`
        );

        const result =
          await response.json();

        setAnalytics(result.data);
      } catch (error) {
        console.error(error);
      }
    }, [selectedUser]);

  const fetchPrediction =
    useCallback(async () => {
      if (!selectedUser) return;

      try {
        const response = await fetch(
          `${API_BASE_URL}/api/predict/${selectedUser}`
        );

        const result =
          await response.json();

        setPrediction(result.data);
      } catch (error) {
        console.error(error);
      }
    }, [selectedUser]);

  const loadAll = useCallback(async () => {
    await Promise.all([
      fetchExpenses(),
      fetchBudget(),
      fetchAnalytics(),
      fetchPrediction(),
    ]);
  }, [
    fetchExpenses,
    fetchBudget,
    fetchAnalytics,
    fetchPrediction,
  ]);

  const addUser = async () => {
    if (!newUserName.trim()) return;

    await fetch(`${API_BASE_URL}/api/users`, {
      method: "POST",
      headers: {
        "Content-Type":
          "application/json",
      },
      body: JSON.stringify({
        name: newUserName,
      }),
    });

    setNewUserName("");

    await fetchUsers();
  };

  const addExpense = async () => {
    if (!title || !amount) return;

    await fetch(
      `${API_BASE_URL}/api/expenses`,
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/json",
        },
        body: JSON.stringify({
          user_id: selectedUser,
          title,
          amount: Number(amount),
          category,
        }),
      }
    );

    setTitle("");
    setAmount("");

    await loadAll();
  };

  const deleteExpense = async (
    expenseId: number
  ) => {
    await fetch(
      `${API_BASE_URL}/api/expenses/${expenseId}`,
      {
        method: "DELETE",
      }
    );

    await loadAll();
  };

  useEffect(() => {
    const loadUsers = async () => {
      await fetchUsers();
    };

    void loadUsers();
  }, [fetchUsers]);

  useEffect(() => {
    const fetchAll = async () => {
      await Promise.all([
        fetchExpenses(),
        fetchBudget(),
        fetchAnalytics(),
        fetchPrediction(),
      ]);
    };

    void fetchAll();
  }, [
    fetchExpenses,
    fetchBudget,
    fetchAnalytics,
    fetchPrediction,
  ]);

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white p-8">
      <div className="max-w-7xl mx-auto">

        <h1 className="text-4xl font-bold text-[#FF4500] text-center mb-8">
          Vaultic Financial Intelligence
        </h1>

        {/* User Management */}
        <div className="border border-white/10 rounded-xl p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <User size={20} />
            User Management
          </h2>

          <div className="grid md:grid-cols-3 gap-4">
            <select
              aria-label="Select user"
              value={selectedUser}
              onChange={(e) =>
                setSelectedUser(
                  Number(e.target.value)
                )
              }
              className="bg-black border border-white/10 rounded-lg p-3"
            >
              {users.map((user) => (
                <option
                  key={user.id}
                  value={user.id}
                >
                  {user.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="New User"
              value={newUserName}
              onChange={(e) =>
                setNewUserName(
                  e.target.value
                )
              }
              className="bg-black border border-white/10 rounded-lg p-3"
            />

            <button
              onClick={addUser}
              className="bg-[#FF4500] rounded-lg p-3"
            >
              Add User
            </button>
          </div>
        </div>

        {/* Income Slider */}
        <div className="border border-white/10 rounded-xl p-6 mb-8">
          <p className="mb-4">
            Monthly Income:{" "}
            <span className="text-[#FF4500] font-bold ml-2">
              {formatCurrency(income)}
            </span>
          </p>

          <input
            type="range"
            min="10000"
            max="2500000"
            step="5000"
            value={income}
            onChange={(e) =>
              setIncome(
                Number(e.target.value)
              )
            }
            aria-label="Monthly income"
            className="w-full accent-[#FF4500]"
          />
        </div>

        {/* Add Expense */}
        <div className="border border-white/10 rounded-xl p-6 mb-8">
          <h2 className="text-xl mb-4">
            Add Fixed Bill
          </h2>

          <div className="grid md:grid-cols-4 gap-4">
            <input
              type="text"
              placeholder="Title"
              value={title}
              onChange={(e) =>
                setTitle(e.target.value)
              }
              className="bg-black border border-white/10 rounded-lg p-3"
            />

            <input
              type="number"
              placeholder="Amount"
              value={amount}
              onChange={(e) =>
                setAmount(e.target.value)
              }
              className="bg-black border border-white/10 rounded-lg p-3"
            />

            <select
              aria-label="Category"
              value={category}
              onChange={(e) =>
                setCategory(
                  e.target.value
                )
              }
              className="bg-black border border-white/10 rounded-lg p-3"
            >
              <option>Housing</option>
              <option>Food</option>
              <option>Transport</option>
              <option>Entertainment</option>
              <option>Bills</option>
              <option>Other</option>
            </select>

            <button
              onClick={addExpense}
              className="bg-[#FF4500] rounded-lg p-3 flex items-center justify-center gap-2"
            >
              <PlusCircle size={18} />
              Add
            </button>
          </div>
        </div>

        {/* Budget Cards */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="border border-white/10 rounded-xl p-6">
            <Wallet className="text-[#FF4500] mb-3" />
            <h3>Fixed Liabilities</h3>
            <p className="text-3xl font-bold text-[#FF4500]">
              {formatCurrency(
                budget.fixed_liabilities
              )}
            </p>
          </div>

          <div className="border border-white/10 rounded-xl p-6">
            <ShoppingBag className="text-[#FF4500] mb-3" />
            <h3>Wants</h3>
            <p className="text-3xl font-bold text-[#FF4500]">
              {formatCurrency(
                budget.wants
              )}
            </p>
          </div>

          <div className="border border-white/10 rounded-xl p-6">
            <PiggyBank className="text-[#FF4500] mb-3" />
            <h3>Savings</h3>
            <p className="text-3xl font-bold text-[#FF4500]">
              {formatCurrency(
                budget.savings
              )}
            </p>
          </div>
        </div>

        {/* Analytics + Prediction */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <div className="border border-white/10 rounded-xl p-6">
            <BarChart3 className="text-[#FF4500] mb-3" />

            <h2 className="text-xl mb-4">
              Analytics
            </h2>

            <p>Total Expenses: {formatCurrency(analytics.total_expenses)}</p>
            <p>Expense Count: {analytics.expense_count}</p>
            <p>Average Expense: {formatCurrency(analytics.average_expense)}</p>

            {analytics.highest_expense && (
              <p>
                Highest:
                {" "}
                {analytics.highest_expense.title}
                {" "}
                (
                {formatCurrency(
                  analytics.highest_expense.amount
                )}
                )
              </p>
            )}
          </div>

          <div className="border border-white/10 rounded-xl p-6">
            <TrendingUp className="text-[#FF4500] mb-3" />

            <h2 className="text-xl mb-4">
              Predictions
            </h2>

            <p>
              Daily Spend:
              {" "}
              {formatCurrency(
                prediction.predicted_daily_spend
              )}
            </p>

            <p>
              Monthly Spend:
              {" "}
              {formatCurrency(
                prediction.predicted_monthly_spend
              )}
            </p>

            <p>
              Expected Savings:
              {" "}
              {formatCurrency(
                prediction.expected_savings
              )}
            </p>
          </div>
        </div>

        {/* Expenses */}
        <div className="border border-white/10 rounded-xl p-6">
          <h2 className="text-xl mb-4">
            Expense Ledger
          </h2>

          {expenses.length === 0 ? (
            <p>No expenses found.</p>
          ) : (
            expenses.map((expense) => (
              <div
                key={expense.id}
                className="flex justify-between items-center border-b border-white/10 py-3"
              >
                <div>
                  <p>{expense.title}</p>
                  <p className="text-sm text-gray-400">
                    {expense.category}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-[#FF4500]">
                    {formatCurrency(
                      expense.amount
                    )}
                  </span>

                  <button
                    type="button"
                    aria-label={`Delete ${expense.title}`}
                    onClick={() =>
                      deleteExpense(
                        expense.id
                      )
                    }
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
}