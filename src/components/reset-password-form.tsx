"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  updatePassword,
  type UpdatePasswordFormState,
} from "@/app/actions/auth";

const initialState: UpdatePasswordFormState = {};

export function ResetPasswordForm({
  oob,
  email,
}: {
  oob: string;
  email: string;
}) {
  const [state, action, pending] = useActionState(updatePassword, initialState);

  const missingToken = !oob || !email;

  if (missingToken) {
    return (
      <main className="flex min-h-screen w-full items-center justify-center p-4 sm:p-6">
        <section className="w-[calc(100vw-2rem)] min-w-0 max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <p className="text-sm font-medium text-indigo-600">Flowboard</p>
          <h1 className="mt-2 text-2xl font-semibold">Reset password</h1>
          <p className="mt-2 text-sm text-slate-500">
            Invalid or missing reset link. Please request a new one.
          </p>
          <p className="mt-5 text-center text-sm text-slate-500">
            <Link
              href="/login"
              className="font-medium text-indigo-600 hover:text-indigo-700"
            >
              Go to sign in
            </Link>
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen w-full items-center justify-center p-4 sm:p-6">
      <section className="w-[calc(100vw-2rem)] min-w-0 max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-medium text-indigo-600">Flowboard</p>

        <h1 className="mt-2 text-2xl font-semibold">Reset password</h1>
        <p className="mt-2 text-sm text-slate-500">
          Set a new password for your account.
        </p>

        {state.message && (
          <p className="mt-5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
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
        {state.fieldErrors?.confirmPassword && (
          <p className="mt-1.5 text-xs text-rose-600" role="alert">
            {state.fieldErrors.confirmPassword[0]}
          </p>
        )}

        <form action={action} className="mt-7 space-y-4" noValidate>
          <input type="hidden" name="oob" value={oob} />
          <input type="hidden" name="email" value={email} />

          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            New password
          </label>
          <input
            name="password"
            type="password"
            autoComplete="new-password"
            autoFocus
            minLength={8}
            required
            aria-invalid={Boolean(state.fieldErrors?.password)}
            aria-describedby={
              state.fieldErrors?.password ? "password-error" : undefined
            }
            className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 aria-[invalid=true]:border-rose-300"
          />
          {state.fieldErrors?.password && (
            <p
              id="password-error"
              className="mt-1.5 text-xs text-rose-600"
              role="alert"
            >
              {state.fieldErrors.password[0]}
            </p>
          )}

          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Confirm password
          </label>
          <input
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            minLength={8}
            required
            aria-invalid={Boolean(state.fieldErrors?.confirmPassword)}
            aria-describedby={
              state.fieldErrors?.confirmPassword
                ? "confirm-password-error"
                : undefined
            }
            className="h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 aria-[invalid=true]:border-rose-300"
          />
          {state.fieldErrors?.confirmPassword && (
            <p
              id="confirm-password-error"
              className="mt-1.5 text-xs text-rose-600"
              role="alert"
            >
              {state.fieldErrors.confirmPassword[0]}
            </p>
          )}

          <button
            disabled={pending}
            className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Resetting…" : "Reset password"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          Already have a password?{" "}
          <Link
            href="/login"
            className="font-medium text-indigo-600 hover:text-indigo-700"
          >
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
