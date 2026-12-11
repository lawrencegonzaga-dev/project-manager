"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { rememberedEmailCookie, rememberMaxAge, rememberSessionCookie } from "@/lib/supabase/session-cookies";

export type AuthFormState = {
  error?: string;
  fieldErrors?: { name?: string[]; email?: string[]; password?: string[] };
  message?: string;
  confirmationEmail?: string;
};

const signUpSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Enter at least 2 characters.")
    .max(80, "Name must be 80 characters or fewer."),
  email: z.email("Enter a valid email address.").trim(),
  password: z.string().min(8, "Use at least 8 characters."),
});

const signInSchema = signUpSchema.pick({ email: true, password: true });

export async function signUp(
  _: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = signUpSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    return { fieldErrors: parsed.error.flatten().fieldErrors };

  const supabase = await createClient();
  const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";
  const { data, error } = await supabase.auth.signUp({
    email: parsed.data.email,
    password: parsed.data.password,
    options: {
      data: { full_name: parsed.data.name },
      emailRedirectTo: `${siteUrl}/auth/confirm`,
    },
  });

  if (error?.code === "user_already_exists" || error?.code === "email_exists") {
    return { confirmationEmail: parsed.data.email };
  }
  if (error) {
    return {
      error:
        "We couldn't finish signup. If you may already have an account, sign in; otherwise wait a moment and try again.",
    };
  }

  if (data.user?.identities?.length === 0 || !data.session) {
    return { confirmationEmail: parsed.data.email };
  }
  redirect("/dashboard");
}

export async function signIn(
  _: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const parsed = signInSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success)
    return { fieldErrors: parsed.error.flatten().fieldErrors };

  const rememberMe = formData.get("remember") === "on";
  const supabase = await createClient({ sessionOnly: !rememberMe });
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) return { error: "Invalid email or password." };
  const cookieStore = await cookies();
  const cookieOptions = {
    path: "/",
    sameSite: "lax" as const,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  };
  cookieStore.set(rememberSessionCookie, rememberMe ? "true" : "false", {
    ...cookieOptions,
    ...(rememberMe ? { maxAge: rememberMaxAge } : {}),
  });
  if (rememberMe) {
    cookieStore.set(rememberedEmailCookie, parsed.data.email, {
      ...cookieOptions,
      maxAge: rememberMaxAge,
    });
  } else {
    cookieStore.delete(rememberedEmailCookie);
  }
  redirect("/dashboard");
}

export async function getRememberedEmail(): Promise<string> {
  return (await cookies()).get(rememberedEmailCookie)?.value ?? "";
}

const resetPasswordSchema = z.object({
  email: z.email("Enter a valid email address.").trim(),
});

export type ResetPasswordFormState = {
  error?: string;
  fieldErrors?: { email?: string[] };
  message?: string;
};

export async function resetPassword(
  _: ResetPasswordFormState,
  formData: FormData,
): Promise<ResetPasswordFormState> {
  const parsed = resetPasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const supabase = await createClient();
  const siteUrl = process.env.SITE_URL ?? "http://localhost:3000";
  const { error } = await supabase.auth.resetPasswordForEmail(
    parsed.data.email,
    {
      redirectTo: `${siteUrl}/auth/reset-password`,
    },
  );

  if (error) {
    return {
      error: "We couldn't send a reset link. Please try again later.",
    };
  }

  return {
    message:
      "If an account exists for that email, you'll receive a reset link.",
  };
}

const updatePasswordSchema = z
  .object({
    password: z.string().min(8, "Use at least 8 characters."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords don't match.",
    path: ["confirmPassword"],
  });

export type UpdatePasswordFormState = {
  error?: string;
  fieldErrors?: {
    password?: string[];
    confirmPassword?: string[];
  };
  message?: string;
};

export async function updatePassword(
  _: UpdatePasswordFormState,
  formData: FormData,
): Promise<UpdatePasswordFormState> {
  const parsed = updatePasswordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    return { fieldErrors: parsed.error.flatten().fieldErrors };
  }

  const oob = formData.get("oob") as string;
  const email = formData.get("email") as string;
  const password = parsed.data.password;

  if (!oob || !email) {
    return {
      error:
        "Invalid or expired reset link. Please request a new one.",
    };
  }

  const supabase = await createClient();

  const { error: verifyError } = await supabase.auth.verifyOtp({
    type: "recovery",
    token: oob,
    email,
  });
  if (verifyError) {
    return {
      error:
        "Invalid or expired reset link. Please request a new one.",
    };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return {
      error: "We couldn't reset your password. Please try again.",
    };
  }

  return { message: "Your password has been reset. You can now sign in." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  (await cookies()).delete(rememberSessionCookie);
  redirect("/login");
}
