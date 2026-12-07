"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type ProjectFormState = {
  error?: string;
  fieldErrors?: {
    name?: string[];
    description?: string[];
    startDate?: string[];
    dueDate?: string[];
  };
};

const projectSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "A project name is required.")
      .max(120, "Project name must be 120 characters or fewer."),
    description: z
      .string()
      .trim()
      .max(2000, "Description must be 2,000 characters or fewer."),
    status: z.enum(["planning", "active", "on_hold", "completed"]),
    startDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid start date.")
      .or(z.literal("")),
    dueDate: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, "Enter a valid due date.")
      .or(z.literal("")),
  })
  .refine(
    ({ startDate, dueDate }) => !startDate || !dueDate || startDate <= dueDate,
    { message: "Due date must be after the start date.", path: ["dueDate"] },
  );

async function currentUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

function parseProject(formData: FormData) {
  const parsed = projectSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    return {
      state: {
        fieldErrors: parsed.error.flatten().fieldErrors,
      } satisfies ProjectFormState,
    };
  return { data: parsed.data };
}

export async function createProject(
  _: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const parsed = parseProject(formData);
  if ("state" in parsed) return parsed.state!;
  const { supabase, user } = await currentUser();
  const { data, error } = await supabase
    .from("projects")
    .insert({
      owner_id: user.id,
      name: parsed.data.name,
      description: parsed.data.description,
      status: parsed.data.status,
      start_date: parsed.data.startDate || null,
      due_date: parsed.data.dueDate || null,
    })
    .select("id")
    .single();
  if (error)
    return { error: "Unable to create the project. Please try again." };
  revalidatePath("/projects");
  redirect(`/projects/${data.id}`);
}

export async function updateProject(
  id: string,
  _: ProjectFormState,
  formData: FormData,
): Promise<ProjectFormState> {
  const parsed = parseProject(formData);
  if ("state" in parsed) return parsed.state!;
  const { supabase, user } = await currentUser();
  const { data, error } = await supabase
    .from("projects")
    .update({
      name: parsed.data.name,
      description: parsed.data.description,
      status: parsed.data.status,
      start_date: parsed.data.startDate || null,
      due_date: parsed.data.dueDate || null,
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("owner_id", user.id)
    .select("id")
    .maybeSingle();
  if (error || !data)
    return { error: "Unable to update the project. Please try again." };
  revalidatePath("/projects");
  revalidatePath(`/projects/${id}`);
  redirect(`/projects/${id}`);
}

export async function deleteProject(id: string) {
  const { supabase, user } = await currentUser();
  const { error } = await supabase
    .from("projects")
    .delete()
    .eq("id", id)
    .eq("owner_id", user.id);
  if (error) redirect(`/projects/${id}?error=delete`);
  revalidatePath("/projects");
  redirect("/projects");
}
