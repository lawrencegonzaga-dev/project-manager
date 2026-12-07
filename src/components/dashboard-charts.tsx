"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

const statusColors = ["#94a3b8", "#f59e0b", "#10b981"];
const priorityColors = ["#38bdf8", "#8b5cf6", "#f97316", "#f43f5e"];

export function DashboardCharts({
  statusCounts,
  priorityCounts,
}: {
  statusCounts: { todo: number; in_progress: number; done: number };
  priorityCounts: { name: string; value: number }[];
}) {
  const statusData = [
    { name: "To do", value: statusCounts.todo },
    { name: "In progress", value: statusCounts.in_progress },
    { name: "Done", value: statusCounts.done },
  ];
  const hasTasks = statusData.some((item) => item.value > 0);
  return (
    <div className="mt-5 grid gap-6 lg:grid-cols-2">
      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="font-semibold">Tasks by status</h3>
        {hasTasks ? (
          <>
            <p className="sr-only">
              {statusData
                .map((item) => `${item.name}: ${item.value}`)
                .join(", ")}
            </p>
            <div className="mt-5 h-64" aria-hidden="true">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={statusData}
                  layout="vertical"
                  margin={{ left: 10, right: 12 }}
                >
                  <CartesianGrid horizontal={false} stroke="#e2e8f0" />
                  <XAxis
                    type="number"
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    type="category"
                    dataKey="name"
                    width={82}
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: "#64748b" }}
                  />
                  <Tooltip
                    cursor={{ fill: "#f8fafc" }}
                    formatter={(value) => [value, "Tasks"]}
                  />
                  <Bar dataKey="value" radius={[0, 5, 5, 0]}>
                    {statusData.map((entry, index) => (
                      <Cell key={entry.name} fill={statusColors[index]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        ) : (
          <div
            role="status"
            className="mt-5 grid h-64 place-items-center rounded-xl border border-dashed border-slate-300 px-6 text-center"
          >
            <p className="max-w-xs text-sm leading-6 text-slate-500">
              Task status insights will appear after you add tasks to a project.
            </p>
          </div>
        )}
      </article>
      <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h3 className="font-semibold">Tasks by priority</h3>
        {hasTasks ? (
          <>
            <p className="sr-only">
              {priorityCounts
                .map((item) => `${item.name}: ${item.value}`)
                .join(", ")}
            </p>
            <div className="mt-5 h-64" aria-hidden="true">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={priorityCounts}
                  margin={{ top: 8, right: 12, left: -20, bottom: 0 }}
                >
                  <CartesianGrid vertical={false} stroke="#e2e8f0" />
                  <XAxis
                    dataKey="name"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fontSize: 12, fill: "#64748b" }}
                    tickFormatter={(value) => {
                      const name = String(value);
                      return name.charAt(0).toUpperCase() + name.slice(1);
                    }}
                  />
                  <YAxis
                    allowDecimals={false}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: "#f8fafc" }}
                    formatter={(value) => [value, "Tasks"]}
                    labelFormatter={(label) => {
                      const name = String(label);
                      return name.charAt(0).toUpperCase() + name.slice(1);
                    }}
                  />
                  <Bar dataKey="value" radius={[5, 5, 0, 0]}>
                    {priorityCounts.map((entry, index) => (
                      <Cell key={entry.name} fill={priorityColors[index]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </>
        ) : (
          <div
            role="status"
            className="mt-5 grid h-64 place-items-center rounded-xl border border-dashed border-slate-300 px-6 text-center"
          >
            <p className="max-w-xs text-sm leading-6 text-slate-500">
              Priority insights will appear after you add tasks to a project.
            </p>
          </div>
        )}
      </article>
    </div>
  );
}
