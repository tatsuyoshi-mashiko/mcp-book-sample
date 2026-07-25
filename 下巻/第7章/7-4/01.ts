// 出典: Articles/下巻/第７章/7-4.md:103

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

interface FAQ {
  question: string;
  answer: string;
  category: string;
}
const faqs: FAQ[] = [
  {
    question: "返品方法",
    answer: "購入後30日以内に返品フォームから申請してください。",
    category: "returns",
  },
];
async function searchFAQ(query: unknown, category: unknown): Promise<FAQ[]> {
  return faqs.filter(
    (faq) =>
      (!category || faq.category === category) &&
      JSON.stringify(faq).includes(String(query)),
  );
}
function formatFAQResults(results: FAQ[]): string {
  return results.length
    ? JSON.stringify(results, null, 2)
    : "該当するFAQはありません";
}
async function escalateToHuman(
  args: Record<string, unknown> | undefined,
): Promise<{ team: string; ticketId: string }> {
  return {
    team: args?.reason === "complaint" ? "customer-success" : "support-l2",
    ticketId: String(args?.ticketId),
  };
}

const server = new Server(
  { name: "customer-support-server", version: "1.0.0" },
  { capabilities: { tools: {}, resources: {} } },
);

// ツール定義
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "search_faq",
      description: "FAQを検索して関連する回答を取得します",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string" },
          category: { type: "string" },
          limit: { type: "number", default: 5 },
        },
        required: ["query"],
      },
    },
    {
      name: "escalate_to_human",
      description: "人間のオペレーターにエスカレーションします",
      inputSchema: {
        type: "object",
        properties: {
          ticketId: { type: "string" },
          reason: {
            type: "string",
            enum: ["complex_issue", "customer_request", "complaint"],
          },
          summary: { type: "string" },
        },
        required: ["ticketId", "reason", "summary"],
      },
    },
    {
      name: "get_customer_info",
      description: "顧客プロファイルを取得します",
      inputSchema: {
        type: "object",
        properties: { customerId: { type: "string" } },
        required: ["customerId"],
      },
    },
    {
      name: "check_order_status",
      description: "注文状況を確認します",
      inputSchema: {
        type: "object",
        properties: { orderId: { type: "string" } },
        required: ["orderId"],
      },
    },
    {
      name: "create_ticket",
      description: "サポートチケットを作成します",
      inputSchema: {
        type: "object",
        properties: { summary: { type: "string" } },
        required: ["summary"],
      },
    },
  ],
}));

// ツール実行
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  switch (name) {
    case "search_faq":
      return {
        content: [
          {
            type: "text",
            text: formatFAQResults(
              await searchFAQ(args?.query, args?.category),
            ),
          },
        ],
      };
    case "escalate_to_human":
      return {
        content: [
          {
            type: "text",
            text: `エスカレーション完了: ${(await escalateToHuman(args)).team}`,
          },
        ],
      };
    case "get_customer_info":
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ id: args?.customerId, segment: "standard" }),
          },
        ],
      };
    case "check_order_status":
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({ id: args?.orderId, status: "shipping" }),
          },
        ],
      };
    case "create_ticket":
      return {
        content: [{ type: "text", text: `チケット作成: ticket-${Date.now()}` }],
      };
    default:
      return {
        content: [{ type: "text", text: `未知のツール: ${name}` }],
        isError: true,
      };
  }
});

await server.connect(new StdioServerTransport());
