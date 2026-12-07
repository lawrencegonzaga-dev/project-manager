import "server-only";
import { OllamaProvider } from "@/lib/ai/ollama";
import { OpenAiCompatibleProvider } from "@/lib/ai/openai-compatible";
import type { AiProvider, AiProviderInfo } from "@/lib/ai/types";

export function getAiProvider(): AiProvider | null {
  const provider = process.env.AI_PROVIDER?.trim().toLowerCase();
  if (provider === "ollama") return new OllamaProvider();
  if (
    provider === "openai-compatible" &&
    process.env.AI_BASE_URL &&
    process.env.AI_API_KEY &&
    process.env.AI_MODEL
  )
    return new OpenAiCompatibleProvider();
  return null;
}

export function getAiProviderInfo(): AiProviderInfo {
  const provider = getAiProvider();
  return provider
    ? { configured: true, label: provider.label, local: provider.local }
    : { configured: false, label: "Flowboard insights", local: true };
}
