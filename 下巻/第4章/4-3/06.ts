// 出典: Articles/下巻/第４章/4-3.md:255

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
  ErrorCode,
  McpError,
} from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  { name: "utility-server", version: "1.0.0" },
  { capabilities: { tools: {} } },
);

// ツール一覧を返すハンドラー
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "get_current_time",
      description: "現在の日時を取得します。タイムゾーンを指定できます。",
      inputSchema: {
        type: "object",
        properties: {
          timezone: {
            type: "string",
            description: "タイムゾーン",
            default: "Asia/Tokyo",
          },
        },
      },
    },
    {
      name: "calculate",
      description: "二つの数値を四則演算します。",
      inputSchema: {
        type: "object",
        properties: {
          operation: {
            type: "string",
            enum: ["add", "subtract", "multiply", "divide"],
          },
          a: { type: "number" },
          b: { type: "number" },
        },
        required: ["operation", "a", "b"],
      },
    },
  ],
}));

// ツール実行ハンドラー
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "get_current_time": {
      const timezone = (args?.timezone as string) || "Asia/Tokyo";
      const formatter = new Intl.DateTimeFormat("ja-JP", {
        timeZone: timezone,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });
      return {
        content: [
          {
            type: "text",
            text: `現在時刻（${timezone}）: ${formatter.format(new Date())}`,
          },
        ],
      };
    }
    case "calculate": {
      const operation = args?.operation;
      const a = args?.a;
      const b = args?.b;
      if (
        typeof operation !== "string" ||
        typeof a !== "number" ||
        typeof b !== "number"
      ) {
        throw new McpError(
          ErrorCode.InvalidParams,
          "operation, a, b は必須です",
        );
      }
      const operations: Record<string, () => number> = {
        add: () => a + b,
        subtract: () => a - b,
        multiply: () => a * b,
        divide: () => {
          if (b === 0)
            throw new McpError(ErrorCode.InvalidParams, "0で除算できません");
          return a / b;
        },
      };
      const calculate = operations[operation];
      if (!calculate)
        throw new McpError(ErrorCode.InvalidParams, `不明な演算: ${operation}`);
      return { content: [{ type: "text", text: `計算結果: ${calculate()}` }] };
    }
    default:
      throw new McpError(ErrorCode.MethodNotFound, `不明なツール: ${name}`);
  }
});

// サーバーを起動
const transport = new StdioServerTransport();
await server.connect(transport);
console.error("Utility MCP Server started");
