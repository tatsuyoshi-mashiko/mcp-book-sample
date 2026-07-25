// 出典: Articles/下巻/第４章/4-5.md:520

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ListPromptsRequestSchema,
  GetPromptRequestSchema,
  ErrorCode,
  McpError,
} from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  { name: "prompt-server", version: "1.0.0" },
  { capabilities: { prompts: {} } },
);

// プロンプト一覧
server.setRequestHandler(ListPromptsRequestSchema, async () => ({
  prompts: [
    {
      name: "code_review",
      description: "コードの品質レビューを実施します",
      arguments: [
        { name: "code", description: "レビュー対象コード", required: true },
        {
          name: "language",
          description: "プログラミング言語",
          required: false,
        },
      ],
    },
    {
      name: "explain_code",
      description: "コードの動作を説明します",
      arguments: [
        { name: "code", description: "説明対象コード", required: true },
      ],
    },
    {
      name: "write_tests",
      description: "コードに対するテストケースを提案します",
      arguments: [
        { name: "code", description: "テスト対象コード", required: true },
      ],
    },
  ],
}));

// プロンプト取得
server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  switch (name) {
    case "code_review":
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `以下のコードをレビューしてください：\n\n\`\`\`${args?.language || ""}\n${args?.code}\n\`\`\`\n\n品質、セキュリティ、パフォーマンスの観点で評価してください。`,
            },
          },
        ],
      };
    case "explain_code":
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `次のコードを段階的に説明してください。\n\n${args?.code}`,
            },
          },
        ],
      };
    case "write_tests":
      return {
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `次のコードの正常系・異常系テストを作成してください。\n\n${args?.code}`,
            },
          },
        ],
      };
    default:
      throw new McpError(ErrorCode.InvalidRequest, `不明なプロンプト: ${name}`);
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
