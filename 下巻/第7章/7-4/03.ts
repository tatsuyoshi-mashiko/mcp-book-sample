// 出典: Articles/下巻/第７章/7-4.md:194

interface Conversation {
  customerRequestedHuman: boolean;
  lastMessage: string;
}
interface CustomerInfo {
  segment: "standard" | "vip";
  previousEscalations?: number;
}
interface Issue {
  keywords: string[];
  category?: string;
}
interface EscalationFactor {
  reason: string;
  weight: number;
}
interface EscalationDecision {
  shouldEscalate: boolean;
  factors: EscalationFactor[];
  suggestedTeam: string;
  priority: "normal" | "high" | "urgent";
}

async function analyzeSentiment(
  message: string,
): Promise<{ frustration: number }> {
  return { frustration: /困る|怒|最悪/.test(message) ? 0.9 : 0.2 };
}
function determineBestTeam(factors: EscalationFactor[], issue: Issue): string {
  if (issue.category === "legal") return "legal";
  return factors.some((factor) => factor.reason === "churn_risk")
    ? "customer-success"
    : "support-l2";
}
function determinePriority(
  factors: EscalationFactor[],
  customer: CustomerInfo,
): EscalationDecision["priority"] {
  const score =
    factors.reduce((sum, factor) => sum + factor.weight, 0) +
    (customer.segment === "vip" ? 0.2 : 0);
  return score >= 1.5 ? "urgent" : score >= 0.7 ? "high" : "normal";
}

// エスカレーション判定ロジック（概要）
async function evaluateEscalation(
  conversation: Conversation,
  customerInfo: CustomerInfo,
  currentIssue: Issue,
): Promise<EscalationDecision> {
  const factors: EscalationFactor[] = [];

  // 各条件を重み付きで評価
  if (conversation.customerRequestedHuman)
    factors.push({ reason: "customer_request", weight: 1.0 });
  if ((await analyzeSentiment(conversation.lastMessage)).frustration > 0.7)
    factors.push({ reason: "high_frustration", weight: 0.8 });
  if (customerInfo.segment === "vip")
    factors.push({ reason: "high_value_customer", weight: 0.6 });
  if (currentIssue.keywords.includes("解約"))
    factors.push({ reason: "churn_risk", weight: 0.9 });
  if (currentIssue.category === "technical-complex")
    factors.push({ reason: "complex_issue", weight: 0.7 });
  if (currentIssue.category === "legal")
    factors.push({ reason: "legal_risk", weight: 1.0 });

  const totalWeight = factors.reduce((sum, f) => sum + f.weight, 0);
  return {
    shouldEscalate: totalWeight >= 0.7,
    factors,
    suggestedTeam: determineBestTeam(factors, currentIssue),
    priority: determinePriority(factors, customerInfo),
  };
}

export { evaluateEscalation };
