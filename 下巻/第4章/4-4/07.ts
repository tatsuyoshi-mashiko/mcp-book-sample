// 出典: Articles/下巻/第４章/4-4.md:326

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ErrorCode,
  McpError,
  ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

interface User {
  id: string;
  name: string;
}
interface Order {
  id: string;
  total: number;
}

async function fetchUserById(id: string): Promise<User | undefined> {
  return id === "user1" ? { id, name: "山田太郎" } : undefined;
}
async function fetchOrderById(id: string): Promise<Order | undefined> {
  return id === "order1" ? { id, total: 12_000 } : undefined;
}

const server = new Server(
  { name: "dynamic-resource-server", version: "1.0.0" },
  { capabilities: { resources: {} } },
);

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;

  // URIのパターンマッチング
  const userMatch = uri.match(/^database:\/\/users\/(\w+)$/);
  if (userMatch?.[1]) {
    const userId = userMatch[1];
    const user = await fetchUserById(userId);
    if (!user) {
      throw new McpError(
        ErrorCode.InvalidRequest,
        `ユーザーが見つかりません: ${userId}`,
      );
    }
    return {
      contents: [
        {
          uri,
          mimeType: "application/json",
          text: JSON.stringify(user, null, 2),
        },
      ],
    };
  }

  const orderMatch = uri.match(/^database:\/\/orders\/(\w+)$/);
  if (orderMatch?.[1]) {
    const order = await fetchOrderById(orderMatch[1]);
    if (!order)
      throw new McpError(
        ErrorCode.InvalidRequest,
        `注文が見つかりません: ${orderMatch[1]}`,
      );
    return {
      contents: [
        {
          uri,
          mimeType: "application/json",
          text: JSON.stringify(order, null, 2),
        },
      ],
    };
  }

  throw new McpError(ErrorCode.InvalidRequest, `不明なリソースURI: ${uri}`);
});

await server.connect(new StdioServerTransport());
