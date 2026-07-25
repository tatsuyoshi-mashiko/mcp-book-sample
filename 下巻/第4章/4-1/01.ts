// 出典: Articles/下巻/第４章/4-1.md:107

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

async function fetchDataFromAPI(
  id: string,
): Promise<{ id: string; value: string }> {
  return { id, value: `APIから取得したデータ: ${id}` };
}

const server = new Server(
  { name: "my-custom-server", version: "1.0.0" },
  { capabilities: { tools: {} } },
);

server.setRequestHandler(ListToolsRequestSchema, async () => {
  return {
    tools: [
      {
        name: "get_data",
        description: "データを取得します",
        inputSchema: {
          type: "object",
          properties: {
            id: { type: "string", description: "データID" },
          },
          required: ["id"],
        },
      },
    ],
  };
});

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  if (request.params.name === "get_data") {
    // 既存APIを呼び出してデータを取得
    const id = request.params.arguments?.id;
    if (typeof id !== "string") throw new Error("id は必須です");
    const result = await fetchDataFromAPI(id);
    return { content: [{ type: "text", text: JSON.stringify(result) }] };
  }
  return {
    content: [{ type: "text", text: `不明なツール: ${request.params.name}` }],
    isError: true,
  };
});

const transport = new StdioServerTransport();
await server.connect(transport);
