"use server";

import { createHash } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { addDaysToDateString, workspaceDateString } from "@/lib/date-only";
import { demoProject, getDemoTasks } from "@/lib/demo-data";
import { createClient } from "@/lib/supabase/server";

function sampleId(ownerId: string, record: string) {
  // Stable IDs make concurrent imports and retries safe without updating existing rows.
  const hash = createHash("sha256")
    .update(`flowboard:website-launch:${ownerId}:${record}`)
    .digest("hex");
  return `${hash.slice(0, 8)}-${hash.slice(8, 12)}-8${hash.slice(13, 16)}-8${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
}

export async function importDemoProject(): Promise<{ error: string }> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const today = workspaceDateString();
  const projectId = sampleId(user.id, "project");
  const { error: projectError } = await supabase.from("projects").upsert(
    {
      ...demoProject,
      id: projectId,
      owner_id: user.id,
      start_date: addDaysToDateString(today, -5),
      due_date: addDaysToDateString(today, 7),
    },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (projectError)
    return { error: "The sample project could not be imported. Try again." };

  const { error: taskError } = await supabase.from("tasks").upsert(
    getDemoTasks(today).map((task) => ({
      ...task,
      id: sampleId(user.id, task.id),
      project_id: projectId,
      owner_id: user.id,
    })),
    { onConflict: "id", ignoreDuplicates: true },
  );
  revalidatePath("/", "layout");
  if (taskError)
    return {
      error: "The sample project is ready. Retry the import to add its tasks.",
    };
  redirect(`/projects/${projectId}`);
}
