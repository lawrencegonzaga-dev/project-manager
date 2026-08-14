import { AiAssistant } from "@/components/ai-assistant";

export default function AssistantPage() {
  return <div className="mx-auto max-w-4xl space-y-6"><div><p className="text-sm font-medium text-indigo-600">Workspace intelligence</p><p className="mt-2 text-sm text-slate-500">Your data is queried on the server and sent only to your local Ollama instance.</p></div><AiAssistant /></div>;
}
