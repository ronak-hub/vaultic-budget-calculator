interface Props {
  readonly totalExpenses: number;
  readonly expenseCount: number;
  readonly averageExpense: number;
}

export default function OverviewCards({
  totalExpenses,
  expenseCount,
  averageExpense,
}: Props) {
  const format = (
    n: number = 0
  ) =>
    `₹${n.toLocaleString(
      "en-IN"
    )}`;

  return (
    <div className="grid md:grid-cols-3 gap-6">

      <div className="border border-white/10 rounded-xl p-6">
        <h2>Total Expenses</h2>

        <p className="text-3xl font-bold text-[#FF4500]">
          {format(totalExpenses)}
        </p>
      </div>

      <div className="border border-white/10 rounded-xl p-6">
        <h2>Transactions</h2>

        <p className="text-3xl font-bold text-[#FF4500]">
          {expenseCount}
        </p>
      </div>

      <div className="border border-white/10 rounded-xl p-6">
        <h2>Average Expense</h2>

        <p className="text-3xl font-bold text-[#FF4500]">
          {format(averageExpense)}
        </p>
      </div>

    </div>
  );
}