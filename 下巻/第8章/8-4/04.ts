// 出典: Articles/下巻/第８章/8-4.md:240

interface DecisionExplanation {
  decision: string;
  confidence: number;
  factors: {
    name: string;
    weight: number;
    contribution: "positive" | "negative" | "neutral";
    explanation: string;
  }[];
  alternatives: { option: string; score: number; rejectionReason: string }[];
  constraints: string[];
}
