"use client";

import { useState, useTransition } from "react";
import { updateTaskField } from "@/app/actions/tasks";
import { useToast } from "@/components/toast-provider";

export function TaskQuickFields({ projectId, taskId, status, priority }: { projectId: string; taskId: string; status: string; priority: string }) {
  const [pending, startTransition] = useTransition();
  const [values, setValues] = useState({ status, priority });
  const { showToast } = useToast();
  const change = (field: "status" | "priority", value: string) => { const previous = values[field]; setValues((current) => ({ ...current, [field]: value })); startTransition(async () => { const result = await updateTaskField(projectId, taskId, field, value); if (result?.error) { setValues((current) => ({ ...current, [field]: previous })); showToast("Failed to update task. Please try again.", "error"); } else showToast(`${field === "status" ? "Status" : "Priority"} updated.`); }); };
  return <div className="flex flex-wrap items-center gap-2 text-xs"><label className="sr-only" htmlFor={`status-${taskId}`}>Task status</label><select id={`status-${taskId}`} disabled={pending} value={values.status} onChange={(event) => change("status", event.target.value)} className="rounded-full bg-slate-100 px-2.5 py-1 font-medium text-slate-700 outline-none disabled:opacity-50"><option value="todo">To do</option><option value="in_progress">In progress</option><option value="done">Done</option></select><label className="sr-only" htmlFor={`priority-${taskId}`}>Task priority</label><select id={`priority-${taskId}`} disabled={pending} value={values.priority} onChange={(event) => change("priority", event.target.value)} className="rounded-full bg-violet-50 px-2.5 py-1 font-medium text-violet-700 outline-none disabled:opacity-50"><option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option><option value="urgent">Urgent</option></select>{pending && <span className="text-slate-400">Saving…</span>}</div>;
}
