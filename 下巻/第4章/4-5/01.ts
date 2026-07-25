// 出典: Articles/下巻/第４章/4-5.md:47

import {
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

const server = new Server(
  { name: "prompt-list-server", version: "1.0.0" },
  { capabilities: { prompts: {} } },
);

server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return {
    prompts: [
      {
        name: "code_review",
        description:
          "コードの品質レビューを実施します。問題点、改善提案、ベストプラクティスへの準拠を確認します。",
        arguments: [
          {
            name: "code",
            description: "レビュー対象のコード",
            required: true,
          },
          {
            name: "language",
            description: "プログラミング言語（例：typescript, python）",
            required: false,
          },
          {
            name: "focus",
            description: "レビューの焦点（security, performance, readability）",
            required: false,
          },
        ],
      },
      {
        name: "bug_analysis",
        description: "バグの原因分析と修正案の提示を行います。",
        arguments: [
          {
            name: "error_message",
            description: "エラーメッセージまたはスタックトレース",
            required: true,
          },
          {
            name: "context",
            description: "発生状況の説明",
            required: false,
          },
        ],
      },
    ],
  };
});

await server.connect(new StdioServerTransport());
