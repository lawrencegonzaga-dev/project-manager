"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  createTask,
  updateTask,
  type TaskFormState,
} from "@/app/actions/tasks";

type Task = {
  id: string;
  title: string;
  description: string;
  status: "todo" | "in_progress" | "done";
  priority: "low" | "medium" | "high" | "urgent";
  due_date: string | null;
};
const initialState: TaskFormState = {};
const inputClass =
  "mt-1.5 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 aria-[invalid=true]:border-rose-300 aria-[invalid=true]:focus:border-rose-500 aria-[invalid=true]:focus:ring-rose-100";

export function TaskForm({
  projectId,
  task,
  initialTitle = "",
}: {
  projectId: string;
  task?: Task;
  initialTitle?: string;
}) {
  const action = task
    ? updateTask.bind(null, projectId, task.id)
    : createTask.bind(null, projectId);
  const [state, formAction, pending] = useActionState(action, initialState);
  const editMode = Boolean(task);

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label className="text-sm font-medium text-slate-700" htmlFor="title">
          Title
        </label>
        <input
          className={inputClass}
          id="title"
          name="title"
          defaultValue={task?.title ?? initialTitle}
          required
          autoFocus
          maxLength={200}
          aria-invalid={Boolean(state.fieldErrors?.title)}
          aria-describedby={
            state.fieldErrors?.title ? "title-error" : undefined
          }
        />
        {state.fieldErrors?.title?.[0] && (
          <p id="title-error" className="mt-1.5 text-xs text-rose-600">
            {state.fieldErrors.title[0]}
          </p>
        )}
      </div>
      <div>
        <label
          className="text-sm font-medium text-slate-700"
          htmlFor="description"
        >
          Description
        </label>
        <textarea
          className={`${inputClass} h-28 py-2`}
          id="description"
          name="description"
          defaultValue={task?.description ?? ""}
          maxLength={2000}
          aria-invalid={Boolean(state.fieldErrors?.description)}
          aria-describedby={
            state.fieldErrors?.description ? "description-error" : undefined
          }
        />
        {state.fieldErrors?.description?.[0] && (
          <p id="description-error" className="mt-1.5 text-xs text-rose-600">
            {state.fieldErrors.description[0]}
          </p>
        )}
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label
            className="text-sm font-medium text-slate-700"
            htmlFor="priority"
          >
            Priority
          </label>
          <select
            className={inputClass}
            id="priority"
            name="priority"
            defaultValue={task?.priority ?? "medium"}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>
        <div>
          <label
            className="text-sm font-medium text-slate-700"
            htmlFor="status"
          >
            Status
          </label>
          <select
            className={inputClass}
            id="status"
            name="status"
            defaultValue={task?.status ?? "todo"}
          >
            <option value="todo">To do</option>
            <option value="in_progress">In progress</option>
            <option value="done">Done</option>
          </select>
        </div>
        <div>
          <label
            className="text-sm font-medium text-slate-700"
            htmlFor="dueDate"
          >
            Due date
          </label>
          <input
            className={inputClass}
            id="dueDate"
            name="dueDate"
            type="date"
            defaultValue={task?.due_date ?? ""}
            aria-invalid={Boolean(state.fieldErrors?.dueDate)}
            aria-describedby={
              state.fieldErrors?.dueDate ? "due-date-error" : undefined
            }
          />
          {state.fieldErrors?.dueDate?.[0] && (
            <p id="due-date-error" className="mt-1.5 text-xs text-rose-600">
              {state.fieldErrors.dueDate[0]}
            </p>
          )}
        </div>
      </div>
      {state.error && (
        <p
          className="rounded-xl bg-rose-50 px-3 py-2 text-sm text-rose-700"
          role="alert"
        >
          {state.error}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <button
          disabled={pending}
          className="inline-flex h-10 items-center justify-center rounded-xl bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {pending
            ? editMode
              ? "Saving…"
              : "Creating…"
            : editMode
              ? "Save changes"
              : "Create task"}
        </button>
        <Link
          href={`/projects/${projectId}`}
          className="inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
