import Link from "next/link";
import { notFound } from "next/navigation";
import { TaskForm } from "@/components/task-form";
import { createClient } from "@/lib/supabase/server";

export default async function EditTaskPage({
  params,
}: {
  params: Promise<{ id: string; taskId: string }>;
}) {
  const { id, taskId } = await params;
  const supabase = await createClient();
  const { data: task, error } = await supabase
    .from("tasks")
    .select("id, title, description, status, priority, due_date")
    .eq("id", taskId)
    .eq("project_id", id)
    .maybeSingle();
  if (error) {
    throw new Error("Unable to load this task. Please try again.");
  }
  if (!task) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href={`/projects/${id}`}
        className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        ← Back to project
      </Link>
      <h1 className="mt-5 text-3xl font-semibold tracking-tight">Edit task</h1>
      <p className="mt-2 text-sm text-slate-500">
        Update the task details below.
      </p>
      <section className="mt-7 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <TaskForm projectId={id} task={task} />
      </section>
    </div>
  );
}
