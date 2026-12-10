"use client";

import Link from "next/link";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useDraggable,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { CalendarClock, GripVertical } from "lucide-react";
import { startTransition, useState } from "react";
import { updateTaskField } from "@/app/actions/tasks";
import { useToast } from "@/components/toast-provider";
import { formatDateOnly } from "@/lib/date-only";

export type KanbanTask = {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  due_date: string | null;
};
export type KanbanStatus = "todo" | "in_progress" | "done";
type Task = KanbanTask;
type Status = KanbanStatus;
type MoveTask = (taskId: string, status: Status) => void;

const columns: {
  id: Status;
  label: string;
  description: string;
  accent: string;
}[] = [
  {
    id: "todo",
    label: "To do",
    description: "Ready to be picked up",
    accent: "bg-slate-400",
  },
  {
    id: "in_progress",
    label: "In progress",
    description: "Work currently underway",
    accent: "bg-amber-400",
  },
  {
    id: "done",
    label: "Done",
    description: "Completed work",
    accent: "bg-emerald-500",
  },
];

const priorityClasses: Record<string, string> = {
  low: "bg-slate-100 text-slate-600",
  medium: "bg-violet-50 text-violet-700",
  high: "bg-amber-50 text-amber-700",
  urgent: "bg-rose-50 text-rose-700",
};

function TaskCard({
  projectId,
  task,
  onDemoMove,
}: {
  projectId?: string;
  task: Task;
  onDemoMove?: MoveTask;
}) {
  const { attributes, listeners, setNodeRef, transform, isDragging } =
    useDraggable({ id: task.id });
  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;
  return (
    <article
      ref={setNodeRef}
      style={style}
      className={`rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition ${isDragging ? "relative z-20 opacity-70 shadow-xl" : "hover:border-indigo-200 hover:shadow-md"}`}
    >
      <div className="flex items-start gap-2">
        {projectId ? (
          <Link
            href={`/projects/${projectId}/tasks/${task.id}`}
            className="min-w-0 flex-1 font-medium leading-5 text-slate-900 hover:text-indigo-700"
          >
            {task.title}
          </Link>
        ) : (
          <p className="min-w-0 flex-1 font-medium leading-5 text-slate-900">
            {task.title}
          </p>
        )}
        <button
          type="button"
          className="grid size-7 shrink-0 touch-none place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700"
          aria-label={`Move ${task.title}`}
          {...listeners}
          {...attributes}
        >
          <GripVertical className="size-4" />
        </button>
      </div>
      {onDemoMove && (
        <label className="mt-3 flex items-center gap-2 text-xs text-slate-600">
          Move to
          <select
            aria-label={`Status for ${task.title}`}
            value={task.status}
            onChange={(event) =>
              onDemoMove(task.id, event.target.value as Status)
            }
            className="min-h-9 rounded-lg border border-slate-300 bg-white px-2 text-slate-900"
          >
            {columns.map(({ id, label }) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
        </label>
      )}
      {task.description && (
        <p className="mt-2 line-clamp-2 text-sm leading-5 text-slate-500">
          {task.description}
        </p>
      )}
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <span
          className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${priorityClasses[task.priority] ?? priorityClasses.low}`}
        >
          {task.priority}
        </span>
        {task.due_date && (
          <span className="inline-flex items-center gap-1 text-xs text-slate-500">
            <CalendarClock className="size-3.5" />{" "}
            {formatDateOnly(task.due_date)}
          </span>
        )}
      </div>
    </article>
  );
}

function BoardColumn({
  projectId,
  column,
  tasks,
  onDemoMove,
}: {
  projectId?: string;
  column: (typeof columns)[number];
  tasks: Task[];
  onDemoMove?: MoveTask;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  return (
    <section
      ref={setNodeRef}
      className={`min-h-[28rem] rounded-2xl border p-3 transition-colors ${isOver ? "border-indigo-300 bg-indigo-50/70" : "border-slate-200 bg-slate-100/70"}`}
      aria-labelledby={`column-${column.id}`}
    >
      <header className="flex items-start justify-between gap-3 px-1 py-2">
        <div>
          <div className="flex items-center gap-2">
            <span className={`size-2.5 rounded-full ${column.accent}`} />
            <h2 id={`column-${column.id}`} className="font-semibold">
              {column.label}
            </h2>
          </div>
          <p className="mt-1 text-xs text-slate-500">{column.description}</p>
        </div>
        <span className="grid min-w-7 place-items-center rounded-full bg-white px-2 py-1 text-xs font-semibold text-slate-600 ring-1 ring-slate-200">
          {tasks.length}
        </span>
      </header>
      <div className="mt-2 space-y-3">
        {tasks.map((task) => (
          <TaskCard
            key={task.id}
            projectId={projectId}
            task={task}
            onDemoMove={onDemoMove}
          />
        ))}
        {tasks.length === 0 && (
          <div className="grid min-h-28 place-items-center rounded-xl border border-dashed border-slate-300 bg-white/70 p-4 text-center text-xs leading-5 text-slate-500">
            Drop a task here
          </div>
        )}
      </div>
    </section>
  );
}

export function KanbanBoard({
  projectId,
  initialTasks,
  onDemoMove,
}: { initialTasks: Task[] } & (
  | { projectId: string; onDemoMove?: never }
  | { projectId?: never; onDemoMove: MoveTask }
)) {
  const [workspaceTasks, setTasks] = useState(initialTasks);
  const tasks = onDemoMove ? initialTasks : workspaceTasks;
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor),
  );
  const { showToast } = useToast();

  function onDragEnd(event: DragEndEvent) {
    const taskId = String(event.active.id);
    const status = event.over?.id as Status | undefined;
    if (!status || !columns.some((column) => column.id === status)) return;
    const task = tasks.find((item) => item.id === taskId);
    if (!task || task.status === status) return;
    if (onDemoMove) {
      onDemoMove(taskId, status);
      return;
    }
    const previousStatus = task.status;
    setTasks((current) =>
      current.map((item) => (item.id === taskId ? { ...item, status } : item)),
    );
    startTransition(async () => {
      const result = await updateTaskField(projectId, taskId, "status", status);
      if (result?.error) {
        setTasks((current) =>
          current.map((item) =>
            item.id === taskId ? { ...item, status: previousStatus } : item,
          ),
        );
        showToast("The task could not be moved. Please try again.", "error");
      } else {
        showToast(
          `Task moved to ${columns.find((column) => column.id === status)?.label}.`,
        );
      }
    });
  }

  return (
    <DndContext sensors={sensors} onDragEnd={onDragEnd}>
      <div className="grid gap-4 lg:grid-cols-3">
        {columns.map((column) => (
          <BoardColumn
            key={column.id}
            projectId={projectId}
            column={column}
            tasks={tasks.filter((task) => task.status === column.id)}
            onDemoMove={onDemoMove}
          />
        ))}
      </div>
    </DndContext>
  );
}
