import Link from "next/link";
import type { Metadata } from "next";
import {
  CalendarCheck2,
  CalendarClock,
  CheckCircle2,
  Plus,
  TriangleAlert,
} from "lucide-react";
import {
  addDaysToDateString,
  formatDateOnly,
  workspaceDateString,
} from "@/lib/date-only";
import { createClient } from "@/lib/supabase/server";

type Task = {
  id: string;
  project_id: string;
  title: string;
  status: string;
  priority: string;
  due_date: string | null;
};

export const metadata: Metadata = { title: "Calendar | Flowboard" };

const priorityClasses: Record<string, string> = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-violet-50 text-violet-700",
  high: "bg-amber-50 text-amber-700",
  urgent: "bg-rose-50 text-rose-700",
};

function TaskGroup({
  title,
  description,
  tasks,
  projectNames,
  tone = "default",
}: {
  title: string;
  description: string;
  tasks: Task[];
  projectNames: Map<string, string>;
  tone?: "default" | "danger" | "success";
}) {
  if (!tasks.length) return null;
  const Icon =
    tone === "danger"
      ? TriangleAlert
      : tone === "success"
        ? CheckCircle2
        : CalendarClock;
  const iconClass =
    tone === "danger"
      ? "bg-rose-50 text-rose-600"
      : tone === "success"
        ? "bg-emerald-50 text-emerald-600"
        : "bg-indigo-50 text-indigo-600";
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <header className="flex items-start gap-3">
        <span
          className={`grid size-10 shrink-0 place-items-center rounded-xl ${iconClass}`}
        >
          <Icon className="size-5" />
        </span>
        <div>
          <h2 className="font-semibold">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">{description}</p>
        </div>
      </header>
      <div className="mt-5 divide-y divide-slate-100">
        {tasks.map((task) => (
          <Link
            key={task.id}
            href={`/projects/${task.project_id}/tasks/${task.id}`}
            className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p
                className={`font-medium ${task.status === "done" ? "text-slate-500 line-through" : "text-slate-900"}`}
              >
                {task.title}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {projectNames.get(task.project_id) ?? "Unknown project"}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-3">
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${priorityClasses[task.priority] ?? priorityClasses.low}`}
              >
                {task.priority}
              </span>
              <span className="text-xs font-medium text-slate-500">
                {task.due_date
                  ? formatDateOnly(task.due_date, {
                      weekday: "short",
                      month: "short",
                      day: "numeric",
                    })
                  : ""}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default async function CalendarPage() {
  const supabase = await createClient();
  const [tasksResult, projectsResult] = await Promise.all([
    supabase
      .from("tasks")
      .select("id, project_id, title, status, priority, due_date")
      .not("due_date", "is", null)
      .order("due_date", { ascending: true })
      .limit(100),
    supabase.from("projects").select("id, name"),
  ]);
  const tasks = (tasksResult.data ?? []) as Task[];
  const projectNames = new Map(
    (projectsResult.data ?? []).map((project) => [project.id, project.name]),
  );
  const today = workspaceDateString();
  const twoWeeks = addDaysToDateString(today, 14);
  const overdue = tasks.filter(
    (task) => task.status !== "done" && task.due_date && task.due_date < today,
  );
  const dueToday = tasks.filter(
    (task) => task.status !== "done" && task.due_date === today,
  );
  const upcoming = tasks.filter(
    (task) =>
      task.status !== "done" &&
      task.due_date &&
      task.due_date > today &&
      task.due_date <= twoWeeks,
  );
  const later = tasks.filter(
    (task) =>
      task.status !== "done" && task.due_date && task.due_date > twoWeeks,
  );
  // Truthful labeling: these are done tasks that have scheduled due dates.
  // With no completion timestamp, recency of completion is unknowable, so the
  // list is ordered by the most recent scheduled due date — and is never
  // presented as recently completed work.
  const completedScheduled = tasks
    .filter((task) => task.status === "done")
    .slice(-8)
    .reverse();

  return (
    <div className="space-y-7">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">Schedule</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Calendar
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            A focused agenda built from project task deadlines.
          </p>
        </div>
        <Link
          href="/projects"
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="size-4" /> Add task from a project
        </Link>
      </header>

      {tasksResult.error || projectsResult.error ? (
        <p
          role="alert"
          className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700"
        >
          The agenda could not be loaded. Please refresh and try again.
        </p>
      ) : tasks.length ? (
        <div className="grid gap-5 xl:grid-cols-2">
          <TaskGroup
            title="Overdue"
            description="Open tasks that need immediate attention."
            tasks={overdue}
            projectNames={projectNames}
            tone="danger"
          />
          <TaskGroup
            title="Due today"
            description="Work scheduled for today."
            tasks={dueToday}
            projectNames={projectNames}
          />
          <TaskGroup
            title="Next 14 days"
            description="Upcoming deadlines across your projects."
            tasks={upcoming}
            projectNames={projectNames}
          />
          <TaskGroup
            title="Later"
            description="Deadlines beyond the next two weeks."
            tasks={later}
            projectNames={projectNames}
          />
          <TaskGroup
            title="Completed scheduled tasks"
            description="Done work with scheduled due dates."
            tasks={completedScheduled}
            projectNames={projectNames}
            tone="success"
          />
        </div>
      ) : (
        <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
            <CalendarCheck2 className="size-6" />
          </span>
          <h2 className="mt-4 font-semibold">Your agenda is clear</h2>
          <p className="mt-2 text-sm text-slate-500">
            Add due dates to tasks and they will appear here automatically.
          </p>
          <Link
            href="/projects"
            className="mt-5 inline-flex text-sm font-medium text-indigo-600"
          >
            Choose a project
          </Link>
        </section>
      )}
    </div>
  );
}
