// 出典: Articles/下巻/第４章/4-4.md:417

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  SubscribeRequestSchema,
  UnsubscribeRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  { name: "subscription-server", version: "1.0.0" },
  { capabilities: { resources: { subscribe: true } } },
);

const subscriptions = new Set<string>();

// 購読リクエストのハンドラー
server.setRequestHandler(SubscribeRequestSchema, async (request) => {
  subscriptions.add(request.params.uri);
  return {};
});

server.setRequestHandler(UnsubscribeRequestSchema, async (request) => {
  subscriptions.delete(request.params.uri);
  return {};
});

// リソース変更時の通知送信
async function notifyResourceChanged(uri: string): Promise<void> {
  if (subscriptions.has(uri)) {
    await server.notification({
      method: "notifications/resources/updated",
      params: { uri },
    });
  }
}

await server.connect(new StdioServerTransport());

// デモ用途でエクスポートし、アプリケーション側から更新時に呼び出す
export { notifyResourceChanged };
