// 出典: Articles/下巻/第８章/8-3.md:194

interface ToolCall {
  name: string;
  arguments: Record<string, unknown>;
}

interface ValidationResult {
  isAllowed: boolean;
  reason?: string;
  riskLevel: "low" | "medium" | "high" | "critical";
}

// ツール呼び出しの検証
function validateToolCall(
  toolCall: ToolCall,
  context: { recentCalls: ToolCall[]; userRole: string },
): ValidationResult {
  // 1. ロールに基づくツール許可チェック
  const roleToolMap: Record<string, string[]> = {
    viewer: ["read_document", "search"],
    editor: ["read_document", "search", "update_document"],
    admin: [
      "read_document",
      "search",
      "update_document",
      "delete_document",
      "manage_users",
    ],
  };
  const allowedTools = roleToolMap[context.userRole] || [];
  if (!allowedTools.includes(toolCall.name)) {
    return {
      isAllowed: false,
      reason: `ツール ${toolCall.name} は許可されていません`,
      riskLevel: "high",
    };
  }

  const serializedArguments = JSON.stringify(toolCall.arguments);
  if (
    serializedArguments.length > 10_000 ||
    /\.\.\/|\bDROP\s+TABLE\b/i.test(serializedArguments)
  ) {
    return {
      isAllowed: false,
      reason: "危険または過大なパラメータを検出しました",
      riskLevel: "critical",
    };
  }

  const recentSameCalls = context.recentCalls.filter(
    (call) => call.name === toolCall.name,
  ).length;
  if (
    (toolCall.name === "delete_document" || toolCall.name === "manage_users") &&
    recentSameCalls >= 3
  ) {
    return {
      isAllowed: false,
      reason: "高リスクツールの連続呼び出しを検出しました",
      riskLevel: "critical",
    };
  }

  return { isAllowed: true, riskLevel: "low" };
}

export { validateToolCall };
