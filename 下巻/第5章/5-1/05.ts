// 出典: Articles/下巻/第５章/5-1.md:111

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { execFileSync } from "node:child_process";

const server = new Server(
  { name: "dev-tools-server", version: "1.0.0" },
  { capabilities: { tools: {} } },
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "run_tests",
      description: "プロジェクトのテストを実行します",
      inputSchema: {
        type: "object",
        properties: {
          pattern: { type: "string", description: "テストファイルのパターン" },
          coverage: { type: "boolean", description: "カバレッジレポート生成" },
        },
      },
    },
    {
      name: "lint_files",
      description: "ESLintでソースファイルを検査します",
      inputSchema: {
        type: "object",
        properties: { pattern: { type: "string", default: "src/**/*.ts" } },
      },
    },
    {
      name: "generate_migration",
      description: "TypeORMマイグレーションを生成します",
      inputSchema: {
        type: "object",
        properties: { name: { type: "string" } },
        required: ["name"],
      },
    },
    {
      name: "analyze_dependencies",
      description: "npm依存関係を一覧表示します",
      inputSchema: { type: "object", properties: {} },
    },
  ],
}));

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  try {
    let output: string;
    switch (name) {
      case "run_tests": {
        const commandArgs = ["test", "--"];
        if (typeof args?.pattern === "string")
          commandArgs.push("--testPathPattern", args.pattern);
        if (args?.coverage === true) commandArgs.push("--coverage");
        output = execFileSync("npm", commandArgs, {
          encoding: "utf-8",
          timeout: 120_000,
        });
        break;
      }
      case "lint_files":
        output = execFileSync(
          "npx",
          ["eslint", String(args?.pattern ?? "src/**/*.ts")],
          { encoding: "utf-8" },
        );
        break;
      case "generate_migration": {
        const migrationName = String(args?.name ?? "");
        if (!/^[a-zA-Z0-9_-]+$/.test(migrationName))
          throw new Error("マイグレーション名が不正です");
        output = execFileSync(
          "npx",
          ["typeorm", "migration:create", `migrations/${migrationName}`],
          { encoding: "utf-8" },
        );
        break;
      }
      case "analyze_dependencies":
        output = execFileSync("npm", ["ls", "--depth=0"], {
          encoding: "utf-8",
        });
        break;
      default:
        return {
          content: [{ type: "text", text: `未知のツール: ${name}` }],
          isError: true,
        };
    }
    return { content: [{ type: "text", text: output }] };
  } catch (error) {
    const stdout =
      error && typeof error === "object" && "stdout" in error
        ? String(error.stdout)
        : "";
    const message = error instanceof Error ? error.message : String(error);
    return {
      content: [
        { type: "text", text: `コマンド実行失敗: ${message}\n${stdout}` },
      ],
      isError: true,
    };
  }
});

const transport = new StdioServerTransport();
await server.connect(transport);
