"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export type AuthFormState = {
  error?: string;
  fieldErrors?: { name?: string[]; email?: string[]; password?: string[] };
  message?: string;
};

const signUpSchema = z.object({
  name: z.string().trim().min(2, "Enter at least 2 characters.").max(80, "Name must be 80 characters or fewer."),
  email: z.email("Enter a valid email address.").trim(),
  password: z.string().min(8, "Use at least 8 characters."),
});

const signInSchema = signUpSchema.pick({ email: true, password: true });

export async function signUp(_: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const supabase = await createClient();
  const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: { data: { full_name: parsed.data.name }, emailRedirectTo: `${siteUrl}/auth/confirm` },
  });

  if (error) {
    return { error: "We couldn't create your account. Please try again." };
  }

  if (data.user?.identities?.length === 0) {
    return {
      error: "We couldn't create your account. Try signing in or use a different email.",
    };
  }
  if (!data.session) return { message: "Check your email to confirm your account, then sign in." };
  redirect("/dashboard");
}

export async function signIn(_: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { fieldErrors: parsed.error.flatten().fieldErrors };

  const rememberMe = formData.get("remember") === "on";
  const supabase = await createClient({ sessionOnly: !rememberMe });
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "Invalid email or password." };
  (await cookies()).set("flowboard-remember", rememberMe ? "true" : "false", {
    path: "/",
    sameSite: "lax",
    httpOnly: true,
    ...(rememberMe ? { maxAge: 400 * 24 * 60 * 60 } : {}),
  });
  redirect("/dashboard");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  (await cookies()).delete("flowboard-remember");
  redirect("/login");
}
