import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Create account | Flowboard" };

export default function RegisterPage() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center p-4 sm:p-6">
      <section className="w-[calc(100vw-2rem)] min-w-0 max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-medium text-indigo-600">Flowboard</p>
        <h1 className="mt-2 text-2xl font-semibold">Create your workspace</h1>
        <p className="mt-2 text-sm text-slate-500">
          Start organizing your projects and tasks in one personal workspace.
        </p>
        <AuthForm mode="register" />
      </section>
    </main>
  );
}
