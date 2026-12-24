import Link from "next/link";
import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

import ExpenseForm from "./ExpenseForm";
import ExpenseManager, { type ExpenseItem } from "./ExpenseManager";

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("sr-RS", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

export default async function TransactionsPage() {
  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  const expenses = await prisma.expense.findMany({
    where: { userId: session.userId },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });
  const categories = await prisma.category.findMany({
    where: { userId: session.userId },
    orderBy: { name: "asc" },
  });
  if (categories.length === 0) {
    await prisma.category.createMany({
      data: [
        "Food", "Transport", "Housing", "Utilities", "Health",
        "Shopping", "Entertainment", "Other",
      ].map((name) => ({ userId: session.userId, name })),
      skipDuplicates: true,
    });
  }
  const availableCategories =
    categories.length > 0
      ? categories.map((category) => category.name)
      : ["Food", "Transport", "Housing", "Utilities", "Health", "Shopping", "Entertainment", "Other"];
  const transactions: ExpenseItem[] = expenses.map((expense) => ({
    id: expense.id,
    title: expense.title,
    category: expense.category,
    amount: Number(expense.amount),
    date: expense.date.toISOString().slice(0, 10),
  }));
  const totalExpenses = transactions.reduce(
    (total, expense) => total + expense.amount,
    0,
  );

  return (
    <main className="min-h-screen bg-gray-50 p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <Link
              href="/dashboard"
              className="mb-3 inline-flex items-center gap-2 text-sm font-medium text-blue-700 hover:text-blue-900"
            >
              <span aria-hidden="true">←</span> Back to dashboard
            </Link>
            <h1 className="text-3xl font-bold text-gray-900">Transactions</h1>
            <p className="mt-2 text-gray-500">Review and add your expenses.</p>
          </div>
          <p className="text-sm text-gray-500">
            Total recorded:{" "}
            <span className="font-semibold text-gray-900">
              {formatCurrency(totalExpenses)}
            </span>
          </p>
        </header>

        <div className="space-y-6">
          <ExpenseForm
            today={new Date().toISOString().slice(0, 10)}
            categories={availableCategories}
          />
          {transactions.length > 0 ? (
            <ExpenseManager
              expenses={transactions}
              categories={availableCategories}
            />
          ) : (
            <section className="rounded-lg border border-dashed border-gray-300 bg-white px-6 py-10 text-center">
              <h2 className="font-semibold text-gray-900">No expenses yet</h2>
              <p className="mt-1 text-sm text-gray-500">
                Add your first expense using the form above.
              </p>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
