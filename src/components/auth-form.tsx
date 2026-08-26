"use client";

import Link from "next/link";
import { Eye, EyeOff } from "lucide-react";
import { useActionState, useState } from "react";
import { signIn, signUp, type AuthFormState } from "@/app/actions/auth";

const initialState: AuthFormState = {};

function Field({ label, name, type = "text", error, autoComplete, autoFocus = false, maxLength }: { label: string; name: string; type?: string; error?: string[]; autoComplete?: string; autoFocus?: boolean; maxLength?: number }) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  return <div><label className="mb-1.5 block text-sm font-medium text-slate-700" htmlFor={name}>{label}</label><div className="relative"><input id={name} name={name} type={isPassword && visible ? "text" : type} autoComplete={autoComplete ?? (name === "email" ? "email" : "name")} autoFocus={autoFocus} minLength={isPassword ? 8 : undefined} maxLength={maxLength} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined} className={`h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 aria-[invalid=true]:border-rose-300 ${isPassword ? "pr-10" : ""}`} required />{isPassword && <button type="button" onClick={() => setVisible((current) => !current)} className="absolute inset-y-0 right-0 grid w-10 place-items-center rounded-r-xl text-slate-400 hover:text-slate-700" aria-label={visible ? "Hide password" : "Show password"}>{visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}</button>}</div>{error?.[0] && <p id={`${name}-error`} className="mt-1.5 text-xs text-rose-600">{error[0]}</p>}</div>;
}

export function AuthForm({ mode }: { mode: "login" | "register" }) {
  const isRegister = mode === "register";
  const [state, action, pending] = useActionState(isRegister ? signUp : signIn, initialState);

  return <form action={action} className="mt-7 space-y-4" noValidate>
    {isRegister && <Field label="Full name" name="name" autoComplete="name" autoFocus maxLength={80} error={state.fieldErrors?.name} />}
    <Field label="Email address" name="email" type="email" autoFocus={!isRegister} error={state.fieldErrors?.email} />
    <Field label="Password" name="password" type="password" autoComplete={isRegister ? "new-password" : "current-password"} error={state.fieldErrors?.password} />
    {!isRegister && <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600"><input className="size-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500" name="remember" type="checkbox" defaultChecked />Remember me on this device</label>}
    {state.error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">{state.error}</p>}
    {state.message && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700" role="status">{state.message}</p>}
    <button disabled={pending} className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">
      {pending ? (isRegister ? "Creating account…" : "Signing in…") : (isRegister ? "Create account" : "Sign in")}
    </button>
    <p className="text-center text-sm text-slate-500">{isRegister ? "Already have an account?" : "New to Flowboard?"} <Link href={isRegister ? "/login" : "/register"} className="font-medium text-indigo-600 hover:text-indigo-700">{isRegister ? "Sign in" : "Create an account"}</Link></p>
  </form>;
}
