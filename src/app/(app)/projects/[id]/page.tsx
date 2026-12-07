import Link from "next/link";
import { Rows3 } from "lucide-react";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeleteProjectDialog } from "@/components/delete-project-dialog";
import { ProjectTasks } from "@/components/project-tasks";
import { createClient } from "@/lib/supabase/server";

const statusLabels = {
  planning: "Planning",
  active: "Active",
  on_hold: "On hold",
  completed: "Completed",
};
const statusStyles = {
  planning: "bg-slate-100 text-slate-700",
  active: "bg-indigo-50 text-indigo-700",
  on_hold: "bg-amber-50 text-amber-700",
  completed: "bg-emerald-50 text-emerald-700",
};
const errorMessages: Record<string, string> = {
  delete: "We couldn't delete this project. Please try again.",
  "task-delete": "We couldn't delete this task. Please try again.",
};

function formatDate(value: string | null, includeTime = false) {
  if (!value) return "Not set";
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    ...(includeTime ? { timeStyle: "short" } : {}),
    timeZone: "UTC",
  }).format(new Date(value));
}

export default async function ProjectPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{
    q?: string;
    status?: string;
    priority?: string;
    due?: string;
    sort?: string;
    page?: string;
    error?: string;
  }>;
}) {
  const { id } = await params;
  const { error: errorParam, ...taskSearch } = await searchParams;
  const errorMessage = errorParam ? (errorMessages[errorParam] ?? null) : null;
  const supabase = await createClient();
  const { data: project, error } = await supabase
    .from("projects")
    .select(
      "id, name, description, status, start_date, due_date, created_at, updated_at",
    )
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw new Error("Unable to load this project. Please try again.");
  }
  if (!project) notFound();
  const status = project.status as keyof typeof statusLabels;

  return (
    <div className="mx-auto max-w-4xl">
      {errorMessage && (
        <p
          role="alert"
          className="mb-5 rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700"
        >
          {errorMessage}
        </p>
      )}
      <Link
        href="/projects"
        className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        ← Back to projects
      </Link>
      <section className="mt-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <span
              className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[status]}`}
            >
              {statusLabels[status]}
            </span>
            <h1 className="mt-3 text-3xl font-semibold tracking-tight">
              {project.name}
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={`/projects/${project.id}/board`}
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-4 text-sm font-medium text-slate-700 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
            >
              <Rows3 className="size-4" /> Board
            </Link>
            <Link
              href={`/projects/${project.id}/edit`}
              className="inline-flex h-10 items-center rounded-xl bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Edit
            </Link>
            <DeleteProjectDialog
              projectId={project.id}
              projectName={project.name}
            />
          </div>
        </div>
        <div className="mt-8 border-t border-slate-100 pt-6">
          <h2 className="text-sm font-semibold text-slate-900">Description</h2>
          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
            {project.description || "No description provided."}
          </p>
        </div>
        <dl className="mt-8 grid gap-5 border-t border-slate-100 pt-6 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Start date
            </dt>
            <dd className="mt-1 text-sm font-medium text-slate-800">
              {formatDate(project.start_date)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Due date
            </dt>
            <dd className="mt-1 text-sm font-medium text-slate-800">
              {formatDate(project.due_date)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Created
            </dt>
            <dd className="mt-1 text-sm font-medium text-slate-800">
              {formatDate(project.created_at, true)}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Updated
            </dt>
            <dd className="mt-1 text-sm font-medium text-slate-800">
              {formatDate(project.updated_at, true)}
            </dd>
          </div>
        </dl>
        <Suspense
          fallback={
            <section className="mt-8 border-t border-slate-100 pt-7">
              <div className="h-5 w-20 animate-pulse rounded bg-slate-200" />
              <div className="mt-4 h-24 animate-pulse rounded-lg bg-slate-100" />
            </section>
          }
        >
          <ProjectTasks projectId={project.id} searchParams={taskSearch} />
        </Suspense>
      </section>
    </div>
  );
}
