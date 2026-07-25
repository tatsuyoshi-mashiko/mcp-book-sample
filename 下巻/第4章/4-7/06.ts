// 出典: Articles/下巻/第４章/4-7.md:227

import { Pool, type PoolConfig } from "pg";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema } from "@modelcontextprotocol/sdk/types.js";

const poolConfig: PoolConfig = {
  connectionString:
    process.env.DATABASE_URL ??
    "postgresql://postgres:postgres@localhost:5432/myapp",
  max: 10,
};
const server = new Server(
  { name: "lazy-database-server", version: "1.0.0" },
  { capabilities: { tools: {} } },
);

// 遅延初期化パターン
let databasePool: Pool | null = null;

async function getDatabase(): Promise<Pool> {
  if (!databasePool) {
    console.error("[INIT] Initializing database connection...");
    databasePool = new Pool(poolConfig);
    const client = await databasePool.connect();
    client.release();
    console.error("[INIT] Database ready");
  }
  return databasePool;
}

// ツールハンドラーでの使用
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  if (name === "query_database") {
    // 初めて使用される時にのみ初期化
    const db = await getDatabase();
    const sql = args?.sql;
    if (typeof sql !== "string") throw new Error("sql は必須です");
    const results = await db.query(sql);
    return {
      content: [{ type: "text", text: JSON.stringify(results.rows, null, 2) }],
    };
  }
  return {
    content: [{ type: "text", text: `不明なツール: ${name}` }],
    isError: true,
  };
});

await server.connect(new StdioServerTransport());
