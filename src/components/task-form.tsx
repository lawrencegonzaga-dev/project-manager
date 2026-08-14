"use client";

import { useActionState } from "react";
import { createTask, updateTask, type TaskFormState } from "@/app/actions/tasks";

type Task = { id: string; title: string; description: string; status: "todo" | "in_progress" | "done"; priority: "low" | "medium" | "high" | "urgent"; due_date: string | null };
const initialState: TaskFormState = {};
const inputClass = "mt-1.5 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100";

export function TaskForm({ projectId, task }: { projectId: string; task?: Task }) {
  const action = task ? updateTask.bind(null, projectId, task.id) : createTask.bind(null, projectId);
  const [state, formAction, pending] = useActionState(action, initialState);
  const editMode = Boolean(task);

  return <form action={formAction} className="space-y-5"><div><label className="text-sm font-medium text-slate-700" htmlFor="title">Title</label><input className={inputClass} id="title" name="title" defaultValue={task?.title} required />{state.fieldErrors?.title?.[0] && <p className="mt-1.5 text-xs text-rose-600">{state.fieldErrors.title[0]}</p>}</div><div><label className="text-sm font-medium text-slate-700" htmlFor="description">Description</label><textarea className={`${inputClass} h-28 py-2`} id="description" name="description" defaultValue={task?.description} />{state.fieldErrors?.description?.[0] && <p className="mt-1.5 text-xs text-rose-600">{state.fieldErrors.description[0]}</p>}</div><div className="grid gap-5 sm:grid-cols-3"><div><label className="text-sm font-medium text-slate-700" htmlFor="priority">Priority</label><select className={inputClass} id="priority" name="priority" defaultValue={task?.priority ?? "medium"}><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select></div><div><label className="text-sm font-medium text-slate-700" htmlFor="status">Status</label><select className={inputClass} id="status" name="status" defaultValue={task?.status ?? "todo"}><option value="todo">To do</option><option value="in_progress">In progress</option><option value="done">Done</option></select></div><div><label className="text-sm font-medium text-slate-700" htmlFor="dueDate">Due date</label><input className={inputClass} id="dueDate" name="dueDate" type="date" defaultValue={task?.due_date ?? ""} /></div></div>{state.error && <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">{state.error}</p>}<button disabled={pending} className="inline-flex h-10 items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60">{pending ? (editMode ? "Saving…" : "Creating…") : (editMode ? "Save changes" : "Create task")}</button></form>;
}
