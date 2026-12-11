"use client";

import { useActionState } from "react";
import { resetPassword, type ResetPasswordFormState } from "@/app/actions/auth";

const initialState: ResetPasswordFormState = {};

export function ForgotPasswordForm() {
  const [state, action, pending] = useActionState(resetPassword, initialState);

  return (
    <>
      {state.message && (
        <p
          role="status"
          className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800"
        >
          {state.message}
        </p>
      )}
      {state.error && (
        <p
          className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-800"
          role="alert"
        >
          {state.error}
        </p>
      )}
      <form action={action} className="mt-7 space-y-4" noValidate>
        <label
          htmlFor="recovery-email"
          className="mb-1.5 block text-sm font-medium text-slate-700"
        >
          Email address
        </label>
        <input
          id="recovery-email"
          name="email"
          type="email"
          autoComplete="email"
          autoFocus
          required
          aria-invalid={Boolean(state.fieldErrors?.email)}
          aria-describedby={
            state.fieldErrors?.email ? "email-error" : undefined
          }
          className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 aria-[invalid=true]:border-rose-300"
        />
        {state.fieldErrors?.email && (
          <p
            id="email-error"
            className="mt-1.5 text-xs text-rose-600"
            role="alert"
          >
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
    </>
  );
}
