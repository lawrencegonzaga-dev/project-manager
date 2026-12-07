"use client";

import { useActionState } from "react";
import { updateProfile, type ProfileFormState } from "@/app/actions/profile";

const initialState: ProfileFormState = {};

export function ProfileForm({ name, email }: { name: string; email: string }) {
  const [state, action, pending] = useActionState(updateProfile, initialState);
  return (
    <form action={action} className="mt-5 space-y-4">
      <div>
        <label
          className="text-sm font-medium text-slate-700"
          htmlFor="profile-name"
        >
          Display name
        </label>
        <input
          id="profile-name"
          name="name"
          defaultValue={name}
          autoComplete="name"
          maxLength={80}
          className="mt-1.5 h-10 w-full rounded-xl border border-slate-300 px-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          aria-invalid={Boolean(state.fieldErrors?.name)}
          aria-describedby={
            state.fieldErrors?.name ? "profile-name-error" : undefined
          }
        />
        {state.fieldErrors?.name?.[0] && (
          <p id="profile-name-error" className="mt-1.5 text-xs text-rose-600">
            {state.fieldErrors.name[0]}
          </p>
        )}
      </div>
      <div>
        <label
          className="text-sm font-medium text-slate-700"
          htmlFor="profile-email"
        >
          Email address
        </label>
        <input
          id="profile-email"
          value={email}
          readOnly
          className="mt-1.5 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm text-slate-500"
        />
        <p className="mt-1.5 text-xs text-slate-500">
          Email changes are managed through your authentication provider.
        </p>
      </div>
      {state.error && (
        <p
          className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700"
          role="alert"
        >
          {state.error}
        </p>
      )}
      {state.message && (
        <p
          className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700"
          role="status"
        >
          {state.message}
        </p>
      )}
      <button
        disabled={pending}
        className="inline-flex h-10 items-center rounded-xl bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save profile"}
      </button>
    </form>
  );
}
