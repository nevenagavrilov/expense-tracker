"use client";

import Link from "next/link";
import { useActionState } from "react";

import { forgotPasswordAction, type ForgotPasswordState } from "./actions";

export default function ForgotPasswordPage() {
  const [state, formAction, pending] = useActionState<ForgotPasswordState, FormData>(
    forgotPasswordAction,
    {},
  );

  return (
    <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl shadow-slate-200/70 sm:p-10">
      <h1 className="text-3xl font-bold text-slate-900">Forgot password</h1>
      <p className="mt-2 text-sm text-slate-500">Enter your email to prepare a password reset.</p>
      <form action={formAction} className="mt-6 space-y-5">
        <div>
          <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">Email address</label>
          <input id="email" name="email" type="email" required className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm" />
        </div>
        {state.message ? <p className="text-sm font-medium text-slate-700">{state.message}</p> : null}
        {state.resetUrl ? (
          <Link href={state.resetUrl} className="block rounded-lg bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
            Open password reset link
          </Link>
        ) : null}
        <button type="submit" disabled={pending} className="h-11 w-full rounded-lg bg-blue-600 text-sm font-semibold text-white disabled:opacity-60">
          {pending ? "Preparing…" : "Continue"}
        </button>
      </form>
      <Link href="/login" className="mt-6 block text-center text-sm font-semibold text-blue-600">Back to login</Link>
    </section>
  );
}
