import type { AgentResult, AiClient, ConversationTurn } from "../types";

export function createAiClient(): AiClient {
  return {
    async analyze(input: string, conversation: ConversationTurn[]) {
      const response = await fetch("/api/medical", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ input, conversation })
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data?.error || `API request failed: ${response.status}`);
      }

      return data as AgentResult;
    }
  };
}
