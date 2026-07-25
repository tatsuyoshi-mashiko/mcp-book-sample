// 出典: Articles/下巻/第４章/4-4.md:447

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ListToolsRequestSchema,
  CallToolRequestSchema,
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ErrorCode,
  McpError,
} from "@modelcontextprotocol/sdk/types.js";

// インメモリデータストア
const notes: Map<string, { title: string; content: string; createdAt: Date }> =
  new Map();

const server = new Server(
  { name: "notes-server", version: "1.0.0" },
  { capabilities: { tools: {}, resources: {} } },
);

// ツール定義: create_note, delete_note
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "create_note",
      description: "新しいメモを作成します",
      inputSchema: {
        type: "object",
        properties: {
          title: { type: "string", description: "メモのタイトル" },
          content: { type: "string", description: "メモの内容" },
        },
        required: ["title", "content"],
      },
    },
    {
      name: "delete_note",
      description: "指定されたメモを削除します",
      inputSchema: {
        type: "object",
        properties: { id: { type: "string", description: "メモID" } },
        required: ["id"],
      },
    },
  ],
}));

// ツール実行: notes Mapへの追加・削除
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  switch (name) {
    case "create_note": {
      const id = `note_${Date.now()}`;
      notes.set(id, {
        title: args?.title as string,
        content: args?.content as string,
        createdAt: new Date(),
      });
      return {
        content: [{ type: "text", text: `メモを作成しました（ID: ${id}）` }],
      };
    }
    case "delete_note": {
      const id = args?.id;
      if (typeof id !== "string")
        throw new McpError(ErrorCode.InvalidParams, "id は必須です");
      if (!notes.delete(id))
        throw new McpError(
          ErrorCode.InvalidParams,
          `メモが見つかりません: ${id}`,
        );
      return {
        content: [{ type: "text", text: `メモを削除しました（ID: ${id}）` }],
      };
    }
    default:
      throw new McpError(ErrorCode.MethodNotFound, `不明なツール: ${name}`);
  }
});

// リソース定義: notesのエントリーを動的にリソース一覧として返却
server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: Array.from(notes.entries()).map(([id, note]) => ({
    uri: `notes://${id}`,
    name: note.title,
    mimeType: "application/json",
  })),
}));

// リソース読み取り: URIからIDを抽出しnoteを返却
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const match = request.params.uri.match(/^notes:\/\/(.+)$/);
  const id = match?.[1];
  const note = id ? notes.get(id) : undefined;
  if (!note)
    throw new McpError(ErrorCode.InvalidRequest, `メモが見つかりません`);
  return {
    contents: [
      {
        uri: request.params.uri,
        mimeType: "application/json",
        text: JSON.stringify(note, null, 2),
      },
    ],
  };
});

// サーバー起動
const transport = new StdioServerTransport();
await server.connect(transport);
