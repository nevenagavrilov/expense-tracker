"use client";

import { useActionState, useState } from "react";

import {
  addCategoryAction,
  deleteCategoryAction,
  renameCategoryAction,
  type CategoryFormState,
} from "./actions";

type Category = { id: string; name: string };

export default function CategoryManager({
  categories,
}: Readonly<{ categories: Category[] }>) {
  const [state, formAction, pending] = useActionState<
    CategoryFormState,
    FormData
  >(addCategoryAction, {});
  const [editingId, setEditingId] = useState<string | null>(null);

  return (
    <div className="space-y-6">
      <section className="rounded-lg bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-gray-900">Add category</h2>
        <form action={formAction} className="mt-4 flex gap-3">
          <input
            name="name"
            type="text"
            maxLength={40}
            required
            placeholder="e.g. Pets"
            className="h-10 min-w-0 flex-1 rounded-md border border-gray-300 px-3 text-sm outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100"
          />
          <button
            type="submit"
            disabled={pending}
            className="h-10 rounded-md bg-blue-700 px-4 text-sm font-semibold text-white disabled:opacity-60"
          >
            {pending ? "Adding…" : "Add"}
          </button>
        </form>
        {state.error ? (
          <p className="mt-3 text-sm font-medium text-red-600">{state.error}</p>
        ) : null}
      </section>

      <section className="rounded-lg bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-lg font-semibold text-gray-900">Your categories</h2>
        {categories.length === 0 ? (
          <p className="text-sm text-gray-500">No categories yet.</p>
        ) : (
          <ul className="divide-y divide-gray-100">
            {categories.map((category) => (
              <li key={category.id} className="flex items-center justify-between gap-3 py-3">
                {editingId === category.id ? (
                  <form
                    action={renameCategoryAction.bind(null, category.id)}
                    className="flex flex-1 gap-2"
                  >
                    <input
                      name="name"
                      defaultValue={category.name}
                      maxLength={40}
                      required
                      className="h-9 min-w-0 flex-1 rounded-md border border-gray-300 px-3 text-sm"
                    />
                    <button type="submit" className="rounded-md bg-blue-700 px-3 text-sm text-white">Save</button>
                    <button type="button" onClick={() => setEditingId(null)} className="text-sm text-gray-500">Cancel</button>
                  </form>
                ) : (
                  <>
                    <span className="font-medium text-gray-900">{category.name}</span>
                    <div className="flex gap-3">
                      <button type="button" onClick={() => setEditingId(category.id)} className="text-sm font-medium text-blue-700">Edit</button>
                      <form action={deleteCategoryAction.bind(null, category.id)}>
                        <button type="submit" className="text-sm font-medium text-red-600">Delete</button>
                      </form>
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
