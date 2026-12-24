"use client";

import Link from "next/link";
import { useActionState } from "react";

import { resetPasswordAction, type ResetPasswordState } from "./actions";

export default function ResetPasswordForm({
  token,
}: Readonly<{ token: string }>) {
  const [state, formAction, pending] = useActionState<ResetPasswordState, FormData>(
    resetPasswordAction,
    {},
  );

  return (
    <section className="w-full max-w-md rounded-2xl bg-white p-8 shadow-xl shadow-slate-200/70 sm:p-10">
      <h1 className="text-3xl font-bold text-slate-900">Reset password</h1>
      <p className="mt-2 text-sm text-slate-500">Choose a new password for your account.</p>
      {!token ? (
        <p className="mt-6 text-sm font-medium text-red-600">The reset link is missing a token.</p>
      ) : (
        <form action={formAction} className="mt-6 space-y-5">
          <input type="hidden" name="token" value={token} />
          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-700">New password</label>
            <input id="password" name="password" type="password" minLength={8} required autoComplete="new-password" className="h-11 w-full rounded-lg border border-slate-200 px-3 text-sm" />
          </div>
          {state.error ? <p className="text-sm font-medium text-red-600">{state.error}</p> : null}
          <button type="submit" disabled={pending} className="h-11 w-full rounded-lg bg-blue-600 text-sm font-semibold text-white disabled:opacity-60">
            {pending ? "Saving…" : "Set new password"}
          </button>
        </form>
      )}
      <Link href="/login" className="mt-6 block text-center text-sm font-semibold text-blue-600">Back to login</Link>
    </section>
  );
}
