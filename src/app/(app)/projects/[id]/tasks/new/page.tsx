import Link from "next/link";
import { notFound } from "next/navigation";
import { TaskForm } from "@/components/task-form";
import { createClient } from "@/lib/supabase/server";

export default async function NewTaskPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ title?: string }>;
}) {
  const { id } = await params;
  const { title = "" } = await searchParams;
  const supabase = await createClient();
  const { data: project, error } = await supabase
    .from("projects")
    .select("id")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw new Error("Unable to load this project. Please try again.");
  }
  if (!project) notFound();
  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href={`/projects/${id}`}
        className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        ← Back to project
      </Link>
      <h1 className="mt-5 text-3xl font-semibold tracking-tight">
        Create a task
      </h1>
      <p className="mt-2 text-sm text-slate-500">Add a task to this project.</p>
      <section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <TaskForm projectId={id} initialTitle={title.slice(0, 200)} />
      </section>
    </div>
  );
}
