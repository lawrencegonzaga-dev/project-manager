import { Bot, Database, ShieldCheck, UserRound } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile-form";
import { getAiProviderInfo } from "@/lib/ai";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Settings | Flowboard" };

export default async function SettingsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const name =
    user.user_metadata.full_name ?? user.email?.split("@")[0] ?? "User";
  const provider = getAiProviderInfo();
  const assistantDetail = provider.configured
    ? provider.local
      ? `${provider.label} is connected through a configured Ollama endpoint. Relevant workspace context is sent to that endpoint for generative answers.`
      : `${provider.label} is connected. Relevant workspace context is sent to this external provider for generative answers.`
    : "Built-in workspace insights are active. No external model is required.";
  const assistantBadge = provider.configured
    ? provider.local
      ? "Ollama provider"
      : "External provider"
    : "Private analysis mode";

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <header>
        <p className="text-sm font-medium text-indigo-600">Preferences</p>
        <h1 className="mt-1 text-3xl font-semibold tracking-tight">Settings</h1>
        <p className="mt-2 text-sm text-slate-500">
          Manage your profile and understand how workspace data is handled.
        </p>
      </header>
      <div className="grid gap-6 lg:grid-cols-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
              <UserRound className="size-5" />
            </span>
            <div>
              <h2 className="font-semibold">Profile</h2>
              <p className="text-sm text-slate-500">
                Shown in the navigation and workspace header.
              </p>
            </div>
          </div>
          <ProfileForm name={name} email={user.email ?? ""} />
        </section>
        <div className="space-y-6 lg:col-span-2">
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="grid size-10 place-items-center rounded-xl bg-violet-50 text-violet-600">
              <Bot className="size-5" />
            </span>
            <h2 className="mt-4 font-semibold">Project assistant</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              {assistantDetail}
            </p>
            <span
              className={`mt-4 inline-flex rounded-full px-3 py-1 text-xs font-medium ${provider.configured ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
            >
              {assistantBadge}
            </span>
          </section>
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-600">
              <ShieldCheck className="size-5" />
            </span>
            <h2 className="mt-4 font-semibold">Security boundary</h2>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Every project and task request is checked against your
              authenticated account. Database Row Level Security remains the
              final access boundary.
            </p>
            <div className="mt-4 flex items-center gap-2 text-xs font-medium text-emerald-700">
              <Database className="size-4" /> Personal workspace isolation
              active
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
