"use client";

import { Search, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";

type Option = { value: string; label: string };
type Filter = { key: string; label: string; options: Option[] };

export function ListFilters({
  placeholder,
  filters,
}: {
  placeholder: string;
  filters: Filter[];
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const currentQuery = (searchParams.get("q") ?? "").trim();
  const [queryState, setQueryState] = useState({
    value: currentQuery,
    urlValue: currentQuery,
  });
  const timerRef = useRef<number | null>(null);
  const searchId = useId();

  if (queryState.urlValue !== currentQuery) {
    setQueryState({ value: currentQuery, urlValue: currentQuery });
  }
  const query = queryState.value;

  function cancelPendingSearch() {
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = null;
  }

  function navigate(next: URLSearchParams) {
    next.delete("page");
    router.replace(`${pathname}${next.size ? `?${next.toString()}` : ""}`);
  }

  function setSearchParam(next: URLSearchParams, value: string) {
    const normalized = value.trim();
    if (normalized) next.set("q", normalized);
    else next.delete("q");
  }

  function handleQueryChange(value: string) {
    setQueryState({ value, urlValue: currentQuery });
    cancelPendingSearch();
    const scheduledFromQuery = currentQuery;
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      const next = new URLSearchParams(window.location.search);
      // Do not let a draft scheduled for an older URL undo browser navigation.
      if ((next.get("q") ?? "").trim() !== scheduledFromQuery) return;
      setSearchParam(next, value);
      navigate(next);
    }, 300);
  }

  function handleFilterChange(key: string, value: string) {
    cancelPendingSearch();
    const next = new URLSearchParams(window.location.search);
    setSearchParam(next, query);
    if (value) next.set(key, value);
    else next.delete(key);
    navigate(next);
  }

  function handleClearFilters() {
    cancelPendingSearch();
    setQueryState({ value: "", urlValue: currentQuery });
    router.replace(pathname);
  }

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = null;
    },
    [currentQuery],
  );

  const hasFilters = Array.from(searchParams.keys()).some(
    (key) => key !== "page",
  );

  return (
    <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
      <div className="relative min-w-0 flex-1">
        <label className="sr-only" htmlFor={searchId}>
          {placeholder}
        </label>
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
        />
        <input
          id={searchId}
          value={query}
          onChange={(event) => handleQueryChange(event.target.value)}
          placeholder={placeholder}
          className="h-10 w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-9 text-sm outline-none transition placeholder:text-slate-500 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
        />
        {query && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => handleQueryChange("")}
            className="absolute right-2 top-1/2 grid size-7 -translate-y-1/2 place-items-center rounded text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="size-4" />
          </button>
        )}
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:flex">
        {filters.map((filter) => (
          <div key={filter.key}>
            <label className="sr-only" htmlFor={`filter-${filter.key}`}>
              {filter.label}
            </label>
            <select
              id={`filter-${filter.key}`}
              value={searchParams.get(filter.key) ?? ""}
              onChange={(event) =>
                handleFilterChange(filter.key, event.target.value)
              }
              className="h-10 w-full rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-700 outline-none focus:border-indigo-400 lg:w-auto"
            >
              <option value="">{filter.label}</option>
              {filter.options.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        ))}
      </div>
      {hasFilters && (
        <button
          type="button"
          onClick={handleClearFilters}
          className="h-10 shrink-0 rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}
