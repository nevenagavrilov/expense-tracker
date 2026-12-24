"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { getSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

const expenseSchema = z.object({
  title: z.string().trim().min(1, "Enter a description").max(100),
  category: z.string().trim().min(1, "Choose a category").max(40),
  amount: z
    .string()
    .trim()
    .regex(/^\d+(?:\.\d{1,2})?$/, "Enter an amount with up to 2 decimals")
    .transform(Number)
    .refine(
      (amount) =>
        Number.isFinite(amount) && amount > 0 && amount <= 99999999.99,
      "Enter an amount greater than 0",
    ),
  date: z.iso.date("Enter a valid date"),
});

export type ExpenseFormState = {
  error?: string;
};

export async function addExpenseAction(
  _previousState: ExpenseFormState,
  formData: FormData,
): Promise<ExpenseFormState> {
  const parsed = expenseSchema.safeParse({
    title: formData.get("title"),
    category: formData.get("category"),
    amount: formData.get("amount"),
    date: formData.get("date"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid expense" };
  }

  const session = await getSession();
  if (!session) {
    redirect("/login");
  }

  await prisma.expense.create({
    data: {
      userId: session.userId,
      title: parsed.data.title,
      category: parsed.data.category,
      amount: parsed.data.amount.toFixed(2),
      date: new Date(`${parsed.data.date}T12:00:00.000Z`),
    },
  });

  revalidatePath("/transactions");
  revalidatePath("/dashboard");
  redirect("/transactions");
}

export async function updateExpenseAction(
  expenseId: string,
  formData: FormData,
): Promise<ExpenseFormState> {
  const parsed = expenseSchema.safeParse({
    title: formData.get("title"),
    category: formData.get("category"),
    amount: formData.get("amount"),
    date: formData.get("date"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid expense" };
  }

  const session = await getSession();
  if (!session) redirect("/login");

  const result = await prisma.expense.updateMany({
    where: { id: expenseId, userId: session.userId },
    data: {
      title: parsed.data.title,
      category: parsed.data.category,
      amount: parsed.data.amount.toFixed(2),
      date: new Date(`${parsed.data.date}T12:00:00.000Z`),
    },
  });
  if (result.count === 0) {
    return { error: "Expense not found" };
  }

  revalidatePath("/transactions");
  revalidatePath("/dashboard");
  revalidatePath("/budgets");
  return {};
}

export async function deleteExpenseAction(expenseId: string) {
  const session = await getSession();
  if (!session) redirect("/login");

  await prisma.expense.deleteMany({
    where: { id: expenseId, userId: session.userId },
  });

  revalidatePath("/transactions");
  revalidatePath("/dashboard");
  revalidatePath("/budgets");
}
