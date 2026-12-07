export default function Loading() {
  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="h-5 w-28 animate-pulse rounded bg-slate-200" />
      <div className="space-y-6 rounded-xl border border-slate-100 bg-white p-8">
        <div className="h-24 animate-pulse rounded bg-slate-100" />
        <div className="h-28 animate-pulse rounded bg-slate-100" />
        <div className="h-48 animate-pulse rounded bg-slate-100" />
      </div>
    </div>
  );
}
