// 出典: Articles/下巻/第４章/4-4.md:293

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { ListResourceTemplatesRequestSchema } from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  { name: "resource-template-server", version: "1.0.0" },
  { capabilities: { resources: {} } },
);

server.setRequestHandler(ListResourceTemplatesRequestSchema, async () => {
  return {
    resourceTemplates: [
      {
        uriTemplate: "database://users/{userId}",
        name: "ユーザー詳細",
        description:
          "指定されたIDのユーザー情報を取得します。{userId}にはユーザーIDを指定してください。",
        mimeType: "application/json",
      },
      {
        uriTemplate: "database://orders/{orderId}",
        name: "注文詳細",
        description:
          "指定されたIDの注文情報を取得します。{orderId}には注文IDを指定してください。",
        mimeType: "application/json",
      },
      {
        uriTemplate: "logs://date/{date}",
        name: "日付別ログ",
        description:
          "指定された日付のログを取得します。{date}はYYYY-MM-DD形式で指定してください。",
        mimeType: "text/plain",
      },
    ],
  };
});

await server.connect(new StdioServerTransport());
