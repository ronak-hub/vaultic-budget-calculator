import { useState } from "react";
import { API_BASE_URL } from "../services/config";

interface Props {
  readonly userId: number;
  readonly onExpenseAdded: () => void;
}

export default function ExpenseForm({
  userId,
  onExpenseAdded,
}: Props) {
  const [title, setTitle] =
    useState("");

  const [amount, setAmount] =
    useState("");

  const [category, setCategory] =
    useState("General");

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
          user_id: userId,
          title,
          amount: Number(amount),
          category,
        }),
      }
    );

    setTitle("");
    setAmount("");

    onExpenseAdded();
  };

  return (
    <div className="border border-white/10 rounded-xl p-6">

      <h2 className="text-xl font-bold mb-4">
        Add Expense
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
            setCategory(e.target.value)
          }
          className="bg-black border border-white/10 rounded-lg p-3"
        >
          <option>General</option>
          <option>Food</option>
          <option>Rent</option>
          <option>Travel</option>
          <option>Shopping</option>
          <option>Bills</option>
        </select>

        <button
          onClick={addExpense}
          className="bg-[#FF4500] rounded-lg"
        >
          Add
        </button>

      </div>

    </div>
  );
}