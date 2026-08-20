import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Create account | Flowboard" };

export default function RegisterPage() {
  return <main className="grid min-h-screen place-items-center p-6"><section className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm"><p className="text-sm font-medium text-indigo-600">Flowboard</p><h1 className="mt-2 text-2xl font-semibold">Create your workspace</h1><p className="mt-2 text-sm text-slate-500">Start organizing your team&apos;s work in one place.</p><AuthForm mode="register" /></section></main>;
}
