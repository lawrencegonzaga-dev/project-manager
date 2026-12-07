import type { AiRecommendation, AiResponse } from "@/lib/ai/types";

export type InsightProject = {
  id: string;
  name: string;
  status: string;
  due_date: string | null;
};
export type InsightTask = {
  id: string;
  project_id: string;
  title: string;
  status: string;
  priority: string;
  due_date: string | null;
};

const priorityScore: Record<string, number> = {
  urgent: 40,
  high: 25,
  medium: 10,
  low: 0,
};

function daysBetween(from: string, to: string) {
  return Math.round(
    (new Date(`${to}T00:00:00Z`).getTime() -
      new Date(`${from}T00:00:00Z`).getTime()) /
      86_400_000,
  );
}

function taskScore(task: InsightTask, today: string) {
  const dueDistance = task.due_date ? daysBetween(today, task.due_date) : null;
  return (
    (priorityScore[task.priority] ?? 0) +
    (dueDistance !== null && dueDistance < 0 ? 100 : 0) +
    (dueDistance !== null && dueDistance >= 0 && dueDistance <= 7
      ? 30 - dueDistance
      : 0) +
    (task.status === "in_progress" ? 8 : 0)
  );
}

function reasonFor(task: InsightTask, today: string) {
  const reasons: string[] = [];
  if (task.due_date) {
    const distance = daysBetween(today, task.due_date);
    if (distance < 0)
      reasons.push(
        `${Math.abs(distance)} day${Math.abs(distance) === 1 ? "" : "s"} overdue`,
      );
    else if (distance === 0) reasons.push("due today");
    else if (distance <= 7)
      reasons.push(`due in ${distance} day${distance === 1 ? "" : "s"}`);
  }
  if (task.priority === "urgent" || task.priority === "high")
    reasons.push(`${task.priority} priority`);
  if (task.status === "in_progress") reasons.push("already in progress");
  return reasons.length
    ? reasons.join(" · ")
    : "Next available work based on your current workspace.";
}

function recommendation(task: InsightTask, today: string): AiRecommendation {
  return {
    taskId: task.id,
    projectId: task.project_id,
    title: task.title,
    reason: reasonFor(task, today),
  };
}

function featureName(message: string) {
  return (
    message
      .replace(
        /^(please\s+)?(can you\s+)?(break down|plan|create tasks for)\s+/i,
        "",
      )
      .replace(/\s+into tasks[?.!]*$/i, "")
      .trim() || "the feature"
  );
}

export function buildWorkspaceInsights(
  message: string,
  projects: InsightProject[],
  tasks: InsightTask[],
  today: string,
): AiResponse {
  const question = message.toLowerCase();
  const openTasks = tasks.filter((task) => task.status !== "done");
  const overdue = openTasks.filter(
    (task) => task.due_date && task.due_date < today,
  );
  const ranked = [...openTasks].sort(
    (a, b) => taskScore(b, today) - taskScore(a, today),
  );
  const completed = tasks.length - openTasks.length;
  const activeProjects = projects.filter(
    (project) => project.status === "active",
  ).length;

  if (/break down|into tasks|plan (a|the)|create tasks/.test(question)) {
    const feature = featureName(message);
    return {
      answer: `Here is a practical starting plan for ${feature}. Review these drafts and add the ones that fit your project.`,
      recommendations: [],
      suggestions: [
        `Define requirements and acceptance criteria for ${feature}`,
        `Design the user flow and edge cases for ${feature}`,
        `Implement the core ${feature} workflow`,
        `Add validation, loading, empty, and error states`,
        `Test ${feature} across desktop and mobile`,
        `Document and release ${feature}`,
      ],
      mode: "workspace_insights",
      provider: "Flowboard insights",
    };
  }

  if (/behind|overdue|late|risk/.test(question)) {
    return {
      answer: overdue.length
        ? `${overdue.length} open task${overdue.length === 1 ? " is" : "s are"} overdue. Start with the items below, ordered by urgency.`
        : "You have no overdue tasks. Your workspace is currently on schedule.",
      recommendations: overdue
        .sort((a, b) => taskScore(b, today) - taskScore(a, today))
        .slice(0, 5)
        .map((task) => recommendation(task, today)),
      suggestions: [],
      mode: "workspace_insights",
      provider: "Flowboard insights",
    };
  }

  if (/summary|summarize|overview|progress/.test(question)) {
    return {
      answer: `You have ${projects.length} project${projects.length === 1 ? "" : "s"}, ${activeProjects} active, and ${tasks.length} task${tasks.length === 1 ? "" : "s"}. ${completed} task${completed === 1 ? " is" : "s are"} complete, ${openTasks.length} remain open, and ${overdue.length} are overdue.`,
      recommendations: ranked
        .slice(0, 3)
        .map((task) => recommendation(task, today)),
      suggestions: [],
      mode: "workspace_insights",
      provider: "Flowboard insights",
    };
  }

  return {
    answer: ranked.length
      ? "Based on due dates, priority, and current status, these are the strongest candidates for your next focus."
      : "There are no open tasks to prioritize. Create a task or ask me to break a feature into a starting plan.",
    recommendations: ranked
      .slice(0, 5)
      .map((task) => recommendation(task, today)),
    suggestions: [],
    mode: "workspace_insights",
    provider: "Flowboard insights",
  };
}
