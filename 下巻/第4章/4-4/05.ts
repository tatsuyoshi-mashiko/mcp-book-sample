// 出典: Articles/下巻/第４章/4-4.md:263

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ErrorCode,
  McpError,
  ReadResourceRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

async function loadAppSettings() {
  return { theme: "dark", locale: "ja-JP" };
}
async function fetchUsers() {
  return [{ id: "user-1", name: "山田太郎" }];
}
async function readRecentLogs() {
  return "2026-07-25T00:00:00Z application started";
}

const server = new Server(
  { name: "resource-reader-server", version: "1.0.0" },
  { capabilities: { resources: {} } },
);

server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const { uri } = request.params;
  switch (uri) {
    case "config://app/settings": {
      const settings = await loadAppSettings();
      return {
        contents: [
          {
            uri,
            mimeType: "application/json",
            text: JSON.stringify(settings, null, 2),
          },
        ],
      };
    }
    case "config://app/users": {
      const users = await fetchUsers();
      return {
        contents: [
          {
            uri,
            mimeType: "application/json",
            text: JSON.stringify(users, null, 2),
          },
        ],
      };
    }
    case "logs://app/recent": {
      const logs = await readRecentLogs();
      return { contents: [{ uri, mimeType: "text/plain", text: logs }] };
    }
    default:
      throw new McpError(ErrorCode.InvalidRequest, `不明なリソース: ${uri}`);
  }
});

await server.connect(new StdioServerTransport());
