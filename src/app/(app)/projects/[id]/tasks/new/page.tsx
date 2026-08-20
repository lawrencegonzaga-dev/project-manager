import Link from "next/link";
import { TaskForm } from "@/components/task-form";

export default async function NewTaskPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ title?: string }> }) {
  const { id } = await params;
  const { title = "" } = await searchParams;
  return <div className="mx-auto max-w-3xl"><Link href={`/projects/${id}`} className="text-sm font-medium text-indigo-600 hover:text-indigo-700">← Back to project</Link><h1 className="mt-5 text-3xl font-semibold tracking-tight">Create a task</h1><p className="mt-2 text-sm text-slate-500">Add a task to this project.</p><section className="mt-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><TaskForm projectId={id} initialTitle={title.slice(0, 200)} /></section></div>;
}
