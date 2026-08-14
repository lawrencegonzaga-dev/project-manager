"use client";

import { useState } from "react";
import { deleteProject } from "@/app/actions/projects";

export function DeleteProjectDialog({ projectId, projectName }: { projectId: string; projectName: string }) {
  const [open, setOpen] = useState(false);
  const action = deleteProject.bind(null, projectId);

  return <>
    <button onClick={() => setOpen(true)} className="h-10 rounded-lg border border-rose-200 px-4 text-sm font-medium text-rose-700 hover:bg-rose-50">Delete</button>
    {open && <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4" role="dialog" aria-modal="true" aria-labelledby="delete-project-title">
      <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
        <h2 id="delete-project-title" className="text-lg font-semibold">Delete {projectName}?</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">Are you sure you want to delete this project? This action cannot be undone.</p>
        <div className="mt-6 flex justify-end gap-3"><button onClick={() => setOpen(false)} className="h-10 rounded-lg px-4 text-sm font-medium text-slate-600 hover:bg-slate-100">Cancel</button><form action={action}><button className="h-10 rounded-lg bg-rose-600 px-4 text-sm font-medium text-white hover:bg-rose-700">Delete project</button></form></div>
      </div>
    </div>}
  </>;
}
