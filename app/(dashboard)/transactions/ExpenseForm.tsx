"use client";

import { useActionState } from "react";

import { addExpenseAction, type ExpenseFormState } from "./actions";

const initialState: ExpenseFormState = {};

const categories = [
  "Food",
  "Transport",
  "Housing",
  "Utilities",
  "Health",
  "Shopping",
  "Entertainment",
  "Other",
];

export default function ExpenseForm({ today }: Readonly<{ today: string }>) {
  const [state, formAction, pending] = useActionState(
    addExpenseAction,
    initialState,
  );

  return (
    <section id="add-expense" className="rounded-lg bg-white p-5 shadow-sm">
      <h2 className="text-lg font-semibold text-gray-900">Add an expense</h2>

      <form action={formAction} className="mt-5 grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="title"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Description
          </label>
          <input
            id="title"
            name="title"
            type="text"
            maxLength={100}
            required
            placeholder="e.g. Weekly groceries"
            className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label
            htmlFor="category"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Category
          </label>
          <select
            id="category"
            name="category"
            required
            defaultValue="Food"
            className="h-10 w-full rounded-md border border-gray-300 bg-white px-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="amount"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Amount (EUR)
          </label>
          <input
            id="amount"
            name="amount"
            type="number"
            inputMode="decimal"
            min="0.01"
            max="99999999.99"
            step="0.01"
            required
            placeholder="0.00"
            className="h-10 w-full appearance-auto rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <div>
          <label
            htmlFor="date"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Date
          </label>
          <input
            id="date"
            name="date"
            type="date"
            defaultValue={today}
            required
            className="h-10 w-full rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        {state.error ? (
          <p
            role="alert"
            className="text-sm font-medium text-red-600 sm:col-span-2"
          >
            {state.error}
          </p>
        ) : null}

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={pending}
            className="h-10 rounded-md bg-blue-700 px-4 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Adding…" : "Add expense"}
          </button>
        </div>
      </form>
    </section>
  );
}
