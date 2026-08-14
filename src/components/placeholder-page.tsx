import { Construction } from "lucide-react";

export function PlaceholderPage({ title, description }: { title: string; description: string }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
      <span className="grid size-11 place-items-center rounded-lg bg-indigo-50 text-indigo-600"><Construction className="size-5" /></span>
      <h1 className="mt-5 text-2xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-2 max-w-xl text-sm leading-6 text-slate-500">{description}</p>
    </section>
  );
}
