// 出典: Articles/下巻/第４章/4-6.md:134

import { ErrorCode, McpError } from "@modelcontextprotocol/sdk/types.js";

function validateEmail(email: unknown): string {
  if (typeof email !== "string") {
    throw new McpError(
      ErrorCode.InvalidParams,
      "メールアドレスは文字列で指定してください",
    );
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new McpError(
      ErrorCode.InvalidParams,
      "有効なメールアドレスを指定してください",
    );
  }
  return email;
}
function validatePriority(value: unknown): "low" | "normal" | "high" {
  if (value === undefined) return "normal";
  if (value === "low" || value === "normal" || value === "high") return value;
  throw new McpError(
    ErrorCode.InvalidParams,
    "priority は low, normal, high のいずれかです",
  );
}

async function sendNotification(
  email: string,
  priority: string,
): Promise<void> {
  console.error(`通知送信: ${email} (${priority})`);
}

export async function handleSendNotification(args: Record<string, unknown>) {
  const email = validateEmail(args.email);
  await sendNotification(email, validatePriority(args.priority));
  return { content: [{ type: "text", text: "通知を送信しました" }] };
}
