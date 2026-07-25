// 出典: Articles/下巻/第４章/4-7.md:260

import express from "express";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";

const app = express();
const sessions = new Map<string, SSEServerTransport>();

function createMCPServer(): Server {
  return new Server(
    { name: "scalable-sse-server", version: "1.0.0" },
    { capabilities: { tools: {} } },
  );
}

app.get("/sse", async (req, res) => {
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");

  const server = createMCPServer(); // セッションごとにサーバーインスタンスを生成
  const transport = new SSEServerTransport("/messages", res);
  const sessionId = transport.sessionId;
  sessions.set(sessionId, transport);

  req.on("close", () => sessions.delete(sessionId)); // 切断時にクリーンアップ
  await server.connect(transport);
});

app.post("/messages", express.json(), async (req, res) => {
  const sessionId = String(
    req.query.sessionId ?? req.headers["x-session-id"] ?? "",
  );
  const transport = sessions.get(sessionId);
  if (!transport) {
    res.status(404).json({ error: "Session not found" });
    return;
  }
  await transport.handlePostMessage(req, res);
});

app.listen(process.env.PORT || 3000);
