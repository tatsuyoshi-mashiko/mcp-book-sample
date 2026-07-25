// 出典: Articles/下巻/第５章/5-3.md:27

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import * as fs from "fs";
import * as path from "path";

const server = new Server(
  { name: "requirements-server", version: "1.0.0" },
  { capabilities: { tools: {} } },
);
const REQUIREMENTS_DIR = process.env.REQUIREMENTS_DIR || "./requirements";

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "create_user_story",
      description: "ユーザーストーリーを作成します",
      inputSchema: {
        type: "object",
        properties: {
          title: { type: "string" },
          asA: { type: "string", description: "誰として" },
          iWant: { type: "string", description: "何をしたい" },
          soThat: { type: "string", description: "なぜ（得られる価値）" },
        },
        required: ["title", "asA", "iWant", "soThat"],
      },
    },
    {
      name: "search_requirements",
      description: "要件をキーワード検索します",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string" },
        },
        required: ["query"],
      },
    },
    {
      name: "check_requirement_conflicts",
      description: "タイトルが重複する要件を検出します",
      inputSchema: { type: "object", properties: {} },
    },
  ],
}));

// ツール実行（create_user_storyの例）
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  if (name === "create_user_story") {
    const { title, asA, iWant, soThat } = args as Record<string, string>;
    const storyId = `US-${Date.now()}`;
    const story = {
      id: storyId,
      title,
      description: `As a ${asA}, I want ${iWant}, so that ${soThat}`,
      status: "draft",
      createdAt: new Date().toISOString(),
    };
    const dir = path.join(REQUIREMENTS_DIR, "user-stories");
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, `${storyId}.json`),
      JSON.stringify(story, null, 2),
    );
    return {
      content: [{ type: "text", text: `ユーザーストーリーを作成: ${storyId}` }],
    };
  }
  const directory = path.join(REQUIREMENTS_DIR, "user-stories");
  const stories = fs.existsSync(directory)
    ? fs
        .readdirSync(directory)
        .filter((file) => file.endsWith(".json"))
        .map(
          (file) =>
            JSON.parse(
              fs.readFileSync(path.join(directory, file), "utf-8"),
            ) as Record<string, unknown>,
        )
    : [];
  if (name === "search_requirements") {
    const query = String(args?.query ?? "").toLowerCase();
    const matches = stories.filter((story) =>
      JSON.stringify(story).toLowerCase().includes(query),
    );
    return {
      content: [{ type: "text", text: JSON.stringify(matches, null, 2) }],
    };
  }
  if (name === "check_requirement_conflicts") {
    const titles = stories.map((story) => String(story.title));
    const conflicts = titles.filter(
      (title, index) => titles.indexOf(title) !== index,
    );
    return {
      content: [
        {
          type: "text",
          text: conflicts.length
            ? `重複タイトル: ${[...new Set(conflicts)].join(", ")}`
            : "競合はありません",
        },
      ],
    };
  }
  return {
    content: [{ type: "text", text: `未知のツール: ${name}` }],
    isError: true,
  };
});

const transport = new StdioServerTransport();
await server.connect(transport);
