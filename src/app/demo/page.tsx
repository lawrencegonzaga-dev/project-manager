import { workspaceDateString } from "@/lib/date-only";
import { getDemoTasks } from "@/lib/demo-data";
import type { Metadata } from "next";
import { DemoWorkspace } from "@/components/demo-workspace";
import { ToastProvider } from "@/components/toast-provider";

export const metadata: Metadata = { title: "Interactive demo | Flowboard" };

export default async function DemoPage({ searchParams }: PageProps<"/demo">) {
  const { view } = await searchParams;
  const tasks = getDemoTasks(workspaceDateString());
  return (
    <ToastProvider>
      <DemoWorkspace
        initialView={view === "board" ? "Board" : "Dashboard"}
        sampleTasks={tasks}
      />
    </ToastProvider>
  );
}
