import type { Metadata } from "next";
import { ResetPasswordForm } from "@/components/reset-password-form";

export const metadata: Metadata = { title: "Reset password | Flowboard" };

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ oob?: string; email?: string }>;
}) {
  const { oob, email } = await searchParams;

  return <ResetPasswordForm oob={oob ?? ""} email={email ?? ""} />;
}
