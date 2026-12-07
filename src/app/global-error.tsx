"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="grid min-h-screen place-items-center bg-slate-50 p-6 text-slate-950">
        <section className="w-full max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <h1 className="text-xl font-semibold">Something went wrong</h1>
          <p className="mt-2 text-sm text-slate-500">
            Please try loading the application again.
          </p>
          <button
            onClick={reset}
            className="mt-5 h-10 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white"
          >
            Try again
          </button>
        </section>
      </body>
    </html>
  );
}
