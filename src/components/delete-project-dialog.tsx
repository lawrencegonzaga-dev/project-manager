"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { deleteProject } from "@/app/actions/projects";
import { DestructiveSubmitButton } from "@/components/destructive-submit-button";

export function DeleteProjectDialog({
  projectId,
  projectName,
}: {
  projectId: string;
  projectName: string;
}) {
  return (
    <AlertDialog.Root>
      <AlertDialog.Trigger className="h-10 rounded-xl border border-rose-200 px-4 text-sm font-medium text-rose-700 hover:bg-rose-50">
        Delete
      </AlertDialog.Trigger>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="fixed inset-0 z-50 bg-slate-950/40 data-starting-style:opacity-0 data-ending-style:opacity-0" />
        <AlertDialog.Popup className="fixed left-1/2 top-1/2 z-[51] w-full max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 shadow-2xl outline-none data-starting-style:scale-95 data-starting-style:opacity-0 data-ending-style:scale-95 data-ending-style:opacity-0">
          <AlertDialog.Title className="text-lg font-semibold">
            Delete {projectName}?
          </AlertDialog.Title>
          <AlertDialog.Description className="mt-2 text-sm leading-6 text-slate-500">
            This action cannot be undone. All tasks in this project will also be
            deleted.
          </AlertDialog.Description>
          <div className="mt-6 flex justify-end gap-3">
            <AlertDialog.Close className="h-10 rounded-xl px-4 text-sm font-medium text-slate-600 hover:bg-slate-100">
              Cancel
            </AlertDialog.Close>
            <form action={deleteProject.bind(null, projectId)}>
              <DestructiveSubmitButton pendingLabel="Deleting…">
                Delete project
              </DestructiveSubmitButton>
            </form>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
