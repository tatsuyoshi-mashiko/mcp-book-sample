// 出典: Articles/下巻/第４章/4-4.md:230

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { ListResourcesRequestSchema } from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  { name: "static-resources-server", version: "1.0.0" },
  { capabilities: { resources: {} } },
);

server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: [
      {
        uri: "config://app/settings",
        name: "アプリケーション設定",
        description: "アプリケーションの現在の設定値を取得します",
        mimeType: "application/json",
      },
      {
        uri: "config://app/users",
        name: "ユーザー一覧",
        description: "登録されているユーザーの一覧を取得します",
        mimeType: "application/json",
      },
      {
        uri: "logs://app/recent",
        name: "最近のログ",
        description: "直近24時間のアプリケーションログを取得します",
        mimeType: "text/plain",
      },
    ],
  };
});

await server.connect(new StdioServerTransport());
