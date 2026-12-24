"use server";

import { createHash, randomBytes } from "node:crypto";
import { z } from "zod";

import { prisma } from "@/lib/prisma";

export type ForgotPasswordState = {
  message?: string;
  resetUrl?: string;
};

export async function forgotPasswordAction(
  _previousState: ForgotPasswordState,
  formData: FormData,
): Promise<ForgotPasswordState> {
  const parsed = z
    .object({ email: z.email("Enter a valid email address").trim().toLowerCase() })
    .safeParse({ email: formData.get("email") });

  if (!parsed.success) {
    return { message: parsed.error.issues[0]?.message };
  }

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (user) {
    const token = randomBytes(32).toString("hex");
    const tokenHash = createHash("sha256").update(token).digest("hex");

    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt: new Date(Date.now() + 30 * 60 * 1000),
      },
    });

    return {
      message: "A reset link is ready.",
      resetUrl: `/reset-password?token=${token}`,
    };
  }

  return {
    message: "If an account exists for this email, a reset link has been prepared.",
  };
}
