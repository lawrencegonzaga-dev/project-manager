import { describe, expect, it } from "vitest";
import {
  buildWorkspaceInsights,
  type InsightProject,
  type InsightTask,
} from "./workspace-insights";

const projects: InsightProject[] = [
  { id: "project-1", name: "Launch", status: "active", due_date: "2026-08-30" },
];
const tasks: InsightTask[] = [
  {
    id: "overdue",
    project_id: "project-1",
    title: "Fix checkout",
    status: "todo",
    priority: "urgent",
    due_date: "2026-08-18",
  },
  {
    id: "soon",
    project_id: "project-1",
    title: "Write release notes",
    status: "in_progress",
    priority: "medium",
    due_date: "2026-08-22",
  },
  {
    id: "done",
    project_id: "project-1",
    title: "Create wireframes",
    status: "done",
    priority: "high",
    due_date: "2026-08-17",
  },
];

describe("buildWorkspaceInsights", () => {
  it("prioritizes overdue urgent work", () => {
    const result = buildWorkspaceInsights(
      "What should I work on first?",
      projects,
      tasks,
      "2026-08-20",
    );
    expect(result.recommendations[0]?.taskId).toBe("overdue");
    expect(result.mode).toBe("workspace_insights");
  });

  it("reports only open overdue work for a risk question", () => {
    const result = buildWorkspaceInsights(
      "What am I behind on?",
      projects,
      tasks,
      "2026-08-20",
    );
    expect(result.recommendations).toHaveLength(1);
    expect(result.answer).toContain("1 open task");
  });

  it("summarizes projects and completion", () => {
    const result = buildWorkspaceInsights(
      "Summarize my projects",
      projects,
      tasks,
      "2026-08-20",
    );
    expect(result.answer).toContain("1 project");
    expect(result.answer).toContain("1 task is complete");
  });

  it("creates reviewable task drafts for a feature", () => {
    const result = buildWorkspaceInsights(
      "Break down notifications into tasks",
      projects,
      tasks,
      "2026-08-20",
    );
    expect(result.suggestions).toHaveLength(6);
    expect(result.suggestions[0]).toContain("notifications");
  });

  it("summarizes every provided project and task, even beyond former API caps", () => {
    const manyProjects: InsightProject[] = Array.from(
      { length: 35 },
      (_, index) => ({
        id: `project-${index}`,
        name: `Project ${index}`,
        status: index < 4 ? "active" : "planning",
        due_date: null,
      }),
    );
    const manyTasks: InsightTask[] = Array.from(
      { length: 120 },
      (_, index) => ({
        id: `task-${index}`,
        project_id: `project-${index % 35}`,
        title: `Task ${index}`,
        status: index < 6 ? "done" : "todo",
        priority: "low",
        due_date: null,
      }),
    );
    const result = buildWorkspaceInsights(
      "Summarize my projects",
      manyProjects,
      manyTasks,
      "2026-08-20",
    );
    expect(result.answer).toContain("35 projects");
    expect(result.answer).toContain("4 active");
    expect(result.answer).toContain("120 tasks");
    expect(result.answer).toContain("6 tasks are complete");
  });
});
