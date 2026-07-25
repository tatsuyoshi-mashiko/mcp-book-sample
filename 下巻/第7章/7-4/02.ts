// 出典: Articles/下巻/第７章/7-4.md:145

interface Conversation {
  id: string;
  messages: string[];
  customerId: string;
}
interface Intent {
  type:
    | "order_status"
    | "return_request"
    | "product_question"
    | "complaint"
    | "unknown";
}
interface SupportContext {
  conversation: Conversation;
  intent: Intent;
  customer: { id: string };
}
interface Response {
  message: string;
  requiresHuman?: boolean;
}

async function classifyIntent(message: string): Promise<Intent> {
  if (message.includes("注文")) return { type: "order_status" };
  if (message.includes("返品")) return { type: "return_request" };
  if (message.includes("苦情")) return { type: "complaint" };
  if (message.includes("商品")) return { type: "product_question" };
  return { type: "unknown" };
}
async function gatherContext(
  conversation: Conversation,
  intent: Intent,
): Promise<SupportContext> {
  return { conversation, intent, customer: { id: conversation.customerId } };
}
function handleOrderStatusInquiry(_context: SupportContext): Response {
  return { message: "注文は配送中です" };
}
function handleReturnRequest(_context: SupportContext): Response {
  return { message: "返品手続きを開始します" };
}
function handleProductQuestion(
  _context: SupportContext,
  message: string,
): Response {
  return { message: `商品について確認します: ${message}` };
}
function handleComplaint(_context: SupportContext, message: string): Response {
  return { message: `担当者へ引き継ぎます: ${message}`, requiresHuman: true };
}
function requestClarification(message: string): Response {
  return { message: `ご質問を詳しくお聞かせください: ${message}` };
}

// 対話フローの設計パターン
async function handleCustomerInquiry(
  conversation: Conversation,
  message: string,
): Promise<Response> {
  const intent = await classifyIntent(message); // 1. 意図の分類
  const context = await gatherContext(conversation, intent); // 2. コンテキスト収集

  switch (
    intent.type // 3. 意図に応じた処理
  ) {
    case "order_status":
      return handleOrderStatusInquiry(context);
    case "return_request":
      return handleReturnRequest(context);
    case "product_question":
      return handleProductQuestion(context, message);
    case "complaint":
      return handleComplaint(context, message);
    default:
      return requestClarification(message);
  }
}

export { handleCustomerInquiry };
