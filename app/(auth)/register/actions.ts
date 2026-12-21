"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { createSessionCookie } from "@/lib/auth";
import { hashPassword } from "@/lib/password";
import { createUser, findUserByEmail } from "@/lib/users";

const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.email("Enter a valid email address").trim().toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

export type RegisterFormState = {
  error?: string;
};

export async function registerAction(
  _prevState: RegisterFormState,
  formData: FormData,
): Promise<RegisterFormState> {
  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { name, email, password } = parsed.data;

  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    return { error: "An account with this email already exists" };
  }

  const passwordHash = await hashPassword(password);
  const user = await createUser({ name, email, passwordHash });

  await createSessionCookie({ userId: user.id });

  redirect("/dashboard");
}
