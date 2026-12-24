"use client";

import { useActionState, useState } from "react";

import {
  deleteExpenseAction,
  updateExpenseAction,
} from "./actions";

export type ExpenseItem = {
  id: string;
  title: string;
  category: string;
  amount: number;
  date: string;
};

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("sr-RS", {
    style: "currency",
    currency: "EUR",
  }).format(amount);
}

function EditExpenseForm({
  expense,
  categories,
  onClose,
}: Readonly<{
  expense: ExpenseItem;
  categories: string[];
  onClose: () => void;
}>) {
  const [title, setTitle] = useState(expense.title);
  const [category, setCategory] = useState(expense.category);
  const [amount, setAmount] = useState(expense.amount.toFixed(2));
  const [date, setDate] = useState(expense.date);
  const [state, formAction, pending] = useActionState(
    async (_previousState: { error?: string }, formData: FormData) => {
      const result = await updateExpenseAction(expense.id, formData);
      if (!result.error) onClose();
      return result;
    },
    {},
  );

  return (
    <form action={formAction} className="grid gap-3 sm:grid-cols-2">
      <input aria-label="Description" name="title" value={title} onChange={(event) => setTitle(event.target.value)} required maxLength={100} className="h-9 rounded-md border border-gray-300 px-3 text-sm" />
      <select aria-label="Category" name="category" value={category} onChange={(event) => setCategory(event.target.value)} required className="h-9 rounded-md border border-gray-300 px-3 text-sm">
        {categories.map((item) => <option key={item}>{item}</option>)}
      </select>
      <input aria-label="Amount (EUR)" name="amount" type="number" min="0.01" max="99999999.99" step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} required className="h-9 rounded-md border border-gray-300 px-3 text-sm" />
      <input aria-label="Date" name="date" type="date" value={date} onChange={(event) => setDate(event.target.value)} required className="h-9 rounded-md border border-gray-300 px-3 text-sm" />
      {state.error ? <p role="alert" className="text-sm font-medium text-red-600 sm:col-span-2">{state.error}</p> : null}
      <div className="flex gap-3 sm:col-span-2">
        <button type="submit" disabled={pending} className="rounded-md bg-blue-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">{pending ? "Saving…" : "Save"}</button>
        <button type="button" onClick={onClose} disabled={pending} className="text-sm font-medium text-gray-500 disabled:opacity-60">Cancel</button>
      </div>
    </form>
  );
}

export default function ExpenseManager({
  expenses,
  categories,
}: Readonly<{ expenses: ExpenseItem[]; categories: string[] }>) {
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <section className="rounded-xl bg-white p-5 shadow-sm">
      <h2 className="mb-4 text-lg font-semibold text-gray-900">Recent Expenses</h2>
      <ul className="divide-y divide-gray-100">
        {expenses.map((expense) => (
          <li key={expense.id} className="py-4">
            {editingId === expense.id ? (
              <EditExpenseForm
                expense={expense}
                categories={categories}
                onClose={() => setEditingId((current) => current === expense.id ? null : current)}
              />
            ) : (
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-gray-900">{expense.title}</p>
                  <p className="text-sm text-gray-500">{expense.category} · {expense.date}</p>
                </div>
                <div className="flex items-center gap-4">
                  <p className="font-semibold text-red-600">-{formatCurrency(expense.amount)}</p>
                  <button type="button" onClick={() => setEditingId(expense.id)} className="text-sm font-medium text-blue-700">Edit</button>
                  <form action={deleteExpenseAction.bind(null, expense.id)}>
                    <button type="submit" className="text-sm font-medium text-red-600">Delete</button>
                  </form>
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}
