// 出典: Articles/下巻/第７章/7-2.md:83

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  { name: "erp-integration-server", version: "1.0.0" },
  { capabilities: { tools: {}, resources: {} } },
);

interface Order {
  id: string;
  customerId: string;
  status: string;
}
async function searchOrders(
  args: Record<string, unknown> | undefined,
): Promise<Order[]> {
  return [
    {
      id: "order-1",
      customerId: String(args?.customerId ?? "customer-1"),
      status: String(args?.status ?? "pending"),
    },
  ];
}
function formatOrderSearchResult(orders: Order[]): string {
  return JSON.stringify(orders, null, 2);
}
async function createPurchaseOrderDraft(
  _args: Record<string, unknown> | undefined,
): Promise<{ orderId: string }> {
  return { orderId: `po-${Date.now()}` };
}

// リソース一覧（ERPのマスターデータ）
server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: [
    {
      uri: "erp://master/customers",
      name: "顧客マスター",
      mimeType: "application/json",
    },
    {
      uri: "erp://master/products",
      name: "商品マスター",
      mimeType: "application/json",
    },
    {
      uri: "erp://master/accounts",
      name: "勘定科目マスター",
      mimeType: "application/json",
    },
  ],
}));

// ツール定義
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "search_orders",
      description: "受注情報を検索します",
      inputSchema: {
        type: "object",
        properties: {
          customerId: { type: "string", description: "顧客ID" },
          status: {
            type: "string",
            enum: ["pending", "confirmed", "shipped", "completed"],
          },
        },
      },
    },
    {
      name: "get_inventory_status",
      description: "商品の在庫状況を取得します",
      inputSchema: {
        type: "object",
        properties: {
          productId: { type: "string" },
        },
        required: ["productId"],
      },
    },
    {
      name: "create_purchase_order",
      description: "発注ドラフトを作成します",
      inputSchema: {
        type: "object",
        properties: {
          supplierId: { type: "string" },
          items: { type: "array", items: { type: "object" } },
        },
        required: ["supplierId", "items"],
      },
    },
  ],
}));

// ツール実行
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  switch (name) {
    case "search_orders":
      return {
        content: [
          {
            type: "text",
            text: formatOrderSearchResult(await searchOrders(args)),
          },
        ],
      };
    case "create_purchase_order":
      return {
        content: [
          {
            type: "text",
            text: `発注ドラフト作成: ${(await createPurchaseOrderDraft(args)).orderId}`,
          },
        ],
      };
    case "get_inventory_status":
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify({
              productId: args?.productId,
              available: 128,
            }),
          },
        ],
      };
    default:
      return {
        content: [{ type: "text", text: `未知のツール: ${name}` }],
        isError: true,
      };
  }
});

await server.connect(new StdioServerTransport());
