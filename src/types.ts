export type Urgency = "routine" | "soon" | "urgent";

export interface Specialist {
  name: string;
  reason: string;
}

export interface AgentResult {
  summary: string;
  possibleConditions: string[];
  specialists: Specialist[];
  questions: string[];
  urgency: Urgency;
  emergencyWarning?: string;
  disclaimer: string;
  responseId?: string | null;
}

export interface ConversationTurn {
  id: string;
  role: "user" | "assistant";
  content: string;
  result?: AgentResult;
  categoryLabels?: string[];
  createdAt: string;
}

export interface HistoryItem {
  id: string;
  title: string;
  messages: ConversationTurn[];
  createdAt: string;
  updatedAt: string;
}

export interface AiClient {
  analyze(input: string, conversation: ConversationTurn[]): Promise<AgentResult>;
}
