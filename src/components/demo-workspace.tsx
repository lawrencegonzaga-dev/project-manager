"use client";

import Link from "next/link";
import { useState } from "react";
import { DashboardCharts } from "@/components/dashboard-charts";
import {
  KanbanBoard,
  type KanbanStatus,
  type KanbanTask,
} from "@/components/kanban-board";

const sampleTasks: KanbanTask[] = [
  {
    id: "copy",
    title: "Write launch announcement",
    description: "Draft the email and social copy for launch day.",
    priority: "medium",
    status: "todo",
    due_date: null,
  },
  {
    id: "checklist",
    title: "Prepare launch checklist",
    description: "Confirm the final approvals and release steps.",
    priority: "high",
    status: "todo",
    due_date: null,
  },
  {
    id: "mobile",
    title: "Review mobile layouts",
    description: "Check navigation and signup on narrow screens.",
    priority: "high",
    status: "in_progress",
    due_date: null,
  },
  {
    id: "content",
    title: "Proofread product pages",
    description: "Review the headings, links, and CTA labels.",
    priority: "low",
    status: "in_progress",
    due_date: null,
  },
  {
    id: "brief",
    title: "Confirm project scope",
    description: "Agree on launch goals and what goes into the first release.",
    priority: "medium",
    status: "done",
    due_date: null,
  },
  {
    id: "wireframes",
    title: "Approve homepage wireframes",
    description: "Review the page hierarchy and sign off on the layout.",
    priority: "high",
    status: "done",
    due_date: null,
  },
];

const views = ["Dashboard", "Board"] as const;
type View = (typeof views)[number];

export function DemoWorkspace({ initialView }: { initialView: View }) {
  const [view, setView] = useState(initialView);
  const [tasks, setTasks] = useState(sampleTasks);
  const counts = { todo: 0, in_progress: 0, done: 0 };
  for (const task of tasks) counts[task.status as KanbanStatus]++;
  const priorityCounts = ["low", "medium", "high", "urgent"].map(
    (priority) => ({
      name: priority.charAt(0).toUpperCase() + priority.slice(1),
      value: tasks.filter((task) => task.priority === priority).length,
    }),
  );

  function moveTask(taskId: string, status: KanbanStatus) {
    setTasks((current) =>
      current.map((task) => (task.id === taskId ? { ...task, status } : task)),
    );
  }

  return (
    <>
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex min-h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-8">
          <Link href="/" className="text-lg font-semibold text-indigo-700">
            Flowboard
          </Link>
          <Link
            href="/login"
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium hover:border-indigo-300"
          >
            Sign in
          </Link>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">
        <p className="text-sm font-semibold text-indigo-700">
          Interactive demo
        </p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">
          Website launch
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Explore a sample project. Changes last until you reload the page.
        </p>
        <nav
          aria-label="Demo views"
          className="mt-6 flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3"
        >
          {views.map((item) => (
            <button
              key={item}
              type="button"
              aria-pressed={view === item}
              onClick={() => setView(item)}
              className={`rounded-lg px-4 py-2.5 text-sm font-semibold ${view === item ? "bg-indigo-600 text-white" : "bg-white text-slate-700 hover:bg-indigo-50"}`}
            >
              {item}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setTasks(sampleTasks)}
            disabled={tasks === sampleTasks}
            className="rounded-lg px-3 py-2.5 text-sm font-medium text-indigo-700 hover:bg-indigo-50 disabled:opacity-50 sm:ml-auto"
          >
            Reset demo
          </button>
        </nav>
        {view === "Dashboard" ? (
          <section aria-labelledby="demo-summary" className="mt-6">
            <h2 id="demo-summary" className="text-xl font-semibold">
              Project overview
            </h2>
            <dl className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[
                ["Total tasks", tasks.length],
                ["To do", counts.todo],
                ["In progress", counts.in_progress],
                ["Done", counts.done],
              ].map(([label, count]) => (
                <div
                  key={label}
                  className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
                >
                  <dt className="text-sm text-slate-600">{label}</dt>
                  <dd className="mt-2 text-3xl font-semibold tabular-nums">
                    {count}
                  </dd>
                </div>
              ))}
            </dl>
            <DashboardCharts
              statusCounts={counts}
              priorityCounts={priorityCounts}
            />
          </section>
        ) : (
          <section aria-labelledby="demo-board" className="mt-6">
            <h2 id="demo-board" className="text-xl font-semibold">
              Task board
            </h2>
            <p className="mb-4 mt-1 text-sm text-slate-600">
              Drag a task to another column or change its status using the menu
              on its card.
            </p>
            <KanbanBoard initialTasks={tasks} onDemoMove={moveTask} />
          </section>
        )}
      </main>
    </>
  );
}
