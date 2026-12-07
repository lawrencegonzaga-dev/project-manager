export default function Loading() {
  return (
    <div className="space-y-7">
      <div>
        <div className="h-4 w-20 animate-pulse rounded bg-slate-200" />
        <div className="mt-3 h-9 w-32 animate-pulse rounded bg-slate-200" />
      </div>
      <div className="h-10 animate-pulse rounded-lg bg-slate-100" />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="h-44 animate-pulse rounded-xl border border-slate-100 bg-white"
          />
        ))}
      </div>
    </div>
  );
}
