export type AiRecommendation = {
  taskId?: string;
  projectId?: string;
  title: string;
  reason: string;
};
export type AiResponse = {
  answer: string;
  recommendations: AiRecommendation[];
  suggestions: string[];
  mode: "workspace_insights" | "generative";
  provider: string;
  notice?: string;
};
export type AiProvider = {
  label: string;
  local: boolean;
  generate(prompt: string): Promise<string>;
};
export type AiProviderInfo = {
  configured: boolean;
  label: string;
  local: boolean;
};
