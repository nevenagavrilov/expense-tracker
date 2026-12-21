type SummaryCardsProps = Readonly<{
  totalExpenses: number;
  monthlyExpenses: number;
  expenseCount: number;
}>;

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("sr-RS", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

export default function SummaryCards({
  totalExpenses,
  monthlyExpenses,
  expenseCount,
}: SummaryCardsProps) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      <div className="rounded-xl bg-white p-5 shadow-sm">
        <p className="text-sm text-gray-500">Total Expenses</p>
        <p className="mt-2 text-2xl font-semibold text-red-600">
          {formatCurrency(totalExpenses)}
        </p>
      </div>

      <div className="rounded-xl bg-white p-5 shadow-sm">
        <p className="text-sm text-gray-500">This Month</p>
        <p className="mt-2 text-2xl font-semibold text-gray-900">
          {formatCurrency(monthlyExpenses)}
        </p>
      </div>

      <div className="rounded-xl bg-white p-5 shadow-sm sm:col-span-2 lg:col-span-1">
        <p className="text-sm text-gray-500">Recorded Expenses</p>
        <p className="mt-2 text-2xl font-semibold text-gray-900">
          {expenseCount}
        </p>
      </div>
    </section>
  );
}
