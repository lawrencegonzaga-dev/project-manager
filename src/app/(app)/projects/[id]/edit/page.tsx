import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectForm } from "@/components/project-form";
import { createClient } from "@/lib/supabase/server";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: project, error } = await supabase
    .from("projects")
    .select("id, name, description, status, start_date, due_date")
    .eq("id", id)
    .maybeSingle();
  if (error) {
    throw new Error("Unable to load this project. Please try again.");
  }
  if (!project) notFound();

  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href={`/projects/${project.id}`}
        className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        ← Back to project
      </Link>
      <h1 className="mt-5 text-3xl font-semibold tracking-tight">
        Edit project
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        Update the project details below.
      </p>
      <section className="mt-7 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <ProjectForm project={project} />
      </section>
    </div>
  );
}
