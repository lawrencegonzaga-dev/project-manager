import { OllamaProvider } from "@/lib/ai/ollama";
import type { AiProvider } from "@/lib/ai/types";
export function getAiProvider(): AiProvider { return new OllamaProvider(); }
