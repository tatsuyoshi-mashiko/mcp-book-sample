// 出典: Articles/下巻/第４章/4-3.md:158

import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import express from "express";

const app = express();
const transports = new Map<string, SSEServerTransport>();

// SSEエンドポイントの設定
app.get("/sse", async (req, res) => {
  const transport = new SSEServerTransport("/message", res);
  transports.set(transport.sessionId, transport);
  transport.onclose = () => transports.delete(transport.sessionId);
  const server = new Server(
    { name: "sse-server", version: "1.0.0" },
    { capabilities: { tools: {} } },
  );
  await server.connect(transport);
});

// メッセージ受信エンドポイント
app.post("/message", express.json(), async (req, res) => {
  const sessionId = String(req.query.sessionId ?? "");
  const transport = transports.get(sessionId);
  if (!transport) {
    res.status(404).json({ error: "Session not found" });
    return;
  }
  await transport.handlePostMessage(req, res, req.body);
});

app.listen(3000, () => console.log("SSE Server listening on port 3000"));
