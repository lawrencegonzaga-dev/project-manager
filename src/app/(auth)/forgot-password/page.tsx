import Link from "next/link";
import { ForgotPasswordForm } from "@/components/forgot-password-form";

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen w-full items-center justify-center p-4 sm:p-6">
      <section className="w-[calc(100vw-2rem)] min-w-0 max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <p className="text-sm font-medium text-indigo-600">Flowboard</p>

        <h1 className="mt-2 text-2xl font-semibold">Forgot password</h1>
        <p className="mt-2 text-sm text-slate-500">
          Enter your email address and we’ll send you a reset link.
        </p>

        <ForgotPasswordForm />

        <p className="mt-6 text-center text-sm text-slate-500">
          Remember your password?{" "}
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
