import { AppShell, type WorkspaceNotification } from "@/components/app-shell";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const today = new Date();
  const horizon = new Date(today);
  horizon.setDate(horizon.getDate() + 7);
  const { data: attentionTasks } = await supabase
    .from("tasks")
    .select("id, project_id, title, due_date, priority")
    .neq("status", "done")
    .not("due_date", "is", null)
    .lte("due_date", horizon.toISOString().slice(0, 10))
    .order("due_date", { ascending: true })
    .limit(8);
  const notifications: WorkspaceNotification[] = (attentionTasks ?? [])
    .filter((task): task is typeof task & { due_date: string } => Boolean(task.due_date))
    .map((task) => ({ id: task.id, projectId: task.project_id, title: task.title, dueDate: task.due_date, priority: task.priority }));

  return <AppShell user={{ email: user.email ?? "", name: user.user_metadata.full_name ?? user.email?.split("@")[0] ?? "User" }} notifications={notifications}>{children}</AppShell>;
}
