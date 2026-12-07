"use server";

import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type TaskFormState = {
  error?: string;
  fieldErrors?: {
    title?: string[];
    description?: string[];
    dueDate?: string[];
  };
};

const taskSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "A task title is required.")
    .max(200, "Task title must be 200 characters or fewer."),
  description: z
    .string()
    .trim()
    .max(2000, "Description must be 2,000 characters or fewer."),
  status: z.enum(["todo", "in_progress", "done"]),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  dueDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid due date.")
    .or(z.literal("")),
});

async function currentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

function parseTask(formData: FormData) {
  const parsed = taskSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    return {
      state: {
        fieldErrors: parsed.error.flatten().fieldErrors,
      } satisfies TaskFormState,
    };
  return { data: parsed.data };
}

async function requireOwnedProject(projectId: string) {
  const { supabase, user } = await currentUser();
  const { data: project, error } = await supabase
    .from("projects")
    .select("id")
    .eq("id", projectId)
    .eq("owner_id", user.id)
    .maybeSingle();
  if (error) {
    throw new Error("Unable to verify this project. Please try again.");
  }
  if (!project) notFound();
  return { supabase, user };
}

export async function createTask(
  projectId: string,
  _: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  const parsed = parseTask(formData);
  if ("state" in parsed) return parsed.state!;
  const { supabase, user } = await requireOwnedProject(projectId);
  const { error } = await supabase.from("tasks").insert({
    project_id: projectId,
    owner_id: user.id,
    title: parsed.data.title,
    description: parsed.data.description,
    status: parsed.data.status,
    priority: parsed.data.priority,
    due_date: parsed.data.dueDate || null,
  });
  if (error) return { error: "Unable to create the task. Please try again." };
  revalidatePath(`/projects/${projectId}`);
  redirect(`/projects/${projectId}`);
}

export async function updateTask(
  projectId: string,
  taskId: string,
  _: TaskFormState,
  formData: FormData,
): Promise<TaskFormState> {
  const parsed = parseTask(formData);
  if ("state" in parsed) return parsed.state!;
  const { supabase, user } = await requireOwnedProject(projectId);
  const { data, error } = await supabase
    .from("tasks")
    .update({
      title: parsed.data.title,
      description: parsed.data.description,
      status: parsed.data.status,
      priority: parsed.data.priority,
      due_date: parsed.data.dueDate || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", taskId)
    .eq("project_id", projectId)
    .eq("owner_id", user.id)
    .select("id")
    .maybeSingle();
  if (error || !data)
    return { error: "Unable to update the task. Please try again." };
  revalidatePath(`/projects/${projectId}`);
  revalidatePath(`/projects/${projectId}/tasks/${taskId}`);
  redirect(`/projects/${projectId}`);
}

export async function deleteTask(projectId: string, taskId: string) {
  const { supabase, user } = await requireOwnedProject(projectId);
  const { error } = await supabase
    .from("tasks")
    .delete()
    .eq("id", taskId)
    .eq("project_id", projectId)
    .eq("owner_id", user.id);
  if (error) redirect(`/projects/${projectId}?error=task-delete`);
  revalidatePath(`/projects/${projectId}`);
  redirect(`/projects/${projectId}`);
}

export async function updateTaskField(
  projectId: string,
  taskId: string,
  field: "status" | "priority",
  value: string,
) {
  const valid =
    field === "status"
      ? ["todo", "in_progress", "done"]
      : ["low", "medium", "high", "urgent"];
  if (!valid.includes(value)) return { error: "Invalid value." };
  const { supabase, user } = await requireOwnedProject(projectId);
  const { data, error } = await supabase
    .from("tasks")
    .update({ [field]: value, updated_at: new Date().toISOString() })
    .eq("id", taskId)
    .eq("project_id", projectId)
    .eq("owner_id", user.id)
    .select("id")
    .maybeSingle();
  if (error || !data) return { error: "Unable to update task." };
  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/dashboard");
  return { success: true };
}
