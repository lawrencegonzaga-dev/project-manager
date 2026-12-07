import Link from "next/link";
import type { Metadata } from "next";
import {
  CheckCircle2,
  CircleDotDashed,
  Clock3,
  FolderKanban,
  ListTodo,
  Plus,
  TriangleAlert,
} from "lucide-react";
import { DashboardCharts } from "@/components/dashboard-charts";
import { formatDateOnly, workspaceDateString } from "@/lib/date-only";
import { createClient } from "@/lib/supabase/server";

type Project = {
  id: string;
  name: string;
  status: string;
  due_date: string | null;
};
type Task = {
  id: string;
  project_id: string;
  title: string;
  status: string;
  priority: string;
  due_date: string | null;
  created_at: string;
  updated_at: string;
};

const formatDate = formatDateOnly;

export const metadata: Metadata = { title: "Dashboard | Flowboard" };

function relativeTime(timestamp: string) {
  const seconds = Math.max(
    0,
    Math.floor((Date.now() - new Date(timestamp).getTime()) / 1000),
  );
  if (seconds < 60) return "Just now";
  if (seconds < 3600) {
    const minutes = Math.floor(seconds / 60);
    return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  }
  if (seconds < 86400) {
    const hours = Math.floor(seconds / 3600);
    return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  }
  const days = Math.floor(seconds / 86400);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export default async function DashboardPage() {
  const supabase = await createClient();
  const [
    {
      data: { user },
    },
    projectsResult,
    tasksResult,
  ] = await Promise.all([
    supabase.auth.getUser(),
    supabase
      .from("projects")
      .select("id, name, status, due_date")
      .order("created_at", { ascending: false }),
    supabase
      .from("tasks")
      .select(
        "id, project_id, title, status, priority, due_date, created_at, updated_at",
      )
      .order("updated_at", { ascending: false }),
  ]);
  const projects = (projectsResult.data ?? []) as Project[];
  const tasks = (tasksResult.data ?? []) as Task[];
  const dashboardError = Boolean(projectsResult.error || tasksResult.error);
  const emptyWorkspace =
    !dashboardError && projects.length === 0 && tasks.length === 0;
  const hasWorkspaceData = projects.length > 0 || tasks.length > 0;
  const today = workspaceDateString();
  const completedTasks = tasks.filter((task) => task.status === "done").length;
  const inProgressTasks = tasks.filter(
    (task) => task.status === "in_progress",
  ).length;
  const overdueTasks = tasks.filter(
    (task) => task.status !== "done" && task.due_date && task.due_date < today,
  ).length;
  const activeProjects = projects.filter(
    (project) => project.status === "active",
  ).length;
  const name =
    user?.user_metadata.full_name?.split(" ")[0] ??
    user?.email?.split("@")[0] ??
    "there";
  const taskCounts = {
    todo: tasks.filter((task) => task.status === "todo").length,
    in_progress: inProgressTasks,
    done: completedTasks,
  };
  const priorityCounts = ["low", "medium", "high", "urgent"].map(
    (priority) => ({
      name: priority,
      value: tasks.filter((task) => task.priority === priority).length,
    }),
  );
  const stats = [
    {
      label: "Total projects",
      value: projects.length,
      detail: `${activeProjects} active`,
      icon: FolderKanban,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      label: "Active projects",
      value: activeProjects,
      detail: `${projects.filter((project) => project.status === "completed").length} completed`,
      icon: CircleDotDashed,
      color: "bg-violet-50 text-violet-600",
    },
    {
      label: "Total tasks",
      value: tasks.length,
      detail: `${taskCounts.todo} to do`,
      icon: ListTodo,
      color: "bg-sky-50 text-sky-600",
    },
    {
      label: "Completed tasks",
      value: completedTasks,
      detail: `${tasks.length ? Math.round((completedTasks / tasks.length) * 100) : 0}% completion rate`,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "In progress",
      value: inProgressTasks,
      detail: "Tasks currently underway",
      icon: Clock3,
      color: "bg-amber-50 text-amber-600",
    },
    {
      label: "Overdue",
      value: overdueTasks,
      detail: overdueTasks ? "Needs attention" : "Nothing overdue",
      icon: TriangleAlert,
      color: "bg-rose-50 text-rose-600",
    },
  ];

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Workspace overview
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Welcome back, {name}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            {dashboardError
              ? "Your dashboard data is temporarily unavailable."
              : hasWorkspaceData
                ? "Here&apos;s how your projects are progressing."
                : "Create a project to organize its tasks, dates, and progress."}
          </p>
        </div>
        {!emptyWorkspace && (
          <Link
            href="/projects/new"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
          >
            <Plus className="size-4" /> New project
          </Link>
        )}
      </section>
      {dashboardError && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800 sm:flex-row sm:items-center sm:justify-between"
        >
          <p>
            We couldn&apos;t load your dashboard data. Check your connection or
            database access, then try again.
          </p>
          <Link
            href="/dashboard"
            className="shrink-0 font-medium underline underline-offset-4"
          >
            Refresh dashboard
          </Link>
        </div>
      )}
      {emptyWorkspace ? (
        <section
          aria-labelledby="dashboard-empty-title"
          className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(16rem,0.8fr)] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                <FolderKanban className="size-4" /> Your workspace is ready
              </span>
              <h2
                id="dashboard-empty-title"
                className="mt-4 max-w-xl text-2xl font-semibold tracking-tight"
              >
                Start with a project for the work you want to manage
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
                Keep related tasks, deadlines, and progress together in one
                place. You can add tasks as soon as your project is created.
              </p>
              <Link
                href="/projects/new"
                className="mt-6 inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700"
              >
                <Plus className="size-4" /> Create your first project
              </Link>
            </div>
            <ol className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
              {[
                [
                  "01",
                  "Create a project",
                  "Give the work a name and timeline.",
                ],
                ["02", "Add tasks", "Break the project into clear steps."],
                ["03", "Track progress", "See updates and deadlines here."],
              ].map(([step, title, description]) => (
                <li
                  key={step}
                  className="flex gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-4"
                >
                  <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white text-xs font-semibold text-indigo-700 shadow-sm">
                    {step}
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900">
                      {title}
                    </h3>
                    <p className="mt-1 text-xs leading-5 text-slate-500">
                      {description}
                    </p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>
      ) : !dashboardError ? (
        <>
          <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {stats.map(({ label, value, detail, icon: Icon, color }) => (
              <article
                key={label}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-sm text-slate-500">{label}</p>
                    <p className="mt-2 text-3xl font-semibold tracking-tight">
                      {value}
                    </p>
                  </div>
                  <span
                    className={`grid size-10 place-items-center rounded-lg ${color}`}
                  >
                    <Icon className="size-5" />
                  </span>
                </div>
                <p className="mt-4 text-xs font-medium text-slate-500">
                  {detail}
                </p>
              </article>
            ))}
          </section>
          <section className="grid gap-6 xl:grid-cols-5">
            <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-semibold">Project progress</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Completion across each project.
                  </p>
                </div>
                <Link
                  href="/projects"
                  className="shrink-0 text-sm font-medium text-indigo-600 hover:text-indigo-700"
                >
                  View all
                </Link>
              </div>
              {projects.length ? (
                <div className="mt-6 space-y-5">
                  {projects.map((project) => {
                    const projectTasks = tasks.filter(
                      (task) => task.project_id === project.id,
                    );
                    const done = projectTasks.filter(
                      (task) => task.status === "done",
                    ).length;
                    const progress = projectTasks.length
                      ? Math.round((done / projectTasks.length) * 100)
                      : 0;
                    return (
                      <Link
                        key={project.id}
                        href={`/projects/${project.id}`}
                        className="block rounded-lg p-2 transition hover:bg-slate-50"
                      >
                        <div className="mb-2 flex items-center justify-between gap-3 text-sm">
                          <span className="truncate font-medium">
                            {project.name}
                          </span>
                          <span className="shrink-0 text-slate-500">
                            {done} / {projectTasks.length} done
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-indigo-600"
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <div className="mt-2 flex justify-between text-xs text-slate-500">
                          <span>{progress}% complete</span>
                          <span>
                            {project.due_date
                              ? `Due ${formatDate(project.due_date)}`
                              : "No due date"}
                          </span>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-6 rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                  Create a project to begin tracking progress.
                </p>
              )}
            </article>
            <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm xl:col-span-2">
              <h2 className="font-semibold">Recently updated tasks</h2>
              <p className="mt-1 text-sm text-slate-500">
                Latest task changes in your workspace.
              </p>
              {tasks.length ? (
                <div className="mt-5 space-y-4">
                  {tasks.slice(0, 5).map((task) => {
                    const created = task.created_at === task.updated_at;
                    const action = created ? "Created" : "Updated";
                    return (
                      <Link
                        key={task.id}
                        href={`/projects/${task.project_id}/tasks/${task.id}`}
                        className="flex gap-3 rounded-lg p-1 transition hover:bg-slate-50"
                      >
                        <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-indigo-100 text-indigo-600">
                          <Clock3 className="size-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium">
                            {action} “{task.title}”
                          </p>
                          <p className="mt-0.5 text-xs text-slate-500">
                            {relativeTime(task.updated_at)}
                          </p>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-6 rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
                  No tasks yet.{" "}
                  <Link
                    href={`/projects/${projects[0].id}/tasks/new`}
                    className="font-medium text-indigo-600 underline underline-offset-4"
                  >
                    Create your first task
                  </Link>{" "}
                  to start tracking activity.
                </p>
              )}
            </article>
          </section>
          <section>
            <div>
              <h2 className="text-lg font-semibold">Task statistics</h2>
              <p className="mt-1 text-sm text-slate-500">
                A breakdown of your tasks by status and priority.
              </p>
            </div>
            <DashboardCharts
              statusCounts={taskCounts}
              priorityCounts={priorityCounts}
            />
          </section>
        </>
      ) : null}
    </div>
  );
}
