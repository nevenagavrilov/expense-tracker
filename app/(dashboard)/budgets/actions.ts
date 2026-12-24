"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export type BudgetFormState = { error?: string };

export async function saveBudgetAction(
  _previousState: BudgetFormState,
  formData: FormData,
): Promise<BudgetFormState> {
  const parsed = z
    .object({
      categoryId: z.string().min(1),
      month: z.string().regex(/^\d{4}-\d{2}$/),
      amount: z
        .string()
        .regex(/^\d+(?:\.\d{1,2})?$/)
        .transform(Number)
        .refine((amount) => amount > 0 && amount <= 99999999.99),
    })
    .safeParse({
      categoryId: formData.get("categoryId"),
      month: formData.get("month"),
      amount: formData.get("amount"),
    });

  if (!parsed.success) {
    return { error: "Enter a category, month and valid amount" };
  }

  const session = await getSession();
  if (!session) redirect("/login");

  const category = await prisma.category.findFirst({
    where: { id: parsed.data.categoryId, userId: session.userId },
  });
  if (!category) return { error: "Category not found" };

  await prisma.budget.upsert({
    where: {
      userId_categoryId_month: {
        userId: session.userId,
        categoryId: category.id,
        month: parsed.data.month,
      },
    },
    create: {
      userId: session.userId,
      categoryId: category.id,
      month: parsed.data.month,
      amount: parsed.data.amount.toFixed(2),
    },
    update: { amount: parsed.data.amount.toFixed(2) },
  });

  revalidatePath("/budgets");
  return {};
}

export async function deleteBudgetAction(budgetId: string) {
  const session = await getSession();
  if (!session) redirect("/login");

  await prisma.budget.deleteMany({
    where: { id: budgetId, userId: session.userId },
  });

  revalidatePath("/budgets");
}
