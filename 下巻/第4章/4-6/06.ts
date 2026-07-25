// 出典: Articles/下巻/第４章/4-6.md:196

import { randomUUID } from "crypto";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema } from "@modelcontextprotocol/sdk/types.js";

type LogLevel = "debug" | "info" | "warn" | "error";

function log(
  level: LogLevel,
  message: string,
  meta?: Record<string, unknown>,
): void {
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
  { name: "structured-log-server", version: "1.0.0" },
  { capabilities: { tools: {} } },
);

async function processToolCall(request: { params: { name: string } }) {
  return {
    content: [
      { type: "text" as const, text: `実行完了: ${request.params.name}` },
    ],
  };
}

// ツールハンドラーでの使用: リクエストIDで一連のログを関連付ける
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
      toolName: request.params.name,
      duration: Date.now() - startTime,
    });
    return result;
  } catch (error) {
    const details =
      error instanceof Error
        ? { name: error.name, message: error.message }
        : { name: "UnknownError", message: String(error) };
    log("error", "Tool call failed", {
      requestId,
      toolName: request.params.name,
      duration: Date.now() - startTime,
      error: details,
    });
    throw error;
  }
});

await server.connect(new StdioServerTransport());
