import type { AiProvider } from "@/lib/ai/types";

export class OpenAiCompatibleProvider implements AiProvider {
  label = "Connected model";
  local = false;

  async generate(prompt: string) {
    const baseUrl = process.env.AI_BASE_URL?.replace(/\/$/, "");
    const apiKey = process.env.AI_API_KEY;
    const model = process.env.AI_MODEL;
    if (!baseUrl || !apiKey || !model)
      throw new Error("The AI provider is not fully configured.");

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30_000);
    try {
      const response = await fetch(`${baseUrl}/chat/completions`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.2,
        }),
        signal: controller.signal,
        cache: "no-store",
      });
      if (!response.ok)
        throw new Error(`The AI provider returned ${response.status}.`);
      const data = (await response.json()) as {
        choices?: { message?: { content?: string } }[];
      };
      const content = data.choices?.[0]?.message?.content;
      if (!content)
        throw new Error("The AI provider returned an empty response.");
      return content.replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
    } finally {
      clearTimeout(timeout);
    }
  }
}
