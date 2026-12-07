"use client";

import { useState, useTransition } from "react";
import { updateTaskField } from "@/app/actions/tasks";
import { useToast } from "@/components/toast-provider";

export function TaskQuickFields({
  projectId,
  taskId,
  status,
  priority,
}: {
  projectId: string;
  taskId: string;
  status: string;
  priority: string;
}) {
  const [pending, startTransition] = useTransition();
  const [values, setValues] = useState({ status, priority });
  const { showToast } = useToast();
  const change = (field: "status" | "priority", value: string) => {
    const previous = values[field];
    setValues((current) => ({ ...current, [field]: value }));
    startTransition(async () => {
      const result = await updateTaskField(projectId, taskId, field, value);
      if (result?.error) {
        setValues((current) => ({ ...current, [field]: previous }));
        showToast("Failed to update task. Please try again.", "error");
      } else
        showToast(`${field === "status" ? "Status" : "Priority"} updated.`);
    });
  };
  const statusClass =
    {
      todo: "bg-slate-100 text-slate-700",
      in_progress: "bg-sky-50 text-sky-700",
      done: "bg-emerald-50 text-emerald-700",
    }[values.status] ?? "bg-slate-100 text-slate-700";
  const priorityClass =
    {
      low: "bg-slate-100 text-slate-700",
      medium: "bg-violet-50 text-violet-700",
      high: "bg-amber-50 text-amber-700",
      urgent: "bg-rose-50 text-rose-700",
    }[values.priority] ?? "bg-slate-100 text-slate-700";
  return (
    <div className="flex flex-wrap items-center gap-2 text-xs">
      <label className="sr-only" htmlFor={`status-${taskId}`}>
        Task status
      </label>
      <select
        id={`status-${taskId}`}
        disabled={pending}
        value={values.status}
        onChange={(event) => change("status", event.target.value)}
        className={`rounded-full px-2.5 py-1 font-medium outline-none disabled:opacity-50 ${statusClass}`}
      >
        <option value="todo">To do</option>
        <option value="in_progress">In progress</option>
        <option value="done">Done</option>
      </select>
      <label className="sr-only" htmlFor={`priority-${taskId}`}>
        Task priority
      </label>
      <select
        id={`priority-${taskId}`}
        disabled={pending}
        value={values.priority}
        onChange={(event) => change("priority", event.target.value)}
        className={`rounded-full px-2.5 py-1 font-medium outline-none disabled:opacity-50 ${priorityClass}`}
      >
        <option value="low">Low</option>
        <option value="medium">Medium</option>
        <option value="high">High</option>
        <option value="urgent">Urgent</option>
      </select>
      {pending && <span className="text-slate-500">Saving…</span>}
    </div>
  );
}
