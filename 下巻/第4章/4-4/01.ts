// 出典: Articles/下巻/第４章/4-4.md:29

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  { name: "mail-tool-definition-server", version: "1.0.0" },
  { capabilities: { tools: {} } },
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "send_email",
        description:
          "指定された宛先にメールを送信します。件名と本文を指定できます。CCやBCCも設定可能です。",
        inputSchema: {
          type: "object",
          properties: {
            to: {
              type: "string",
              description: "送信先メールアドレス",
            },
            subject: {
              type: "string",
              description: "メールの件名",
            },
            body: {
              type: "string",
              description: "メールの本文",
            },
            cc: {
              type: "array",
              items: { type: "string" },
              description: "CCに追加するメールアドレスのリスト（任意）",
            },
            bcc: {
              type: "array",
              items: { type: "string" },
              description: "BCCに追加するメールアドレスのリスト（任意）",
            },
            priority: {
              type: "string",
              enum: ["low", "normal", "high"],
              default: "normal",
              description: "メールの優先度",
            },
          },
          required: ["to", "subject", "body"],
        },
      },
    ],
  };
});

await server.connect(new StdioServerTransport());
