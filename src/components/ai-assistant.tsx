"use client";

import Link from "next/link";
import {
  Bot,
  CornerDownLeft,
  Cpu,
  ExternalLink,
  LoaderCircle,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { type FormEvent, useState } from "react";
import type { AiProviderInfo, AiResponse } from "@/lib/ai/types";

type Message =
  | { role: "user"; content: string }
  | { role: "assistant"; response: AiResponse };
type ProjectOption = { id: string; name: string };

const prompts = [
  "What should I work on first?",
  "What am I behind on?",
  "Summarize my projects",
  "Break down user authentication into tasks",
];

export function AiAssistant({
  providerInfo,
  projects,
}: {
  providerInfo: AiProviderInfo;
  projects: ProjectOption[];
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [lastQuestion, setLastQuestion] = useState("");
  const [selectedProject, setSelectedProject] = useState(projects[0]?.id ?? "");

  async function send(message = input) {
    const question = message.trim();
    if (!question || loading) return;
    setMessages((current) => [...current, { role: "user", content: question }]);
    setInput("");
    setLastQuestion(question);
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: question }),
      });
      const data = (await response.json()) as AiResponse & { error?: string };
      if (!response.ok)
        throw new Error(
          data.error ?? "The project assistant could not respond.",
        );
      setMessages((current) => [
        ...current,
        { role: "assistant", response: data },
      ]);
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "The project assistant could not respond.",
      );
    } finally {
      setLoading(false);
    }
  }

  function submit(event: FormEvent) {
    event.preventDefault();
    void send();
  }

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <header className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="grid size-11 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
            <Bot className="size-5" />
          </span>
          <div>
            <h1 className="font-semibold">Project Assistant</h1>
            <p className="text-sm text-slate-500">
              Grounded guidance from your current workspace.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${providerInfo.configured ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"}`}
          >
            <Cpu className="size-3.5" /> {providerInfo.label}
          </span>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setError("");
              }}
              className="grid size-8 place-items-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              aria-label="Clear conversation"
            >
              <Trash2 className="size-4" />
            </button>
          )}
        </div>
      </header>

      <div className="min-h-[28rem] space-y-5 p-5" aria-live="polite">
        {messages.length === 0 && (
          <div className="py-8 text-center">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
              <Sparkles className="size-6" />
            </span>
            <h2 className="mt-4 text-lg font-semibold">
              Turn workspace data into a clear next step
            </h2>
            <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
              Prioritization, overdue analysis, and summaries work without a
              model. Connect an optional provider for more flexible feature
              breakdowns.
            </p>
            <div className="mx-auto mt-6 grid max-w-2xl gap-2 sm:grid-cols-2">
              {prompts.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => void send(prompt)}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-left text-sm text-slate-700 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  {prompt}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((message, index) =>
          message.role === "user" ? (
            <div
              key={index}
              className="ml-auto max-w-[88%] rounded-2xl rounded-br-sm bg-indigo-600 px-4 py-3 text-sm leading-6 text-white"
            >
              {message.content}
            </div>
          ) : (
            <article
              key={index}
              className="max-w-[94%] rounded-2xl rounded-bl-sm border border-slate-200 bg-slate-50 p-4"
            >
              <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-slate-700">
                  {message.response.provider}
                </span>
                <span>·</span>
                <span>
                  {message.response.mode === "generative"
                    ? "Generative response"
                    : "Deterministic workspace analysis"}
                </span>
              </div>
              {message.response.notice && (
                <p className="mb-3 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                  {message.response.notice}
                </p>
              )}
              <p className="whitespace-pre-wrap text-sm leading-6 text-slate-700">
                {message.response.answer}
              </p>

              {message.response.recommendations.length > 0 && (
                <div className="mt-4 space-y-2 border-t border-slate-200 pt-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Recommended focus
                  </p>
                  {message.response.recommendations.map((item, itemIndex) => {
                    const content = (
                      <>
                        <p className="font-medium text-slate-900">
                          {item.title}
                        </p>
                        <p className="mt-1 text-slate-500">{item.reason}</p>
                      </>
                    );
                    return item.taskId && item.projectId ? (
                      <Link
                        key={`${item.title}-${itemIndex}`}
                        href={`/projects/${item.projectId}/tasks/${item.taskId}`}
                        className="block rounded-xl bg-white p-3 text-sm ring-1 ring-slate-200 hover:ring-indigo-200"
                      >
                        {content}
                      </Link>
                    ) : (
                      <div
                        key={`${item.title}-${itemIndex}`}
                        className="rounded-xl bg-white p-3 text-sm ring-1 ring-slate-200"
                      >
                        {content}
                      </div>
                    );
                  })}
                </div>
              )}

              {message.response.suggestions.length > 0 && (
                <div className="mt-4 border-t border-slate-200 pt-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Task drafts
                    </p>
                    {projects.length > 0 && (
                      <label className="flex items-center gap-2 text-xs text-slate-500">
                        Add to{" "}
                        <select
                          value={selectedProject}
                          onChange={(event) =>
                            setSelectedProject(event.target.value)
                          }
                          className="h-8 rounded-lg border border-slate-200 bg-white px-2 text-slate-700"
                        >
                          <option value="" disabled>
                            Select project
                          </option>
                          {projects.map((project) => (
                            <option key={project.id} value={project.id}>
                              {project.name}
                            </option>
                          ))}
                        </select>
                      </label>
                    )}
                  </div>
                  <ul className="mt-3 space-y-2">
                    {message.response.suggestions.map((suggestion) => (
                      <li
                        key={suggestion}
                        className="flex items-center justify-between gap-3 rounded-xl bg-white p-3 text-sm ring-1 ring-slate-200"
                      >
                        <span>{suggestion}</span>
                        <Link
                          href={
                            selectedProject
                              ? `/projects/${selectedProject}/tasks/new?title=${encodeURIComponent(suggestion)}`
                              : "/projects/new"
                          }
                          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
                        >
                          Review <ExternalLink className="size-3" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </article>
          ),
        )}

        {loading && (
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <LoaderCircle className="size-4 animate-spin" /> Reviewing your
            workspace…
          </div>
        )}
        {error && (
          <div
            className="flex flex-col gap-3 rounded-xl bg-rose-50 p-3 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between"
            role="alert"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void send(lastQuestion)}
              className="inline-flex items-center gap-1.5 font-medium"
            >
              <RotateCcw className="size-3.5" /> Retry
            </button>
          </div>
        )}
      </div>

      <form
        onSubmit={submit}
        className="flex gap-2 border-t border-slate-100 bg-white p-4"
      >
        <label className="sr-only" htmlFor="ai-question">
          Ask about your projects
        </label>
        <input
          id="ai-question"
          value={input}
          onChange={(event) => setInput(event.target.value)}
          disabled={loading}
          maxLength={1_000}
          placeholder="Ask what needs attention…"
          className="h-11 min-w-0 flex-1 rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
        />
        <button
          disabled={loading || !input.trim()}
          className="inline-flex h-11 items-center gap-2 rounded-xl bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <CornerDownLeft className="size-4" />{" "}
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </section>
  );
}
