import { redirect } from "next/navigation";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import CategoryManager from "./CategoryManager";

const defaultCategories = [
  "Food",
  "Transport",
  "Housing",
  "Utilities",
  "Health",
  "Shopping",
  "Entertainment",
  "Other",
];

export default async function CategoriesPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  await prisma.category.createMany({
    data: defaultCategories.map((name) => ({ userId: session.userId, name })),
    skipDuplicates: true,
  });

  const categories = await prisma.category.findMany({
    where: { userId: session.userId },
    orderBy: { name: "asc" },
  });

  return (
    <main className="min-h-screen bg-gray-50 p-6 lg:p-8">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-3xl font-bold text-gray-900">Categories</h1>
        <p className="mt-2 text-gray-500">
          Organize your spending with custom categories.
        </p>
        <div className="mt-6">
          <CategoryManager
            categories={categories.map((category) => ({
              id: category.id,
              name: category.name,
            }))}
          />
        </div>
      </div>
    </main>
  );
}
