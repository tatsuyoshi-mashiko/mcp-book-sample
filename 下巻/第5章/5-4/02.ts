// 出典: Articles/下巻/第５章/5-4.md:113

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  { name: "review-server", version: "1.0.0" },
  { capabilities: { tools: {} } },
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "review_code",
      description: "コードをレビューし、問題点を指摘します",
      inputSchema: {
        type: "object",
        properties: {
          filePath: {
            type: "string",
            description: "レビュー対象のファイルパス",
          },
          focus: {
            type: "array",
            items: {
              type: "string",
              enum: ["security", "performance", "style", "design", "all"],
            },
            default: ["all"],
          },
        },
        required: ["filePath"],
      },
    },
    {
      name: "review_pull_request",
      description: "プルリクエストの変更をレビューします",
      inputSchema: {
        type: "object",
        properties: { prNumber: { type: "number", description: "PR番号" } },
        required: ["prNumber"],
      },
    },
    {
      name: "suggest_improvements",
      description: "コードの改善案を提案します",
      inputSchema: {
        type: "object",
        properties: {
          filePath: { type: "string" },
          improvementType: {
            type: "string",
            enum: [
              "readability",
              "performance",
              "testability",
              "maintainability",
            ],
          },
        },
        required: ["filePath"],
      },
    },
  ],
}));

await server.connect(new StdioServerTransport());
