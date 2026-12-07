"use client";

import Link from "next/link";
import { useActionState } from "react";
import {
  createProject,
  updateProject,
  type ProjectFormState,
} from "@/app/actions/projects";

type Project = {
  id: string;
  name: string;
  description: string;
  status: "planning" | "active" | "on_hold" | "completed";
  start_date: string | null;
  due_date: string | null;
};
const initialState: ProjectFormState = {};
const inputClass =
  "mt-1.5 h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 aria-[invalid=true]:border-rose-300 aria-[invalid=true]:focus:border-rose-500 aria-[invalid=true]:focus:ring-rose-100";

export function ProjectForm({ project }: { project?: Project }) {
  const action = project ? updateProject.bind(null, project.id) : createProject;
  const [state, formAction, pending] = useActionState(action, initialState);
  const editMode = Boolean(project);
  const cancelHref = project ? `/projects/${project.id}` : "/projects";

  return (
    <form action={formAction} className="space-y-5">
      <div>
        <label className="text-sm font-medium text-slate-700" htmlFor="name">
          Project name
        </label>
        <input
          className={inputClass}
          id="name"
          name="name"
          defaultValue={project?.name}
          required
          autoFocus
          maxLength={120}
          aria-invalid={Boolean(state.fieldErrors?.name)}
          aria-describedby={
            state.fieldErrors?.name ? "project-name-error" : undefined
          }
        />
        {state.fieldErrors?.name?.[0] && (
          <p id="project-name-error" className="mt-1.5 text-xs text-rose-600">
            {state.fieldErrors.name[0]}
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
          defaultValue={project?.description}
          maxLength={2000}
          aria-invalid={Boolean(state.fieldErrors?.description)}
          aria-describedby={
            state.fieldErrors?.description
              ? "project-description-error"
              : undefined
          }
        />
        {state.fieldErrors?.description?.[0] && (
          <p
            id="project-description-error"
            className="mt-1.5 text-xs text-rose-600"
          >
            {state.fieldErrors.description[0]}
          </p>
        )}
      </div>
      <div className="grid gap-5 sm:grid-cols-3">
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
            defaultValue={project?.status ?? "planning"}
          >
            <option value="planning">Planning</option>
            <option value="active">Active</option>
            <option value="on_hold">On hold</option>
            <option value="completed">Completed</option>
          </select>
        </div>
        <div>
          <label
            className="text-sm font-medium text-slate-700"
            htmlFor="startDate"
          >
            Start date
          </label>
          <input
            className={inputClass}
            id="startDate"
            name="startDate"
            type="date"
            defaultValue={project?.start_date ?? ""}
            aria-invalid={Boolean(state.fieldErrors?.startDate)}
            aria-describedby={
              state.fieldErrors?.startDate
                ? "project-start-date-error"
                : undefined
            }
          />
          {state.fieldErrors?.startDate?.[0] && (
            <p
              id="project-start-date-error"
              className="mt-1.5 text-xs text-rose-600"
            >
              {state.fieldErrors.startDate[0]}
            </p>
          )}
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
            defaultValue={project?.due_date ?? ""}
            aria-invalid={Boolean(state.fieldErrors?.dueDate)}
            aria-describedby={
              state.fieldErrors?.dueDate ? "project-due-date-error" : undefined
            }
          />
          {state.fieldErrors?.dueDate?.[0] && (
            <p
              id="project-due-date-error"
              className="mt-1.5 text-xs text-rose-600"
            >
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
      <div className="flex flex-wrap gap-3">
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
              : "Create project"}
        </button>
        <Link
          href={cancelHref}
          className="inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-medium text-slate-600 hover:bg-slate-100"
        >
          Cancel
        </Link>
      </div>
    </form>
  );
}
