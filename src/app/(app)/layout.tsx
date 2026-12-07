import { AppShell, type WorkspaceNotification } from "@/components/app-shell";
import { addDaysToDateString, workspaceDateString } from "@/lib/date-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  // Flowboard date-only rule: the 7-day notification horizon and "today"
  // comparisons use ONE configured workspace time zone on both server and
  // client (see src/lib/date-only.ts), never server-local time.
  const horizon = addDaysToDateString(workspaceDateString(), 7);
  const { data: attentionTasks } = await supabase
    .from("tasks")
    .select("id, project_id, title, due_date, priority")
    .neq("status", "done")
    .not("due_date", "is", null)
    .lte("due_date", horizon)
    .order("due_date", { ascending: true })
    .limit(8);
  const notifications: WorkspaceNotification[] = (attentionTasks ?? [])
    .filter((task): task is typeof task & { due_date: string } =>
      Boolean(task.due_date),
    )
    .map((task) => ({
      id: task.id,
      projectId: task.project_id,
      title: task.title,
      dueDate: task.due_date,
      priority: task.priority,
    }));

  return (
    <AppShell
      user={{
        email: user.email ?? "",
        name:
          user.user_metadata.full_name ?? user.email?.split("@")[0] ?? "User",
      }}
      notifications={notifications}
    >
      {children}
    </AppShell>
  );
}
