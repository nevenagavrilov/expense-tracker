"use client";

import { useActionState } from "react";

import {
  deleteBudgetAction,
  saveBudgetAction,
  type BudgetFormState,
} from "./actions";

export type BudgetRow = {
  id: string;
  categoryId: string;
  categoryName: string;
  month: string;
  limit: number;
  spent: number;
};

export default function BudgetManager({
  categories,
  budgets,
  month,
}: Readonly<{
  categories: { id: string; name: string }[];
  budgets: BudgetRow[];
  month: string;
}>) {
  const [state, formAction, pending] = useActionState<BudgetFormState, FormData>(
    saveBudgetAction,
    {},
  );

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("sr-RS", {
      style: "currency",
      currency: "EUR",
    }).format(amount);

  return (
    <div className="mt-6 space-y-6">
      <section className="rounded-lg bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Set monthly limit</h2>
        {categories.length === 0 ? (
          <p className="mt-4 text-sm text-gray-500">
            Add a category before setting a budget.
          </p>
        ) : (
          <form action={formAction} className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="budget-category" className="mb-1.5 block text-sm font-medium text-gray-700">Category</label>
              <select id="budget-category" name="categoryId" required className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm">
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="budget-month" className="mb-1.5 block text-sm font-medium text-gray-700">Month</label>
              <input id="budget-month" name="month" type="month" defaultValue={month} required className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm" />
            </div>
            <div>
              <label htmlFor="budget-amount" className="mb-1.5 block text-sm font-medium text-gray-700">Limit (EUR)</label>
              <input id="budget-amount" name="amount" type="number" min="0.01" max="99999999.99" step="0.01" required placeholder="0.00" className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm" />
            </div>
            {state.error ? <p role="alert" className="text-sm font-medium text-red-600 sm:col-span-3">{state.error}</p> : null}
            <div className="sm:col-span-3">
              <button type="submit" disabled={pending} className="h-10 rounded-md bg-blue-700 px-4 text-sm font-semibold text-white disabled:opacity-60">
                {pending ? "Saving…" : "Save budget"}
              </button>
            </div>
          </form>
        )}
      </section>

      <section className="rounded-lg bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Current monthly budgets</h2>
        {budgets.length === 0 ? (
          <p className="text-sm text-gray-500">No budgets set for this month.</p>
        ) : (
          <ul className="space-y-5">
            {budgets.map((budget) => {
              const percentage = Math.min((budget.spent / budget.limit) * 100, 100);
              const exceeded = budget.spent > budget.limit;
              return (
                <li key={budget.id}>
                  <div className="mb-2 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-gray-900">{budget.categoryName}</p>
                      <p className="text-sm text-gray-500">{formatCurrency(budget.spent)} of {formatCurrency(budget.limit)}</p>
                    </div>
                    <form action={deleteBudgetAction.bind(null, budget.id)}>
                      <button type="submit" className="text-sm font-medium text-red-600">Delete</button>
                    </form>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-gray-100">
                    <div className={`h-full rounded-full ${exceeded ? "bg-red-600" : "bg-blue-600"}`} style={{ width: `${percentage}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
