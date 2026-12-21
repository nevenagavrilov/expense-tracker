export type Transaction = {
  id: string;
  title: string;
  category: string;
  amount: number;
  date?: string;
};

type RecentTransactionsProps = Readonly<{
  transactions: Transaction[];
}>;

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("sr-RS", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

export default function RecentTransactions({
  transactions,
}: RecentTransactionsProps) {
  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">
        Recent Expenses
      </h2>

      <ul className="divide-y divide-gray-100">
        {transactions.map((transaction) => (
          <li
            key={transaction.id}
            className="flex items-center justify-between gap-4 py-4"
          >
            <div>
              <p className="font-medium text-gray-900">{transaction.title}</p>
              <p className="text-sm text-gray-500">
                {transaction.category}
                {transaction.date ? ` · ${transaction.date}` : ""}
              </p>
            </div>

            <p className="font-semibold text-red-600">
              -{formatCurrency(transaction.amount)}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
