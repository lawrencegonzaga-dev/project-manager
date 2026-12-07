import Link from "next/link";
import { ProjectForm } from "@/components/project-form";

export default function NewProjectPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <Link
        href="/projects"
        className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        ← Back to projects
      </Link>
      <h1 className="mt-5 text-3xl font-semibold tracking-tight">
        Create a project
      </h1>
      <p className="mt-2 text-sm text-slate-500">
        Add the essentials now; you can update them later.
      </p>
      <section className="mt-7 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <ProjectForm />
      </section>
    </div>
  );
}
