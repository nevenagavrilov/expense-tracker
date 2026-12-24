import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import BudgetManager, { type BudgetRow } from "./BudgetManager";

export default async function BudgetsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  const now = new Date();
  const month = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;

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
      ? categories
      : await prisma.category.findMany({
          where: { userId: session.userId },
          orderBy: { name: "asc" },
        });

  const budgets = await prisma.budget.findMany({
    where: { userId: session.userId, month },
    include: { category: true },
  });
  const monthStart = new Date(`${month}-01T00:00:00.000Z`);
  const monthEnd = new Date(monthStart);
  monthEnd.setUTCMonth(monthEnd.getUTCMonth() + 1);
  const expenses = await prisma.expense.findMany({
    where: {
      userId: session.userId,
      date: { gte: monthStart, lt: monthEnd },
    },
  });

  const rows: BudgetRow[] = budgets.map((budget) => ({
    id: budget.id,
    categoryId: budget.categoryId,
    categoryName: budget.category.name,
    month: budget.month,
    limit: Number(budget.amount),
    spent: expenses
      .filter((expense) => expense.category === budget.category.name)
      .reduce((total, expense) => total + Number(expense.amount), 0),
  }));

  return (
    <main className="min-h-screen bg-gray-50 p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold text-gray-900">Budgets</h1>
        <p className="mt-2 text-gray-500">
          Set monthly limits and keep your spending on track.
        </p>
        <BudgetManager
          month={month}
          categories={availableCategories.map((category) => ({
            id: category.id,
            name: category.name,
          }))}
          budgets={rows}
        />
      </div>
    </main>
  );
}
