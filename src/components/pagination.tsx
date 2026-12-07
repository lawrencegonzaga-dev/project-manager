import Link from "next/link";

export function Pagination({
  pathname,
  search,
  page,
  pageSize,
  total,
}: {
  pathname: string;
  search: Record<string, string | undefined>;
  page: number;
  pageSize: number;
  total: number;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1)
    return total ? (
      <p className="text-sm text-slate-500">
        Showing 1–{total} of {total}
      </p>
    ) : null;
  const href = (nextPage: number) => {
    const entries = Object.entries(search).filter(
      (entry): entry is [string, string] => Boolean(entry[1]),
    );
    const params = new URLSearchParams(entries);
    params.set("page", String(nextPage));
    return `${pathname}?${params}`;
  };
  const first = (page - 1) * pageSize + 1;
  const last = Math.min(page * pageSize, total);
  return (
    <nav
      className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center sm:justify-between"
      aria-label="Pagination"
    >
      <p className="text-sm text-slate-500">
        Showing {first}–{last} of {total}
      </p>
      <div className="flex gap-2">
        {page === 1 ? (
          <span
            aria-disabled="true"
            className="cursor-not-allowed rounded-lg border border-slate-100 px-3 py-2 text-sm font-medium text-slate-400"
          >
            Previous
          </span>
        ) : (
          <Link
            href={href(page - 1)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Previous
          </Link>
        )}
        <span className="grid min-w-9 place-items-center rounded-lg bg-indigo-50 px-3 text-sm font-medium text-indigo-700">
          {page} / {pages}
        </span>
        {page === pages ? (
          <span
            aria-disabled="true"
            className="cursor-not-allowed rounded-lg border border-slate-100 px-3 py-2 text-sm font-medium text-slate-400"
          >
            Next
          </span>
        ) : (
          <Link
            href={href(page + 1)}
            className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Next
          </Link>
        )}
      </div>
    </nav>
  );
}
