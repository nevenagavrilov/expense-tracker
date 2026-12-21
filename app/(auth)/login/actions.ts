"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { createSessionCookie } from "@/lib/auth";
import { verifyPassword } from "@/lib/password";
import { findUserByEmail } from "@/lib/users";

const loginSchema = z.object({
  email: z.email("Enter a valid email address").trim().toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export type LoginFormState = {
  error?: string;
};

export async function loginAction(
  _prevState: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid input" };
  }

  const { email, password } = parsed.data;

  const user = await findUserByEmail(email);
  const passwordMatches = user
    ? await verifyPassword(password, user.passwordHash)
    : false;

  if (!user || !passwordMatches) {
    return { error: "Invalid email or password" };
  }

  await createSessionCookie({ userId: user.id });

  redirect("/dashboard");
}
