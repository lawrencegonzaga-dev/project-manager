import { LockKeyhole } from "lucide-react";
import type { Metadata } from "next";
import { AiAssistant } from "@/components/ai-assistant";
import { getAiProviderInfo } from "@/lib/ai";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Project Assistant | Flowboard" };

export default async function AssistantPage() {
  const supabase = await createClient();
  const { data: projects, error } = await supabase
    .from("projects")
    .select("id, name")
    .order("updated_at", { ascending: false });
  if (error) {
    throw new Error("Unable to load your projects. Please try again.");
  }
  const providerInfo = getAiProviderInfo();
  const providerNotice = providerInfo.configured
    ? providerInfo.local
      ? `${providerInfo.label} is configured through an Ollama endpoint. Relevant workspace context is sent to that configured endpoint to generate answers.`
      : `${providerInfo.label} is an external provider. Relevant workspace context, including some task descriptions, is sent to it to generate answers.`
    : "No generative provider is configured. Flowboard uses private, deterministic workspace analysis and never sends your data to an external model.";

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">
            Workspace intelligence
          </p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Make the next decision clearer
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Ask focused questions about priorities, progress, overdue work, or a
            feature you want to plan.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-slate-500">
          <LockKeyhole className="size-4 text-emerald-600" /> Workspace access
          is verified on the server
        </div>
      </header>
      <AiAssistant providerInfo={providerInfo} projects={projects ?? []} />
      <p className="text-center text-xs leading-5 text-slate-500">
        {providerNotice} Review generated output before adding it to a project.
      </p>
    </div>
  );
}
