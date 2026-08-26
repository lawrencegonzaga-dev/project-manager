import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = { title: "Sign in | Flowboard" };

const errorMessages: Record<string, string> = {
  confirm: "Unable to confirm your email. Please try signing in.",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;
  const errorMessage = error ? errorMessages[error] ?? null : null;

  return (
    <main className="grid min-h-screen place-items-center p-6">
      <section className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
        <p className="text-sm font-medium text-indigo-600">Flowboard</p>

        <h1 className="mt-2 text-2xl font-semibold">Welcome back</h1>

        <p className="mt-2 text-sm text-slate-500">
          Sign in to continue to your workspace.
        </p>

        {errorMessage && (
          <p
            role="alert"
            className="mt-5 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700"
          >
            {errorMessage}
          </p>
        )}

        <AuthForm mode="login" />
      </section>
    </main>
  );
}