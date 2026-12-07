import { describe, expect, it } from "vitest";
import { normalizeRecommendationLinks } from "./recommendation-links";

const tasks = [
  { id: "task-a", project_id: "project-a" },
  { id: "task-b", project_id: "project-b" },
];
const projectIds = ["project-a", "project-b"];
const base = { title: "Ship checkout fix", reason: "overdue" };

describe("normalizeRecommendationLinks", () => {
  it("keeps a valid taskId with its own matching projectId", () => {
    expect(
      normalizeRecommendationLinks(
        [{ ...base, taskId: "task-a", projectId: "project-a" }],
        tasks,
        projectIds,
      ),
    ).toEqual([{ ...base, taskId: "task-a", projectId: "project-a" }]);
  });

  it("replaces a mismatched projectId with the task's actual project", () => {
    expect(
      normalizeRecommendationLinks(
        [{ ...base, taskId: "task-a", projectId: "project-b" }],
        tasks,
        projectIds,
      ),
    ).toEqual([{ ...base, taskId: "task-a", projectId: "project-a" }]);
  });

  it("derives the projectId from the task when the model omitted it", () => {
    expect(
      normalizeRecommendationLinks(
        [{ ...base, taskId: "task-b" }],
        tasks,
        projectIds,
      ),
    ).toEqual([{ ...base, taskId: "task-b", projectId: "project-b" }]);
  });

  it("drops an invalid taskId and validates the remaining projectId on its own", () => {
    expect(
      normalizeRecommendationLinks(
        [{ ...base, taskId: "ghost-task", projectId: "project-a" }],
        tasks,
        projectIds,
      ),
    ).toEqual([{ ...base, taskId: undefined, projectId: "project-a" }]);
  });

  it("keeps a standalone projectId that exists in the workspace", () => {
    expect(
      normalizeRecommendationLinks(
        [{ ...base, projectId: "project-b" }],
        tasks,
        projectIds,
      ),
    ).toEqual([{ ...base, taskId: undefined, projectId: "project-b" }]);
  });

  it("removes a standalone projectId that does not exist", () => {
    expect(
      normalizeRecommendationLinks(
        [{ ...base, projectId: "ghost-project" }],
        tasks,
        projectIds,
      ),
    ).toEqual([{ ...base, taskId: undefined, projectId: undefined }]);
  });
});
