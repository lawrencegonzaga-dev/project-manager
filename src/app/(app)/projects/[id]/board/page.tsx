import Link from "next/link";
import type { Metadata } from "next";
import { List, Plus, Rows3 } from "lucide-react";
import { notFound } from "next/navigation";
import { KanbanBoard } from "@/components/kanban-board";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Project Board | Flowboard" };

export default async function BoardPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const [projectResult, tasksResult] = await Promise.all([
    supabase.from("projects").select("id, name").eq("id", id).maybeSingle(),
    supabase
      .from("tasks")
      .select("id, title, description, status, priority, due_date")
      .eq("project_id", id)
      .order("created_at", { ascending: false }),
  ]);
  if (projectResult.error) {
    throw new Error("Unable to load this project. Please try again.");
  }
  if (!projectResult.data) notFound();

  return (
    <div className="space-y-7">
      <Link
        href={`/projects/${id}`}
        className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        ← Back to project
      </Link>
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            {projectResult.data.name}
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Project board
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Move tasks between columns to update their status.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <Link
              href={`/projects/${id}`}
              className="inline-flex h-9 items-center gap-2 rounded-lg px-3 text-sm font-medium text-slate-600 hover:bg-white"
            >
              <List className="size-4" /> List
            </Link>
            <span className="inline-flex h-9 items-center gap-2 rounded-lg bg-white px-3 text-sm font-medium text-indigo-700 shadow-sm">
              <Rows3 className="size-4" /> Board
            </span>
          </div>
          <Link
            href={`/projects/${id}/tasks/new`}
            className="inline-flex h-10 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus className="size-4" /> New task
          </Link>
        </div>
      </header>
      {tasksResult.error ? (
        <p
          role="alert"
          className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700"
        >
          The board could not be loaded. Please refresh and try again.
        </p>
      ) : (
        <KanbanBoard projectId={id} initialTasks={tasksResult.data ?? []} />
      )}
    </div>
  );
}
