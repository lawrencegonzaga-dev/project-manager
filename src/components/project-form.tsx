"use client";

import { useActionState } from "react";
import { createProject, updateProject, type ProjectFormState } from "@/app/actions/projects";

type Project = { id: string; name: string; description: string; status: "planning" | "active" | "on_hold" | "completed"; start_date: string | null; due_date: string | null };
const initialState: ProjectFormState = {};

const inputClass = "mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

export function ProjectForm({ project }: { project?: Project }) {
  const action = project ? updateProject.bind(null, project.id) : createProject;
  const [state, formAction, pending] = useActionState(action, initialState);
  const editMode = Boolean(project);

  return <form action={formAction} className="space-y-5">
    <div><label className="text-sm font-medium text-slate-700" htmlFor="name">Project name</label><input className={inputClass} id="name" name="name" defaultValue={project?.name} required />{state.fieldErrors?.name?.[0] && <p className="mt-1.5 text-xs text-rose-600">{state.fieldErrors.name[0]}</p>}</div>
    <div><label className="text-sm font-medium text-slate-700" htmlFor="description">Description</label><textarea className={`${inputClass} h-28 py-2`} id="description" name="description" defaultValue={project?.description} />{state.fieldErrors?.description?.[0] && <p className="mt-1.5 text-xs text-rose-600">{state.fieldErrors.description[0]}</p>}</div>
    <div className="grid gap-5 sm:grid-cols-3"><div><label className="text-sm font-medium text-slate-700" htmlFor="status">Status</label><select className={inputClass} id="status" name="status" defaultValue={project?.status ?? "planning"}><option value="planning">Planning</option><option value="active">Active</option><option value="on_hold">On hold</option><option value="completed">Completed</option></select></div><div><label className="text-sm font-medium text-slate-700" htmlFor="startDate">Start date</label><input className={inputClass} id="startDate" name="startDate" type="date" defaultValue={project?.start_date ?? ""} /></div><div><label className="text-sm font-medium text-slate-700" htmlFor="dueDate">Due date</label><input className={inputClass} id="dueDate" name="dueDate" type="date" defaultValue={project?.due_date ?? ""} />{state.fieldErrors?.dueDate?.[0] && <p className="mt-1.5 text-xs text-rose-600">{state.fieldErrors.dueDate[0]}</p>}</div></div>
    {state.error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">{state.error}</p>}
    <button disabled={pending} className="inline-flex h-10 items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">{pending ? (editMode ? "Saving…" : "Creating…") : (editMode ? "Save changes" : "Create project")}</button>
  </form>;
}
