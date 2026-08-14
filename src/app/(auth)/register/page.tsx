import Link from "next/link";

export default function RegisterPage() {
  return <main className="grid min-h-screen place-items-center p-6"><section className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-8 shadow-sm"><p className="text-sm font-medium text-indigo-600">Flowboard</p><h1 className="mt-2 text-2xl font-semibold">Create your workspace</h1><p className="mt-2 text-sm text-slate-500">Account registration will be connected in a later phase.</p><Link href="/dashboard" className="mt-7 inline-flex h-10 items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700">Explore the dashboard</Link><p className="mt-5 text-sm text-slate-500">Already have an account? <Link href="/login" className="font-medium text-indigo-600">Sign in</Link></p></section></main>;
}
