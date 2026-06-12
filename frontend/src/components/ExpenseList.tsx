interface Expense {
  id: number;
  title: string;
  amount: number;
  category: string;
}

interface Props {
  readonly expenses: readonly Expense[];
}

export default function ExpenseList({
  expenses,
}: Readonly<Props>) {
  const format = (
    value: number
  ) =>
    `₹${value.toLocaleString(
      "en-IN"
    )}`;

  return (
    <div className="border border-white/10 rounded-xl p-6">

      <h2 className="text-xl font-bold mb-4">
        Recent Expenses
      </h2>

      {expenses.length === 0 ? (
        <p className="text-gray-400">
          No expenses found.
        </p>
      ) : (
        <div className="space-y-3">

          {expenses.map(
            (expense) => (
              <div
                key={expense.id}
                className="flex justify-between border-b border-white/10 pb-2"
              >
                <div>
                  <p>
                    {expense.title}
                  </p>

                  <p className="text-sm text-gray-500">
                    {
                      expense.category
                    }
                  </p>
                </div>

                <div className="text-[#FF4500] font-bold">
                  {format(
                    expense.amount
                  )}
                </div>
              </div>
            )
          )}

        </div>
      )}

    </div>
  );
}