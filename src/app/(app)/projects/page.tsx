import Link from "next/link";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Plus } from "lucide-react";
import { formatDateOnly } from "@/lib/date-only";
import { ListFilters } from "@/components/list-filters";
import { Pagination } from "@/components/pagination";
import { literalImatchPattern } from "@/lib/postgrest-search";
import { createClient } from "@/lib/supabase/server";

const statusStyles = {
  planning: "bg-slate-100 text-slate-700",
  active: "bg-indigo-50 text-indigo-700",
  on_hold: "bg-amber-50 text-amber-700",
  completed: "bg-emerald-50 text-emerald-700",
};
const statuses = ["planning", "active", "on_hold", "completed"];
const pageSize = 20;

export const metadata: Metadata = { title: "Projects | Flowboard" };

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; status?: string; page?: string }>;
}) {
  const search = await searchParams;
  const q = search.q?.trim() ?? "";
  const status = statuses.includes(search.status ?? "") ? search.status! : "";
  const parsedPage = Number(search.page);
  const requestedPage =
    Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const supabase = await createClient();
  let query = supabase
    .from("projects")
    .select("id, name, description, status, due_date", { count: "exact" });
  if (q) {
    const pattern = literalImatchPattern(q);
    query = query.or(`name.imatch.${pattern},description.imatch.${pattern}`);
  }
  if (status) query = query.eq("status", status);
  const {
    data: projects,
    error,
    count,
  } = await query
    .order("created_at", { ascending: false })
    .range((requestedPage - 1) * pageSize, requestedPage * pageSize - 1);
  const total = count ?? 0;
  const page = Math.min(
    requestedPage,
    Math.max(1, Math.ceil(total / pageSize)),
  );
  if (!error && requestedPage !== page) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (page > 1) params.set("page", String(page));
    redirect("/projects" + (params.size ? "?" + params.toString() : ""));
  }

  return (
    <div className="space-y-7">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">Workspace</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Projects
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Plan and keep track of your work.
          </p>
        </div>
        <Link
          href="/projects/new"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="size-4" /> New project
        </Link>
      </section>
      <ListFilters
        placeholder="Search projects…"
        filters={[
          {
            key: "status",
            label: "All statuses",
            options: [
              { value: "planning", label: "Planning" },
              { value: "active", label: "Active" },
              { value: "on_hold", label: "On hold" },
              { value: "completed", label: "Completed" },
            ],
          },
        ]}
      />
      {error ? (
        <p
          role="alert"
          className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700"
        >
          We couldn&apos;t load your projects.{" "}
          <Link href="/projects" className="font-medium underline">
            Try again
          </Link>
        </p>
      ) : projects?.length ? (
        <>
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {projects.map((project) => (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-200 hover:shadow-md"
              >
                <div className="flex items-start justify-between gap-3">
                  <h2 className="font-semibold">{project.name}</h2>
                  <span
                    className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[project.status as keyof typeof statusStyles]}`}
                  >
                    {project.status.replace("_", " ")}
                  </span>
                </div>
                <p className="mt-3 line-clamp-2 min-h-10 text-sm text-slate-500">
                  {project.description || "No description yet."}
                </p>
                <p className="mt-5 text-xs text-slate-500">
                  {project.due_date
                    ? `Due ${formatDateOnly(project.due_date)}`
                    : "No due date"}
                </p>
              </Link>
            ))}
          </section>
          <Pagination
            pathname="/projects"
            search={{ q, status }}
            page={page}
            pageSize={pageSize}
            total={total}
          />
        </>
      ) : (
        <section className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <h2 className="font-semibold">
            {q || status ? "No projects found" : "No projects yet"}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            {q || status
              ? "Try a different search or clear your filters."
              : "Create your first project to start organizing work."}
          </p>
          {q || status ? (
            <Link
              href="/projects"
              className="mt-5 inline-flex text-sm font-medium text-indigo-600"
            >
              Clear filters
            </Link>
          ) : (
            <Link
              href="/projects/new"
              className="mt-5 inline-flex text-sm font-medium text-indigo-600"
            >
              Create project
            </Link>
          )}
        </section>
      )}
    </div>
  );
}
