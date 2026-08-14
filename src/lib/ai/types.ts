export type AiRecommendation = { taskId?: string; projectId?: string; title: string; reason: string };
export type AiResponse = { answer: string; recommendations: AiRecommendation[]; suggestions: string[] };
export type AiProvider = { generate(prompt: string): Promise<string> };
