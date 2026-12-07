export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl animate-pulse space-y-7">
      <div>
        <div className="h-4 w-24 rounded bg-slate-200" />
        <div className="mt-3 h-9 w-40 rounded bg-slate-200" />
      </div>
      <div className="grid gap-6 lg:grid-cols-5">
        <div className="h-96 rounded-2xl border border-slate-200 bg-white lg:col-span-3" />
        <div className="space-y-6 lg:col-span-2">
          <div className="h-48 rounded-2xl border border-slate-200 bg-white" />
          <div className="h-48 rounded-2xl border border-slate-200 bg-white" />
        </div>
      </div>
    </div>
  );
}
