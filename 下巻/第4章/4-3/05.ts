// 出典: Articles/下巻/第４章/4-3.md:199

import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";

const server = new Server(
  { name: "handler-pattern-server", version: "1.0.0" },
  { capabilities: { tools: {}, resources: {} } },
);

// ツール一覧を返すハンドラー
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      // ツールの定義（次節で詳述）
    ],
  };
});

// ツールを実行するハンドラー
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  // ツールの実行ロジック
  return {
    content: [{ type: "text", text: "実行結果" }],
  };
});
