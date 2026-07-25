// 出典: Articles/下巻/第７章/7-2.md:165

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

interface Customer360 {
  id: string;
  name: string;
  healthScore: number;
  openOpportunities: number;
}
async function getCustomer360(customerId: string): Promise<Customer360> {
  return {
    id: customerId,
    name: "株式会社サンプル",
    healthScore: 82,
    openOpportunities: 3,
  };
}
function formatCustomer360(data: Customer360): string {
  return JSON.stringify(data, null, 2);
}

const server = new Server(
  { name: "crm-integration-server", version: "1.0.0" },
  { capabilities: { tools: {} } },
);

// ツール定義
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "get_customer_360",
      description: "顧客の360度ビューを取得します",
      inputSchema: {
        type: "object",
        properties: {
          customerId: { type: "string", description: "顧客ID" },
        },
        required: ["customerId"],
      },
    },
    {
      name: "analyze_customer_health",
      description: "顧客の健全性を分析します",
      inputSchema: {
        type: "object",
        properties: {
          customerId: { type: "string" },
        },
        required: ["customerId"],
      },
    },
    {
      name: "search_customers",
      description: "顧客名を検索します",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string" },
        },
        required: ["query"],
      },
    },
  ],
}));

// ツール実行（get_customer_360の例）
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  if (name === "get_customer_360") {
    const customerId = args?.customerId;
    if (typeof customerId !== "string")
      throw new Error("customerId は必須です");
    const data = await getCustomer360(customerId);
    return { content: [{ type: "text", text: formatCustomer360(data) }] };
  }
  if (name === "analyze_customer_health")
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({
            customerId: args?.customerId,
            score: 82,
            risk: "low",
          }),
        },
      ],
    };
  if (name === "search_customers")
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify([
            { id: "customer-1", name: `${String(args?.query)}株式会社` },
          ]),
        },
      ],
    };
  return {
    content: [{ type: "text", text: `未知のツール: ${name}` }],
    isError: true,
  };
});

await server.connect(new StdioServerTransport());
