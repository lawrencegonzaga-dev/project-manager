import { FlowboardMark } from "@/components/flowboard-mark";
import Link from "next/link";
import { LandingAuthTrigger } from "@/components/landing-auth";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  CheckCircle2,
  LayoutDashboard,
  ListChecks,
  LockKeyhole,
  Sparkles,
  type LucideIcon,
} from "lucide-react";

const features: {
  icon: LucideIcon;
  title: string;
  description: string;
}[] = [
  {
    icon: LayoutDashboard,
    title: "See what is moving",
    description:
      "Get a useful overview of active projects, task progress, and work that needs attention.",
  },
  {
    icon: ListChecks,
    title: "Keep tasks organized",
    description:
      "Break projects into clear tasks, then update their status and priority as work changes.",
  },
  {
    icon: CalendarDays,
    title: "Stay ahead of deadlines",
    description:
      "Review upcoming and overdue work in a calendar built around your project schedule.",
  },
  {
    icon: Sparkles,
    title: "Find your next step",
    description:
      "Use built-in workspace insights to spot overdue tasks and make a practical plan.",
  },
];

const sampleProjects = [
  { name: "Website refresh", progress: "72%", color: "#6366f1" },
  { name: "Mobile app", progress: "48%", color: "#8b5cf6" },
  { name: "Course planning", progress: "86%", color: "#10b981" },
];

const sampleTasks = [
  { title: "Review project outline", status: "In progress" },
  { title: "Prepare first draft", status: "To do" },
];

function Brand() {
  return (
    <Link
      href="/"
      aria-label="Flowboard home"
      className="inline-flex items-center gap-3 rounded-lg"
    >
      <FlowboardMark size={40} />
      <span className="text-lg font-semibold tracking-tight text-slate-950">
        Flowboard
      </span>
    </Link>
  );
}

function WorkspacePreview() {
  return (
    <section
      aria-label="Illustrative sample workspace"
      className="relative mx-auto w-full max-w-[620px] rounded-[1.75rem] border border-slate-200/80 bg-white p-3 shadow-2xl shadow-indigo-950/10 sm:p-5"
    >
      <div className="absolute -right-7 -top-7 -z-10 size-40 rounded-full bg-violet-200/60 blur-3xl" />
      <div className="absolute -bottom-8 -left-8 -z-10 size-44 rounded-full bg-indigo-200/60 blur-3xl" />

      <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-1 pb-4">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
            <LayoutDashboard size={19} aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900">
              Workspace overview
            </p>
            <p className="text-xs text-slate-500">A sample workspace</p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
          On track
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 py-4 sm:gap-3">
        {[
          { label: "Projects", value: "03" },
          { label: "Open tasks", value: "12" },
          { label: "Completed", value: "18" },
        ].map((stat) => (
          <div
            className="rounded-2xl border border-slate-100 bg-slate-50/70 p-3 sm:p-4"
            key={stat.label}
          >
            <p className="text-[10px] font-medium text-slate-500 sm:text-xs">
              {stat.label}
            </p>
            <p className="mt-1 text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-slate-100 p-4 sm:p-5">
        <div className="mb-4 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-semibold text-slate-900">
              Project progress
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Sample data for illustration
            </p>
          </div>
          <span className="rounded-lg bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
            This week
          </span>
        </div>

        <div className="space-y-4">
          {sampleProjects.map((project) => (
            <div className="space-y-2" key={project.name}>
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="truncate font-medium text-slate-700">
                  {project.name}
                </span>
                <span className="shrink-0 text-slate-500">
                  {project.progress}
                </span>
              </div>
              <div
                aria-hidden="true"
                className="h-2 overflow-hidden rounded-full bg-slate-100"
              >
                <div
                  className="h-full rounded-full"
                  style={{
                    width: project.progress,
                    backgroundColor: project.color,
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {sampleTasks.map((task) => (
          <div
            className="flex min-w-0 items-center gap-2.5 rounded-xl bg-slate-50 px-3 py-3"
            key={task.title}
          >
            <CheckCircle2
              className="shrink-0 text-indigo-500"
              size={17}
              aria-hidden="true"
            />
            <span className="min-w-0 flex-1 truncate text-xs font-medium text-slate-700">
              {task.title}
            </span>
            <span className="shrink-0 text-[10px] text-slate-500">
              {task.status}
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#f8f9ff] text-slate-950">
      <a
        href="#main"
        className="sr-only z-[100] rounded-md bg-white px-4 py-2 text-sm font-medium text-indigo-700 shadow focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-50 border-b border-slate-200/70 bg-white/90 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <Brand />

          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-8 md:flex"
          >
            <a
              className="text-sm font-medium text-slate-600 hover:text-indigo-700"
              href="#features"
            >
              Features
            </a>
            <a
              className="text-sm font-medium text-slate-600 hover:text-indigo-700"
              href="#workflow"
            >
              How it works
            </a>
            <a
              className="text-sm font-medium text-slate-600 hover:text-indigo-700"
              href="#privacy"
            >
              Your workspace
            </a>
          </nav>

          <div className="flex items-center gap-2 sm:gap-3">
            <LandingAuthTrigger
              mode="login"
              className="rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-950 sm:px-4"
            >
              Sign in
            </LandingAuthTrigger>
            <LandingAuthTrigger
              mode="register"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm shadow-indigo-200 hover:bg-indigo-700 sm:px-4"
            >
              Get started
              <ArrowRight size={15} aria-hidden="true" />
            </LandingAuthTrigger>
          </div>
        </div>
      </header>

      <main id="main">
        <section className="relative isolate border-b border-indigo-100/70">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,_rgba(199,210,254,0.5),_transparent_42%),linear-gradient(180deg,_#ffffff_0%,_#f8f9ff_100%)]"
          />
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 sm:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14 lg:px-8 lg:py-24">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-100 bg-white/80 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-sm">
                <Sparkles size={14} aria-hidden="true" />A personal project
                management workspace
              </div>

              <h1 className="mt-6 text-4xl font-semibold leading-[1.08] tracking-tight text-slate-950 sm:text-5xl lg:text-6xl">
                Make progress
                <span className="block text-indigo-600">feel clear.</span>
              </h1>

              <p className="mt-6 max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                Plan projects, organize tasks, and stay ahead of deadlines in
                one focused workspace built for your work.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <LandingAuthTrigger
                  mode="register"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200/70 hover:bg-indigo-700"
                >
                  Create your workspace
                  <ArrowRight size={16} aria-hidden="true" />
                </LandingAuthTrigger>
                <Link
                  href="/demo"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 hover:border-indigo-200 hover:text-indigo-700"
                >
                  Try demo
                </Link>
              </div>

              <ul className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-600 sm:text-sm">
                {[
                  "Projects and tasks",
                  "A clear view of deadlines",
                  "Workspace insights",
                ].map((item) => (
                  <li className="inline-flex items-center gap-1.5" key={item}>
                    <CheckCircle2
                      size={15}
                      className="text-emerald-600"
                      aria-hidden="true"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <WorkspacePreview />
          </div>
        </section>

        <section
          id="features"
          aria-labelledby="features-heading"
          className="scroll-mt-24 py-20 sm:py-24"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">
                Less scattered, more progress
              </p>
              <h2
                id="features-heading"
                className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl"
              >
                Your project work, in one place.
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-600">
                Keep the plan, daily tasks, and deadlines connected as a project
                moves forward.
              </p>
            </div>

            <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {features.map(({ icon: Icon, title, description }) => (
                <article
                  className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-sm shadow-slate-900/[0.03]"
                  key={title}
                >
                  <span className="grid size-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon size={21} aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-base font-semibold text-slate-950">
                    {title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {description}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="workflow"
          aria-labelledby="workflow-heading"
          className="scroll-mt-24 border-y border-slate-200/70 bg-white py-20 sm:py-24"
        >
          <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-6 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:px-8">
            <div className="max-w-xl">
              <p className="text-sm font-semibold uppercase tracking-[0.16em] text-indigo-600">
                A simple flow
              </p>
              <h2
                id="workflow-heading"
                className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl"
              >
                From project idea to finished work.
              </h2>
              <p className="mt-4 text-base leading-7 text-slate-600">
                Start with the outcome, organize the next actions, and use
                progress and due dates to decide what needs your attention.
              </p>
              <LandingAuthTrigger
                mode="register"
                className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:text-indigo-800"
              >
                Start organizing
                <ArrowUpRight size={16} aria-hidden="true" />
              </LandingAuthTrigger>
            </div>

            <ol className="grid gap-3 sm:grid-cols-3">
              {[
                {
                  number: "01",
                  title: "Create a project",
                  description: "Give your work a clear goal and timeframe.",
                },
                {
                  number: "02",
                  title: "Plan the tasks",
                  description: "Break the project into manageable actions.",
                },
                {
                  number: "03",
                  title: "Track progress",
                  description: "Update status and keep deadlines in view.",
                },
              ].map((step) => (
                <li
                  className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5"
                  key={step.number}
                >
                  <span className="text-xs font-bold tracking-[0.12em] text-indigo-600">
                    {step.number}
                  </span>
                  <h3 className="mt-4 text-base font-semibold text-slate-950">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section
          id="privacy"
          aria-labelledby="privacy-heading"
          className="scroll-mt-24 py-16 sm:py-20"
        >
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col gap-6 rounded-3xl border border-indigo-100 bg-indigo-50/70 p-6 sm:flex-row sm:items-center sm:p-9">
              <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-white text-indigo-700 shadow-sm">
                <LockKeyhole size={25} aria-hidden="true" />
              </span>
              <div className="max-w-2xl">
                <h2
                  id="privacy-heading"
                  className="text-xl font-semibold tracking-tight text-slate-950 sm:text-2xl"
                >
                  A workspace for your own projects.
                </h2>
                <p className="mt-2 text-sm leading-6 text-slate-600 sm:text-base">
                  Flowboard keeps your project planning focused on your account,
                  with projects and tasks organized around the way you work.
                </p>
              </div>
              <LandingAuthTrigger
                mode="register"
                className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-slate-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 sm:ml-auto"
              >
                Get started
                <ArrowRight size={15} aria-hidden="true" />
              </LandingAuthTrigger>
            </div>
          </div>
        </section>

        <section className="px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8">
          <div className="mx-auto max-w-7xl overflow-hidden rounded-[2rem] bg-slate-950 px-6 py-12 text-center text-white sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none mx-auto -mb-16 -mt-20 size-56 rounded-full bg-indigo-600/40 blur-3xl"
            />
            <div className="relative">
              <p className="text-sm font-semibold text-indigo-200">
                Make space for focused work
              </p>
              <h2 className="mx-auto mt-3 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
                Turn your project list into a plan you can follow.
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
                Set up your workspace and keep your next steps, progress, and
                deadlines together.
              </p>
              <div className="mt-7 flex flex-col justify-center gap-3 sm:flex-row">
                <LandingAuthTrigger
                  mode="register"
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-950 hover:bg-indigo-50"
                >
                  Create your workspace
                  <ArrowRight size={16} aria-hidden="true" />
                </LandingAuthTrigger>
                <LandingAuthTrigger
                  mode="login"
                  className="inline-flex min-h-12 items-center justify-center rounded-xl border border-slate-700 px-6 py-3 text-sm font-semibold text-white hover:border-slate-500 hover:bg-white/5"
                >
                  Sign in
                </LandingAuthTrigger>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <FlowboardMark size={32} />
            <span className="text-sm font-semibold text-slate-900">
              Flowboard
            </span>
            <span className="text-sm text-slate-400">
              Personal project management
            </span>
          </div>
          <div className="flex items-center gap-5 text-sm">
            <LandingAuthTrigger
              mode="login"
              className="font-medium text-slate-600 hover:text-indigo-700"
            >
              Sign in
            </LandingAuthTrigger>
            <LandingAuthTrigger
              mode="register"
              className="font-medium text-slate-600 hover:text-indigo-700"
            >
              Create account
            </LandingAuthTrigger>
          </div>
        </div>
      </footer>
    </div>
  );
}
