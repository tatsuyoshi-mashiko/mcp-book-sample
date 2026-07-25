// 出典: Articles/下巻/第４章/4-6.md:397

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ErrorCode,
  McpError,
} from "@modelcontextprotocol/sdk/types.js";
import { randomUUID } from "crypto";

type LogLevel = "debug" | "info" | "warn" | "error";
const LEVELS: Record<LogLevel, number> = {
  debug: 0,
  info: 1,
  warn: 2,
  error: 3,
};
const LOG_LEVEL = (process.env.LOG_LEVEL as LogLevel) || "info";
function log(
  level: LogLevel,
  message: string,
  meta?: Record<string, unknown>,
): void {
  if (LEVELS[level] < LEVELS[LOG_LEVEL]) return;
  console.error(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      message,
      ...meta,
    }),
  );
}

const server = new Server(
  { name: "robust-server", version: "1.0.0" },
  { capabilities: { tools: {} } },
);

async function processToolCall(request: { params: { name: string } }) {
  if (request.params.name !== "health_check") {
    throw new McpError(
      ErrorCode.MethodNotFound,
      `不明なツール: ${request.params.name}`,
    );
  }
  return { content: [{ type: "text" as const, text: "ok" }] };
}

// ツール実行ハンドラー: リクエストID付きログ + try/catchパターン
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const requestId = randomUUID();
  const startTime = Date.now();
  log("info", "Tool call started", {
    requestId,
    toolName: request.params.name,
  });
  try {
    const result = await processToolCall(request);
    log("info", "Tool call completed", {
      requestId,
      duration: Date.now() - startTime,
    });
    return result;
  } catch (error) {
    const details =
      error instanceof Error
        ? { name: error.name, message: error.message }
        : { name: "UnknownError", message: String(error) };
    log("error", "Tool call failed", { requestId, error: details });
    throw error;
  }
});

// グローバルエラーハンドラー + サーバー起動
process.on("unhandledRejection", (reason) =>
  log("error", "Unhandled Rejection", { reason: String(reason) }),
);
const transport = new StdioServerTransport();
await server.connect(transport);
