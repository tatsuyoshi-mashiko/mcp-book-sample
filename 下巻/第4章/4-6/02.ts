// 出典: Articles/下巻/第４章/4-6.md:60

import { ErrorCode, McpError } from "@modelcontextprotocol/sdk/types.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema } from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  { name: "error-example-server", version: "1.0.0" },
  { capabilities: { tools: {} } },
);

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  // ツールが見つからない場合
  if (name !== "known_tool") {
    throw new McpError(ErrorCode.MethodNotFound, `不明なツール: ${name}`);
  }

  // 必須パラメータのチェック
  if (!args?.required_param) {
    throw new McpError(
      ErrorCode.InvalidParams,
      "required_param は必須パラメータです",
    );
  }

  // パラメータの型チェック
  if (typeof args.count !== "number") {
    throw new McpError(
      ErrorCode.InvalidParams,
      "count は数値で指定してください",
    );
  }

  // 正常処理
  return {
    content: [{ type: "text", text: "処理完了" }],
  };
});

await server.connect(new StdioServerTransport());
