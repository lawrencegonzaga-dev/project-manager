import type { Metadata } from "next";
import { DemoWorkspace } from "@/components/demo-workspace";
import { ToastProvider } from "@/components/toast-provider";

export const metadata: Metadata = { title: "Interactive demo | Flowboard" };

export default async function DemoPage({ searchParams }: PageProps<"/demo">) {
  const { view } = await searchParams;
  return (
    <ToastProvider>
      <DemoWorkspace initialView={view === "board" ? "Board" : "Dashboard"} />
    </ToastProvider>
  );
}
