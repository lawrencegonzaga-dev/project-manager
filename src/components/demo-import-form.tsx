"use client";

import { useActionState } from "react";
import { importDemoProject } from "@/app/actions/demo";

export function DemoImportForm() {
  const [state, action, pending] = useActionState(importDemoProject, {
    error: "",
  });

  return (
    <form action={action}>
      <button
        type="submit"
        disabled={pending}
        className="inline-flex min-h-10 items-center rounded-xl bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm shadow-indigo-200 hover:bg-indigo-700 disabled:opacity-60"
      >
        {pending ? "Importing…" : "Import sample project"}
      </button>
      {state.error && (
        <p role="alert" className="mt-2 text-sm text-rose-700">
          {state.error}
        </p>
      )}
    </form>
  );
}
