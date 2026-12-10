"use client";

import Link from "next/link";
import { useActionState } from "react";
import { resetPassword, type ResetPasswordFormState } from "@/app/actions/auth";

const initialState: ResetPasswordFormState = {};

export default function ForgotPasswordPage() {
  const [state, action, pending] = useActionState(
    resetPassword,
    initialState,
  );

  return (
    <main className="flex min-h-screen w-full items-center justify-center p-4 sm:p-6">
      <section className="w-[calc(100vw-2rem)] min-w-0 max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-medium text-indigo-600">Flowboard</p>

        <h1 className="mt-2 text-2xl font-semibold">Forgot password</h1>
        <p className="mt-2 text-sm text-slate-500">
          Enter your email address and we’ll send you a reset link.
        </p>

        {state.message && (
          <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {state.message}
          </p>
        )}
        {state.error && (
          <p className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800" role="alert">
            {state.error}
          </p>
        )}
        {state.fieldErrors?.email && (
          <p className="mt-1.5 text-xs text-rose-600" role="alert">
            {state.fieldErrors.email[0]}
          </p>
        )}

        <form action={action} className="mt-7 space-y-4" noValidate>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Email address
          </label>
          <input
            name="email"
            type="email"
            autoComplete="email"
            autoFocus
            required
            aria-invalid={Boolean(state.fieldErrors?.email)}
            aria-describedby={state.fieldErrors?.email ? "email-error" : undefined}
            className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 aria-[invalid=true]:border-rose-300"
          />
          {state.fieldErrors?.email && (
            <p id="email-error" className="mt-1.5 text-xs text-rose-600" role="alert">
              {state.fieldErrors.email[0]}
            </p>
          )}
          <button
            disabled={pending}
            className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Sending…" : "Send reset link"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Remember your password?{" "}
          <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-700">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}