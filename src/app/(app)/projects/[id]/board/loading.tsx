export default function Loading() {
  return (
    <div className="animate-pulse space-y-7">
      <div>
        <div className="h-4 w-28 rounded bg-slate-200" />
        <div className="mt-3 h-9 w-60 rounded bg-slate-200" />
        <div className="mt-3 h-4 w-80 max-w-full rounded bg-slate-200" />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div
            key={index}
            className="h-[32rem] rounded-2xl border border-slate-200 bg-slate-100"
          />
        ))}
      </div>
    </div>
  );
}
