import type { AiProvider } from "@/lib/ai/types";

export class OllamaProvider implements AiProvider {
  label = "Ollama";
  local = true;

  async generate(prompt: string) {
    const baseUrl = (
      process.env.OLLAMA_BASE_URL ?? "http://127.0.0.1:11434"
    ).replace(/\/$/, "");
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 60_000);
    try {
      const response = await fetch(`${baseUrl}/api/generate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: process.env.OLLAMA_MODEL ?? "llama3.2:3b",
          prompt,
          format: "json",
          stream: false,
          options: { temperature: 0.2 },
        }),
        signal: controller.signal,
        cache: "no-store",
      });
      if (!response.ok) throw new Error(`Ollama returned ${response.status}`);
      const data = (await response.json()) as { response?: string };
      if (!data.response) throw new Error("Ollama returned an empty response.");
      return data.response;
    } finally {
      clearTimeout(timeout);
    }
  }
}
