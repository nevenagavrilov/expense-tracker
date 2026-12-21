import Link from "next/link";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

import { logoutAction } from "../../actions";
import ExpenseChart from "./ExpenseChart";
import RecentTransactions, { Transaction } from "./RecentTransactions";
import SummaryCards from "./SummaryCards";

export default async function Dashboard() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const expenses = await prisma.expense.findMany({
    where: { userId: session.userId },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });
  const allExpenses: Transaction[] = expenses.map((expense) => ({
    id: expense.id,
    title: expense.title,
    category: expense.category,
    amount: Number(expense.amount),
  }));
  const recentExpenses = allExpenses.slice(0, 5);
  const totalExpenses = allExpenses.reduce(
    (total, expense) => total + expense.amount,
    0,
  );
  const now = new Date();
  const monthlyExpenses = expenses.reduce((total, expense) => {
    const date = expense.date;
    return date.getFullYear() === now.getFullYear() &&
      date.getMonth() === now.getMonth()
      ? total + Number(expense.amount)
      : total;
  }, 0);
  const expenseChartData = Object.values(
    allExpenses.reduce<Record<string, { category: string; amount: number }>>(
      (totals, expense) => {
        totals[expense.category] ??= {
          category: expense.category,
          amount: 0,
        };

        totals[expense.category].amount += expense.amount;
        return totals;
      },
      {},
    ),
  );

  return (
    <main className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            Expense Tracker
          </h1>

          <div className="flex items-center gap-3">
            <Link
              href="/transactions#add-expense"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
            >
              Add Expense
            </Link>
            <form action={logoutAction}>
              <button
                type="submit"
                className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
              >
                Log out
              </button>
            </form>
          </div>
        </header>

        <div className="space-y-8">
          <SummaryCards
            totalExpenses={totalExpenses}
            monthlyExpenses={monthlyExpenses}
            expenseCount={allExpenses.length}
          />

          {expenseChartData.length > 0 ? (
            <ExpenseChart data={expenseChartData} />
          ) : null}

          {recentExpenses.length > 0 ? (
            <RecentTransactions transactions={recentExpenses} />
          ) : (
            <section className="rounded-lg border border-dashed border-gray-300 bg-white px-6 py-10 text-center">
              <h2 className="font-semibold text-gray-900">
                No expenses recorded
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                Add your first expense to see it in your dashboard.
              </p>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
