"use client";

import { Dialog } from "@base-ui/react/dialog";
import { X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AuthForm } from "@/components/auth-form";
import { ForgotPasswordForm } from "@/components/forgot-password-form";

type AuthMode = "login" | "register";
type AuthView = AuthMode | "forgot-password";

const content = {
  login: {
    title: "Welcome back",
    description: "Sign in to continue to your workspace.",
  },
  register: {
    title: "Create your workspace",
    description:
      "Start organizing your projects and tasks in one personal workspace.",
  },
  "forgot-password": {
    title: "Forgot password",
    description: "Enter the email address for your Flowboard account.",
  },
};

export function LandingAuthTrigger({
  mode,
  className,
  children,
}: {
  mode: AuthMode;
  className: string;
  children: ReactNode;
}) {
  return (
    <Dialog.Trigger payload={mode} className={className}>
      {children}
    </Dialog.Trigger>
  );
}

export function LandingAuth({ children }: { children: ReactNode }) {
  const router = useRouter();

  return (
    <Dialog.Root<AuthMode>
      onOpenChange={(open) => {
        // Another tab may have signed in since this landing page loaded.
        if (open) router.refresh();
      }}
    >
      {({ payload }) => (
        <>
          {children}
          <Dialog.Portal>
            <Dialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/45" />
            <LandingAuthPanel key={payload} initialView={payload ?? "login"} />
          </Dialog.Portal>
        </>
      )}
    </Dialog.Root>
  );
}

function LandingAuthPanel({ initialView }: { initialView: AuthView }) {
  const [view, setView] = useState(initialView);
  const [formVersion, setFormVersion] = useState(0);
  const { title, description } = content[view];

  function switchMode(mode: AuthMode) {
    setView(mode);
    setFormVersion((version) => version + 1);
  }

  return (
    <Dialog.Popup className="fixed left-1/2 top-1/2 z-[51] max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto overscroll-contain rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl outline-none sm:p-8">
      <Dialog.Close
        aria-label="Close authentication"
        className="absolute right-3 top-3 grid size-9 place-items-center rounded-lg text-slate-600 hover:bg-slate-100"
      >
        <X size={18} aria-hidden="true" />
      </Dialog.Close>
      <p className="text-sm font-medium text-indigo-600">Flowboard</p>
      <Dialog.Title className="mt-2 pr-7 text-2xl font-semibold">
        {title}
      </Dialog.Title>
      <Dialog.Description className="mt-2 text-sm text-slate-600">
        {description}
      </Dialog.Description>
      {view === "forgot-password" ? (
        <ForgotPasswordForm />
      ) : (
        <AuthForm key={formVersion} mode={view} onModeChange={switchMode} />
      )}
      {view !== "register" && (
        <p className="mt-5 text-center text-sm">
          <button
            type="button"
            className="font-medium text-indigo-700 hover:underline"
            onClick={() =>
              view === "login"
                ? setView("forgot-password")
                : switchMode("login")
            }
          >
            {view === "login" ? "Forgot your password?" : "Back to sign in"}
          </button>
        </p>
      )}
    </Dialog.Popup>
  );
}
