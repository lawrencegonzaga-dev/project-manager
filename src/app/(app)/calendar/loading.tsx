export default function Loading() {
  return (
    <div className="animate-pulse space-y-7">
      <div>
        <div className="h-4 w-24 rounded bg-slate-200" />
        <div className="mt-3 h-9 w-52 rounded bg-slate-200" />
        <div className="mt-3 h-4 w-80 max-w-full rounded bg-slate-200" />
      </div>
      <div className="grid gap-5 xl:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <div
            key={index}
            className="h-56 rounded-2xl border border-slate-200 bg-white"
          />
        ))}
      </div>
    </div>
  );
}
