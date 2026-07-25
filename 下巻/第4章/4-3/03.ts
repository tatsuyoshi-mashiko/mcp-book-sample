// 出典: Articles/下巻/第４章/4-3.md:122

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  { name: "stdio-server", version: "1.0.0" },
  { capabilities: { tools: {} } },
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: [] }));

// stdioトランスポートでサーバーを起動
async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);

  // ログは標準エラー出力に出力（標準出力はMCPプロトコル通信に使用）
  console.error("Server started on stdio");
}

main().catch(console.error);
