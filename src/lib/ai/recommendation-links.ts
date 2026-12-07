import type { AiRecommendation } from "@/lib/ai/types";

export type LinkTask = { id: string; project_id: string };

/**
 * Enforces link integrity between recommendations and the user's workspace.
 * Model-provided IDs are never trusted outright:
 * - A recognized taskId OWNS the link: the paired projectId is forced to that
 *   task's real project, overriding anything the model suggested.
 * - An unrecognized taskId is removed; a leftover projectId must then stand
 *   on its own and is kept only if it exists in the workspace.
 * - A standalone projectId is kept only when it exists in the workspace.
 */
export function normalizeRecommendationLinks(
  items: AiRecommendation[],
  tasks: readonly LinkTask[],
  projectIds: readonly string[],
): AiRecommendation[] {
  const projectByTaskId = new Map(
    tasks.map((task) => [task.id, task.project_id]),
  );
  const knownProjectIds = new Set(projectIds);
  const validatedProjectId = (projectId?: string) =>
    projectId && knownProjectIds.has(projectId) ? projectId : undefined;
  return items.map((item) => {
    const ownerProjectId = item.taskId
      ? projectByTaskId.get(item.taskId)
      : undefined;
    return {
      ...item,
      taskId: ownerProjectId ? item.taskId : undefined,
      projectId: ownerProjectId ?? validatedProjectId(item.projectId),
    };
  });
}
