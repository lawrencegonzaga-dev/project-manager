import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarClock, Plus, TriangleAlert } from "lucide-react";
import { DeleteTaskDialog } from "@/components/delete-task-dialog";
import { ListFilters } from "@/components/list-filters";
import { Pagination } from "@/components/pagination";
import { TaskQuickFields } from "@/components/task-quick-fields";
import {
  endOfWeekDateString,
  formatDateOnly,
  workspaceDateString,
} from "@/lib/date-only";
import { literalImatchPattern } from "@/lib/postgrest-search";
import { createClient } from "@/lib/supabase/server";

const statuses = ["todo", "in_progress", "done"];
const priorities = ["low", "medium", "high", "urgent"];
const dueFilters = ["overdue", "today", "week", "none"];
const sorts = ["newest", "oldest", "due_date", "priority", "updated"];
const pageSize = 25;
const dateText = formatDateOnly;

export async function ProjectTasks({
  projectId,
  searchParams,
}: {
  projectId: string;
  searchParams: {
    q?: string;
    status?: string;
    priority?: string;
    due?: string;
    sort?: string;
    page?: string;
  };
}) {
  const q = searchParams.q?.trim() ?? "";
  const status = statuses.includes(searchParams.status ?? "")
    ? searchParams.status!
    : "";
  const priority = priorities.includes(searchParams.priority ?? "")
    ? searchParams.priority!
    : "";
  const due = dueFilters.includes(searchParams.due ?? "")
    ? searchParams.due!
    : "";
  const sort = sorts.includes(searchParams.sort ?? "")
    ? searchParams.sort!
    : "newest";
  const parsedPage = Number(searchParams.page);
  const requestedPage =
    Number.isInteger(parsedPage) && parsedPage > 0 ? parsedPage : 1;
  const today = workspaceDateString();
  const weekEndDate = endOfWeekDateString(today);
  const supabase = await createClient();
  let query = supabase
    .from("tasks")
    .select("id, title, description, status, priority, due_date, created_at", {
      count: "exact",
    })
    .eq("project_id", projectId);
  if (q) {
    const pattern = literalImatchPattern(q);
    query = query.or(`title.imatch.${pattern},description.imatch.${pattern}`);
  }
  if (status) query = query.eq("status", status);
  if (priority) query = query.eq("priority", priority);
  if (due === "overdue")
    query = query.lt("due_date", today).neq("status", "done");
  if (due === "today") query = query.eq("due_date", today);
  if (due === "week")
    query = query.gte("due_date", today).lte("due_date", weekEndDate);
  if (due === "none") query = query.is("due_date", null);
  if (sort === "oldest") query = query.order("created_at", { ascending: true });
  else if (sort === "due_date")
    query = query.order("due_date", { ascending: true, nullsFirst: false });
  else if (sort === "priority")
    query = query
      .order("priority_rank", { ascending: true })
      .order("created_at", { ascending: false });
  else if (sort === "updated")
    query = query.order("updated_at", { ascending: false });
  else query = query.order("created_at", { ascending: false });
  const {
    data: tasks,
    error,
    count,
  } = await query.range(
    (requestedPage - 1) * pageSize,
    requestedPage * pageSize - 1,
  );
  const total = count ?? 0;
  const page = Math.min(
    requestedPage,
    Math.max(1, Math.ceil(total / pageSize)),
  );
  const pathname = `/projects/${projectId}`;
  if (!error && requestedPage !== page) {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (status) params.set("status", status);
    if (priority) params.set("priority", priority);
    if (due) params.set("due", due);
    if (sort) params.set("sort", sort);
    if (page > 1) params.set("page", String(page));
    redirect(pathname + (params.size ? "?" + params.toString() : ""));
  }
  return (
    <section className="mt-8 border-t border-slate-100 pt-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold">Tasks</h2>
          <p className="mt-1 text-sm text-slate-500">
            Work associated with this project.
          </p>
        </div>
        <Link
          href={`${pathname}/tasks/new`}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 text-sm font-medium text-white hover:bg-indigo-700"
        >
          <Plus className="size-4" /> New task
        </Link>
      </div>
      <div className="mt-5">
        <ListFilters
          placeholder="Search tasks…"
          filters={[
            {
              key: "status",
              label: "All statuses",
              options: [
                { value: "todo", label: "To do" },
                { value: "in_progress", label: "In progress" },
                { value: "done", label: "Done" },
              ],
            },
            {
              key: "priority",
              label: "All priorities",
              options: priorities.map((value) => ({
                value,
                label: value[0].toUpperCase() + value.slice(1),
              })),
            },
            {
              key: "due",
              label: "All due dates",
              options: [
                { value: "overdue", label: "Overdue" },
                { value: "today", label: "Due today" },
                { value: "week", label: "Due this week" },
                { value: "none", label: "No due date" },
              ],
            },
            {
              key: "sort",
              label: "Sort: newest",
              options: [
                { value: "newest", label: "Newest" },
                { value: "oldest", label: "Oldest" },
                { value: "due_date", label: "Due date" },
                { value: "priority", label: "Priority" },
                { value: "updated", label: "Recently updated" },
              ],
            },
          ]}
        />
      </div>
      {error ? (
        <p
          role="alert"
          className="mt-5 rounded-lg bg-rose-50 p-4 text-sm text-rose-700"
        >
          Something went wrong loading tasks.{" "}
          <Link href={pathname} className="font-medium underline">
            Try again
          </Link>
        </p>
      ) : tasks?.length ? (
        <>
          <div className="mt-5 space-y-3">
            {tasks.map((task) => {
              const overdue =
                task.status !== "done" &&
                task.due_date &&
                task.due_date < today;
              const dueSoon =
                task.status !== "done" &&
                task.due_date &&
                task.due_date >= today &&
                task.due_date <= weekEndDate;
              return (
                <article
                  key={task.id}
                  className={`rounded-lg border p-4 transition hover:border-indigo-200 hover:shadow-sm ${task.status === "done" ? "border-slate-200 bg-slate-50/70" : "border-slate-200 bg-white"}`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <Link
                        href={`${pathname}/tasks/${task.id}`}
                        className={`font-medium hover:text-indigo-700 ${task.status === "done" ? "text-slate-500 line-through" : "text-slate-900"}`}
                      >
                        {task.title}
                      </Link>
                      {task.description && (
                        <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                          {task.description}
                        </p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Link
                        href={`${pathname}/tasks/${task.id}`}
                        className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
                      >
                        Edit
                      </Link>
                      <DeleteTaskDialog
                        projectId={projectId}
                        taskId={task.id}
                        taskTitle={task.title}
                      />
                    </div>
                  </div>
                  <div className="mt-4 flex flex-wrap items-center gap-2">
                    <TaskQuickFields
                      projectId={projectId}
                      taskId={task.id}
                      status={task.status}
                      priority={task.priority}
                    />
                    {task.due_date && (
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium ${overdue ? "text-rose-600" : dueSoon ? "text-amber-700" : "text-slate-500"}`}
                      >
                        {overdue ? (
                          <TriangleAlert className="size-3.5" />
                        ) : (
                          <CalendarClock className="size-3.5" />
                        )}
                        {overdue
                          ? `Overdue · ${dateText(task.due_date)}`
                          : `Due ${dateText(task.due_date)}`}
                      </span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
          <Pagination
            pathname={pathname}
            search={{ q, status, priority, due, sort }}
            page={page}
            pageSize={pageSize}
            total={total}
          />
        </>
      ) : (
        <div className="mt-5 rounded-lg border border-dashed border-slate-300 p-6 text-center">
          <p className="font-medium">
            {q || status || priority || due
              ? "No tasks found."
              : "No tasks yet."}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {q || status || priority || due
              ? "Try a different search or clear your filters."
              : "Create your first task for this project."}
          </p>
          {q || status || priority || due ? (
            <Link
              href={pathname}
              className="mt-3 inline-flex text-sm font-medium text-indigo-600"
            >
              Clear filters
            </Link>
          ) : (
            <Link
              href={`${pathname}/tasks/new`}
              className="mt-3 inline-flex text-sm font-medium text-indigo-600"
            >
              + New task
            </Link>
          )}
        </div>
      )}
    </section>
  );
}
