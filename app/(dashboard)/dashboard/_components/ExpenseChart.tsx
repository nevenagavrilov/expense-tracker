type ExpenseChartItem = {
  category: string;
  amount: number;
};

type ExpenseChartProps = Readonly<{
  data: ExpenseChartItem[];
}>;

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("sr-RS", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

export default function ExpenseChart({ data }: ExpenseChartProps) {
  const highestAmount = Math.max(...data.map((item) => item.amount), 1);

  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">
        Expenses by Category
      </h2>

      <div className="space-y-4">
        {data.map((item) => (
          <div key={item.category}>
            <div className="mb-1 flex items-center justify-between text-sm">
              <span className="font-medium text-gray-700">{item.category}</span>
              <span className="text-gray-500">
                {formatCurrency(item.amount)}
              </span>
            </div>

            <div className="h-2 rounded-full bg-gray-100">
              <div
                className="h-2 rounded-full bg-blue-600"
                style={{
                  width: `${(item.amount / highestAmount) * 100}%`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
