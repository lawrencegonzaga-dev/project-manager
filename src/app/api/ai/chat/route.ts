import { getAiProvider } from "@/lib/ai";
import type { AiResponse } from "@/lib/ai/types";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null) as { message?: unknown } | null; const message = typeof body?.message === "string" ? body.message.trim().slice(0, 1_000) : "";
  if (!message) return Response.json({ error: "Enter a question for your assistant." }, { status: 400 });
  const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser();
  if (!user) return Response.json({ error: "Please sign in to use the AI assistant." }, { status: 401 });
  const [projectsResult, tasksResult] = await Promise.all([supabase.from("projects").select("id, name, status, due_date").order("updated_at", { ascending: false }).limit(30), supabase.from("tasks").select("id, project_id, title, description, status, priority, due_date, updated_at").order("updated_at", { ascending: false }).limit(100)]);
  if (projectsResult.error || tasksResult.error) return Response.json({ error: "Your workspace data could not be loaded." }, { status: 500 });
  const projects = projectsResult.data ?? []; const tasks = tasksResult.data ?? []; const projectNames = new Map(projects.map((project) => [project.id, project.name]));
  const context = JSON.stringify({ today: new Date().toISOString().slice(0, 10), projects, tasks: tasks.map((task) => ({ ...task, project: projectNames.get(task.project_id) ?? "Unknown project", description: task.description?.slice(0, 500) })) });
  const prompt = `You are Flowboard's project assistant. Answer only from the supplied workspace data. Never invent projects, tasks, dates, or task IDs. Help with summaries, prioritization, overdue analysis, and breaking a requested feature into practical tasks. Return valid JSON only: {"answer":"plain text", "recommendations":[{"taskId":"existing task id when applicable","title":"task title","reason":"brief reason"}], "suggestions":["suggested task title"]}. Use suggestions only for feature breakdowns.\n\nWORKSPACE DATA:\n${context}\n\nUSER QUESTION:\n${message}`;
  try { const raw = await getAiProvider().generate(prompt); const parsed = JSON.parse(raw) as Partial<AiResponse>; const response: AiResponse = { answer: typeof parsed.answer === "string" ? parsed.answer : raw, recommendations: Array.isArray(parsed.recommendations) ? parsed.recommendations.filter((item): item is { taskId?: string; title: string; reason: string } => Boolean(item && typeof item.title === "string" && typeof item.reason === "string")).slice(0, 5) : [], suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions.filter((item): item is string => typeof item === "string").slice(0, 8) : [] }; return Response.json(response); } catch (error) { console.error("Local AI request failed", error); return Response.json({ error: "Ollama is unavailable. Start it locally and pull the configured model, then try again." }, { status: 503 }); }
}
