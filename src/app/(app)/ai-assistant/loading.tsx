export default function Loading() {
  return (
    <div className="mx-auto max-w-4xl animate-pulse space-y-6">
      <div>
        <div className="h-4 w-36 rounded bg-slate-200" />
        <div className="mt-3 h-9 w-80 max-w-full rounded bg-slate-200" />
        <div className="mt-3 h-4 w-full max-w-xl rounded bg-slate-200" />
      </div>
      <div className="h-[34rem] rounded-2xl border border-slate-200 bg-white" />
    </div>
  );
}
