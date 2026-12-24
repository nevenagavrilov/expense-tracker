"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const nameSchema = z.object({
  name: z.string().trim().min(1, "Enter a category name").max(40),
});

export type CategoryFormState = { error?: string };

export async function addCategoryAction(
  _previousState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  const parsed = nameSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message };
  }

  const session = await getSession();
  if (!session) redirect("/login");

  try {
    await prisma.category.create({
      data: { userId: session.userId, name: parsed.data.name },
    });
  } catch {
    return { error: "A category with this name already exists" };
  }

  revalidatePath("/categories");
  revalidatePath("/transactions");
  revalidatePath("/budgets");
  return {};
}

export async function renameCategoryAction(categoryId: string, formData: FormData) {
  const parsed = nameSchema.safeParse({ name: formData.get("name") });
  if (!parsed.success) return;

  const session = await getSession();
  if (!session) redirect("/login");

  const category = await prisma.category.findFirst({
    where: { id: categoryId, userId: session.userId },
  });
  if (!category) return;

  await prisma.$transaction([
    prisma.category.update({
      where: { id: category.id },
      data: { name: parsed.data.name },
    }),
    prisma.expense.updateMany({
      where: { userId: session.userId, category: category.name },
      data: { category: parsed.data.name },
    }),
  ]);

  revalidatePath("/categories");
  revalidatePath("/transactions");
  revalidatePath("/budgets");
  revalidatePath("/dashboard");
}

export async function deleteCategoryAction(categoryId: string) {
  const session = await getSession();
  if (!session) redirect("/login");

  await prisma.category.deleteMany({
    where: { id: categoryId, userId: session.userId },
  });

  revalidatePath("/categories");
  revalidatePath("/transactions");
  revalidatePath("/budgets");
  revalidatePath("/dashboard");
}
