import {
  Bot,
  CalendarDays,
  Database,
  FlaskConical,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { DemoImportForm } from "@/components/demo-import-form";
import { FlowboardMark } from "@/components/flowboard-mark";
import { ProfileForm } from "@/components/profile-form";
import { getAiProviderInfo } from "@/lib/ai";
import { FLOWBOARD_TIME_ZONE } from "@/lib/date-only";
import { getVerifiedUser } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Settings | Flowboard" };

export default async function SettingsPage() {
  const user = await getVerifiedUser();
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
      <header className="flex items-start gap-4 rounded-3xl border border-indigo-100 bg-gradient-to-br from-white via-white to-indigo-100/80 p-6 shadow-sm shadow-indigo-100 sm:p-8">
        <FlowboardMark size={48} />
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Settings</h1>
          <p className="mt-2 text-sm text-slate-600">
            Manage your profile and check how your Flowboard workspace is
            configured.
          </p>
        </div>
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
          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-sm">
            <span className="text-slate-600">
              Email{" "}
              {user.email_confirmed_at ? "verified" : "verification pending"}
            </span>
            <Link
              href="/forgot-password"
              className="font-medium text-indigo-700 hover:underline"
            >
              Send a password reset link
            </Link>
          </div>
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
      <div className="grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
            <CalendarDays className="size-5" />
          </span>
          <h2 className="mt-4 font-semibold">Calendar and deadlines</h2>
          <dl className="mt-3 text-sm">
            <dt className="text-slate-600">Workspace time zone</dt>
            <dd className="mt-1 font-medium">{FLOWBOARD_TIME_ZONE}</dd>
          </dl>
          <p className="mt-3 text-sm leading-6 text-slate-600">
            Flowboard uses this time zone to determine which tasks are due today
            or overdue.
          </p>
          <Link
            href="/calendar"
            className="mt-4 inline-block text-sm font-medium text-indigo-700 hover:underline"
          >
            Open calendar
          </Link>
        </section>
        <section className="rounded-2xl border border-indigo-100 bg-white p-6 shadow-sm">
          <span className="grid size-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
            <FlaskConical className="size-5" />
          </span>
          <h2 className="mt-4 font-semibold">Sample project</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">
            Add Website launch and nine editable tasks to your personal
            workspace.
          </p>
          <div className="mt-4 flex flex-wrap items-start gap-4">
            <DemoImportForm />
            <Link
              href="/demo?view=board"
              className="inline-flex min-h-10 items-center text-sm font-medium text-indigo-700 hover:underline"
            >
              Preview demo
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
