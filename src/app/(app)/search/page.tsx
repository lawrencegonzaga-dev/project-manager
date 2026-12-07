import Link from "next/link";
import type { Metadata } from "next";
import { FolderKanban, ListTodo, Search } from "lucide-react";
import { literalImatchPattern } from "@/lib/postgrest-search";
import { createClient } from "@/lib/supabase/server";

type ProjectResult = {
  id: string;
  name: string;
  description: string;
  status: string;
};

type TaskResult = {
  id: string;
  project_id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
};

const statusStyles: Record<string, string> = {
  planning: "bg-slate-100 text-slate-700",
  active: "bg-indigo-50 text-indigo-700",
  on_hold: "bg-amber-50 text-amber-700",
  completed: "bg-emerald-50 text-emerald-700",
  todo: "bg-slate-100 text-slate-700",
  in_progress: "bg-amber-50 text-amber-700",
  done: "bg-emerald-50 text-emerald-700",
};

export const metadata: Metadata = { title: "Search | Flowboard" };

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const search = await searchParams;
  const query = search.q?.trim().slice(0, 120) ?? "";
  let projects: ProjectResult[] = [];
  let tasks: TaskResult[] = [];
  let searchError = false;

  if (query) {
    const supabase = await createClient();
    const pattern = literalImatchPattern(query);
    const [projectsResult, tasksResult] = await Promise.all([
      supabase
        .from("projects")
        .select("id, name, description, status")
        .or(`name.imatch.${pattern},description.imatch.${pattern}`)
        .order("created_at", { ascending: false })
        .limit(10),
      supabase
        .from("tasks")
        .select("id, project_id, title, description, status, priority")
        .or(`title.imatch.${pattern},description.imatch.${pattern}`)
        .order("updated_at", { ascending: false })
        .limit(10),
    ]);

    searchError = Boolean(projectsResult.error || tasksResult.error);
    projects = (projectsResult.data ?? []) as ProjectResult[];
    tasks = (tasksResult.data ?? []) as TaskResult[];
  }

  const hasResults = projects.length > 0 || tasks.length > 0;

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <header>
        <p className="text-sm font-medium text-indigo-600">Workspace</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">
          Search projects and tasks
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Find work by its name or description.
        </p>
      </header>

      <form action="/search" role="search" className="sm:hidden">
        <label htmlFor="mobile-workspace-search" className="sr-only">
          Search projects and tasks
        </label>
        <div className="flex gap-2">
          <div className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-100">
            <Search
              className="size-4 shrink-0 text-slate-400"
              aria-hidden="true"
            />
            <input
              id="mobile-workspace-search"
              type="search"
              name="q"
              defaultValue={query}
              required
              maxLength={120}
              placeholder="Search projects and tasks"
              className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-slate-400"
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Search
          </button>
        </div>
      </form>

      {!query ? (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <span className="mx-auto grid size-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
            <Search className="size-5" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-semibold">What are you looking for?</h2>
          <p className="mt-2 text-sm text-slate-500">
            Search matches project and task names or descriptions.
          </p>
        </section>
      ) : searchError ? (
        <p
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800"
        >
          We couldn&apos;t search your workspace. Check your connection or
          database access, then try again.
        </p>
      ) : hasResults ? (
        <div className="space-y-8">
          <p className="text-sm text-slate-500">
            Results for{" "}
            <span className="font-medium text-slate-800">“{query}”</span>
          </p>

          {projects.length > 0 && (
            <section aria-labelledby="project-results-title">
              <div className="mb-3 flex items-center gap-2">
                <FolderKanban
                  className="size-4 text-indigo-600"
                  aria-hidden="true"
                />
                <h2 id="project-results-title" className="font-semibold">
                  Projects
                </h2>
                <span className="text-sm text-slate-500">
                  {projects.length}
                </span>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {projects.map((project) => (
                  <Link
                    key={project.id}
                    href={`/projects/${project.id}`}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-medium text-slate-900">
                        {project.name}
                      </h3>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[project.status] ?? statusStyles.planning}`}
                      >
                        {project.status.replaceAll("_", " ")}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-500">
                      {project.description || "No description yet."}
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {tasks.length > 0 && (
            <section aria-labelledby="task-results-title">
              <div className="mb-3 flex items-center gap-2">
                <ListTodo
                  className="size-4 text-indigo-600"
                  aria-hidden="true"
                />
                <h2 id="task-results-title" className="font-semibold">
                  Tasks
                </h2>
                <span className="text-sm text-slate-500">{tasks.length}</span>
              </div>
              <div className="grid gap-3 md:grid-cols-2">
                {tasks.map((task) => (
                  <Link
                    key={task.id}
                    href={`/projects/${task.project_id}/tasks/${task.id}`}
                    className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-200 hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-medium text-slate-900">
                        {task.title}
                      </h3>
                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[task.status] ?? statusStyles.todo}`}
                      >
                        {task.status.replaceAll("_", " ")}
                      </span>
                    </div>
                    <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-500">
                      {task.description || "No description yet."}
                    </p>
                    <p className="mt-3 text-xs capitalize text-slate-500">
                      {task.priority} priority
                    </p>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
          <h2 className="font-semibold">No matches found</h2>
          <p className="mt-2 text-sm text-slate-500">
            Try another name or a shorter phrase.
          </p>
        </section>
      )}
    </div>
  );
}
