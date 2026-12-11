import { addDaysToDateString } from "@/lib/date-only";

export const demoProject = {
  name: "Website launch",
  description:
    "Coordinate content, design QA, and release day for a new product website.",
  status: "active",
};

export function getDemoTasks(today: string) {
  return [
    {
      id: "copy",
      title: "Write launch announcement",
      description: "Draft the email and social copy for launch day.",
      priority: "medium",
      status: "todo",
      offset: 3,
    },
    {
      id: "checklist",
      title: "Prepare launch checklist",
      description: "Confirm owners for approvals, monitoring, and rollback.",
      priority: "high",
      status: "todo",
      offset: 5,
    },
    {
      id: "analytics",
      title: "Verify conversion events",
      description: "Check signup and contact form events before launch.",
      priority: "medium",
      status: "todo",
      offset: 4,
    },
    {
      id: "mobile",
      title: "Review mobile layouts",
      description: "Check navigation and signup on narrow screens.",
      priority: "high",
      status: "in_progress",
      offset: 1,
    },
    {
      id: "content",
      title: "Proofread product pages",
      description: "Review headlines, links, and calls to action.",
      priority: "low",
      status: "in_progress",
      offset: 2,
    },
    {
      id: "signup",
      title: "Test signup and confirmation",
      description:
        "Follow the signup flow from first visit to email confirmation.",
      priority: "urgent",
      status: "in_progress",
      offset: 0,
    },
    {
      id: "brief",
      title: "Confirm project scope",
      description:
        "Agree on launch goals and what goes into the first release.",
      priority: "medium",
      status: "done",
      offset: -5,
    },
    {
      id: "wireframes",
      title: "Approve homepage wireframes",
      description: "Review the page hierarchy and sign off on the layout.",
      priority: "high",
      status: "done",
      offset: -3,
    },
    {
      id: "accessibility",
      title: "Check keyboard navigation",
      description: "Verify focus order and the skip link on public pages.",
      priority: "medium",
      status: "done",
      offset: -1,
    },
  ].map(({ offset, ...task }) => ({
    ...task,
    due_date: addDaysToDateString(today, offset),
  }));
}
