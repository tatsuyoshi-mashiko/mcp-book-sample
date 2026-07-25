// 出典: Articles/下巻/第４章/4-3.md:86

import { Server } from "@modelcontextprotocol/sdk/server/index.js";

export const server = new Server(
  { name: "advanced-mcp-server", version: "1.0.0" },
  {
    capabilities: {
      tools: {},
      resources: { subscribe: true, listChanged: true },
      prompts: { listChanged: true },
      logging: {},
    },
  },
);
