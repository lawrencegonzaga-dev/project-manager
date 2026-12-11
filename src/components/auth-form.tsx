"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, EyeOff } from "lucide-react";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  getRememberedEmail,
  signIn,
  signUp,
  type AuthFormState,
} from "@/app/actions/auth";

const initialState: AuthFormState = {};

function Field({
  label,
  name,
  type = "text",
  error,
  autoComplete,
  autoFocus = false,
  maxLength,
}: {
  label: string;
  name: string;
  type?: string;
  error?: string[];
  autoComplete?: string;
  autoFocus?: boolean;
  maxLength?: number;
}) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div>
      <label
        className="mb-1.5 block text-sm font-medium text-slate-700"
        htmlFor={name}
      >
        {label}
      </label>
      <div className="relative">
        <input
          id={name}
          name={name}
          type={isPassword && visible ? "text" : type}
          autoComplete={autoComplete ?? (name === "email" ? "email" : "name")}
          autoFocus={autoFocus}
          minLength={isPassword ? 8 : undefined}
          maxLength={maxLength}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          className={`h-10 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100 aria-[invalid=true]:border-rose-300 ${isPassword ? "pr-10" : ""}`}
          required
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((current) => !current)}
            className="absolute inset-y-0 right-0 grid w-10 place-items-center rounded-r-xl text-slate-500 hover:text-slate-700"
            aria-label={visible ? "Hide password" : "Show password"}
          >
            {visible ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        )}
      </div>
      {error?.[0] && (
        <p id={`${name}-error`} className="mt-1.5 text-xs text-rose-600">
          {error[0]}
        </p>
      )}
    </div>
  );
}

type AuthMode = "login" | "register";

export function AuthForm({
  mode,
  onModeChange,
}: {
  mode: AuthMode;
  onModeChange?: (mode: AuthMode) => void;
}) {
  const isRegister = mode === "register";
  const router = useRouter();
  const [state, action, pending] = useActionState(
    isRegister ? signUp : signIn,
    initialState,
  );
  const formRef = useRef<HTMLFormElement>(null);
  const [slowAction, setSlowAction] = useState<unknown>(null);

  useEffect(() => {
    const form = formRef.current;
    if (isRegister || !form) return;
    let active = true;
    let interacted = false;
    const markInteracted = () => {
      interacted = true;
    };
    form.addEventListener("input", markInteracted);
    void getRememberedEmail()
      .then((email) => {
        if (!active || interacted || !email) return;
        const emailField = form.elements.namedItem("email");
        const rememberField = form.elements.namedItem("remember");
        if (emailField instanceof HTMLInputElement && !emailField.value) {
          emailField.defaultValue = email;
          emailField.value = email;
        }
        if (rememberField instanceof HTMLInputElement) {
          rememberField.defaultChecked = true;
          rememberField.checked = true;
        }
      })
      .catch(() => {
        // Sign-in remains available if the preference cannot be loaded.
      });
    return () => {
      active = false;
      form.removeEventListener("input", markInteracted);
    };
  }, [isRegister]);

  useEffect(() => {
    if (!pending) return;
    const actionAtStart = state;
    const timeout = window.setTimeout(
      () => setSlowAction(actionAtStart),
      10_000,
    );
    return () => window.clearTimeout(timeout);
  }, [pending, state]);

  useEffect(() => {
    const refreshSessionOnReturn = () => {
      if (document.visibilityState === "visible" && !pending) router.refresh();
    };

    document.addEventListener("visibilitychange", refreshSessionOnReturn);
    return () =>
      document.removeEventListener("visibilitychange", refreshSessionOnReturn);
  }, [pending, router]);

  function modeLink(target: AuthMode, className: string, label: ReactNode) {
    return onModeChange ? (
      <button
        type="button"
        className={className}
        onClick={() => onModeChange(target)}
      >
        {label}
      </button>
    ) : (
      <Link
        href={target === "login" ? "/login" : "/register"}
        className={className}
      >
        {label}
      </Link>
    );
  }

  if (isRegister && state.confirmationEmail) {
    return (
      <section
        className="mt-7 rounded-xl border border-emerald-200 bg-emerald-50/70 p-5"
        role="status"
        aria-live="polite"
        aria-labelledby="signup-next-step-title"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 size-5 shrink-0 text-emerald-700"
            aria-hidden="true"
          />
          <div className="min-w-0">
            <h2
              id="signup-next-step-title"
              className="font-semibold text-emerald-950"
            >
              Check your email
            </h2>
            <p className="mt-2 break-words text-sm leading-6 text-slate-700">
              If this address is new, look for a confirmation link sent to{" "}
              <strong>{state.confirmationEmail}</strong>. Open the link to
              confirm your account and sign in.
            </p>
            <p className="mt-2 text-sm leading-6 text-slate-700">
              If you already have an account, sign in instead. Flowboard
              won&apos;t create a second account for the same email.
            </p>
            <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
              {modeLink(
                "login",
                "text-indigo-700 hover:text-indigo-800",
                "Go to sign in",
              )}
              {modeLink(
                "register",
                "text-slate-600 hover:text-slate-800",
                "Use a different email",
              )}
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <form ref={formRef} action={action} className="mt-7 space-y-4" noValidate>
      {isRegister && (
        <Field
          label="Full name"
          name="name"
          autoComplete="name"
          autoFocus
          maxLength={80}
          error={state.fieldErrors?.name}
        />
      )}
      <Field
        label="Email address"
        name="email"
        type="email"
        autoFocus={!isRegister}
        error={state.fieldErrors?.email}
      />
      <Field
        label="Password"
        name="password"
        type="password"
        autoComplete={isRegister ? "new-password" : "current-password"}
        error={state.fieldErrors?.password}
      />
      {!isRegister && (
        <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600">
          <input
            className="size-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            name="remember"
            type="checkbox"
          />
          Keep me signed in and remember my email on this device
        </label>
      )}
      {state.error && (
        <div
          className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700"
          role="alert"
        >
          <p>{state.error}</p>
          {isRegister &&
            modeLink(
              "login",
              "mt-1 inline-flex font-medium underline underline-offset-2",
              "Go to sign in",
            )}
        </div>
      )}
      {isRegister && pending && (
        <p className="text-sm text-slate-600" role="status" aria-live="polite">
          {slowAction === state
            ? "This is taking longer than usual. Keep this tab open and don’t submit again. When it finishes, follow the next step here."
            : "Creating your account. Please wait."}
        </p>
      )}
      <button
        disabled={pending}
        className="inline-flex h-10 w-full items-center justify-center rounded-lg bg-indigo-600 px-4 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {pending
          ? isRegister
            ? "Creating account…"
            : "Signing in…"
          : isRegister
            ? "Create account"
            : "Sign in"}
      </button>
      <p className="text-center text-sm text-slate-500">
        {isRegister ? "Already have an account?" : "New to Flowboard?"}{" "}
        {modeLink(
          isRegister ? "login" : "register",
          "font-medium text-indigo-600 hover:text-indigo-700",
          isRegister ? "Sign in" : "Create an account",
        )}
      </p>
    </form>
  );
}
