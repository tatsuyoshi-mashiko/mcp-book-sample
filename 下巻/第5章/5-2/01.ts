// 出典: Articles/下巻/第５章/5-2.md:70

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ListResourcesRequestSchema,
  ReadResourceRequestSchema,
  ListToolsRequestSchema,
  CallToolRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import * as fs from "fs";
import * as path from "path";

const server = new Server(
  { name: "spec-server", version: "1.0.0" },
  { capabilities: { tools: {}, resources: {} } },
);
const SPECS_DIR = process.env.SPECS_DIR || "./specs";

const SPEC_AREAS = [
  { directory: "api", kind: "API仕様", extensions: [".yaml", ".yml"] },
  { directory: "features", kind: "機能仕様", extensions: [".md"] },
  { directory: "data-models", kind: "データモデル", extensions: [".json"] },
] as const;

function filesIn(directory: string, extensions: readonly string[]): string[] {
  const absolute = path.join(SPECS_DIR, directory);
  if (!fs.existsSync(absolute)) return [];
  return fs
    .readdirSync(absolute)
    .filter((file) => extensions.some((ext) => file.endsWith(ext)));
}

function resolveSpecPath(relativePath: string): string {
  const root = path.resolve(SPECS_DIR);
  const resolved = path.resolve(root, relativePath);
  if (resolved !== root && !resolved.startsWith(`${root}${path.sep}`))
    throw new Error("仕様ディレクトリ外にはアクセスできません");
  return resolved;
}

// リソース一覧：specs/ディレクトリからAPI仕様・機能仕様を列挙
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  return {
    resources: SPEC_AREAS.flatMap((area) =>
      filesIn(area.directory, area.extensions).map((file) => ({
        uri: `specs://${area.directory}/${file}`,
        name: `${area.kind}: ${file}`,
        mimeType: file.endsWith(".json")
          ? "application/json"
          : file.endsWith(".md")
            ? "text/markdown"
            : "application/yaml",
      })),
    ),
  };
});

// リソース読み取り
server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
  const match = request.params.uri.match(/^specs:\/\/(.+)$/);
  const relativePath = match?.[1];
  if (!relativePath) throw new Error(`Invalid URI: ${request.params.uri}`);
  const content = fs.readFileSync(resolveSpecPath(relativePath), "utf-8");
  return { contents: [{ uri: request.params.uri, text: content }] };
});

// ツール定義（search_specs, get_api_endpoint, validate_against_spec）
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "search_specs",
      description: "仕様書を検索します",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string", description: "検索キーワード" },
          type: {
            type: "string",
            enum: ["api", "feature", "data-model", "all"],
          },
        },
        required: ["query"],
      },
    },
    {
      name: "get_api_endpoint",
      description: "API仕様からエンドポイントを検索します",
      inputSchema: {
        type: "object",
        properties: {
          endpoint: { type: "string", description: "例: /users" },
        },
        required: ["endpoint"],
      },
    },
    {
      name: "validate_against_spec",
      description: "ファイル内容がキーワードを含むか検証します",
      inputSchema: {
        type: "object",
        properties: {
          specPath: { type: "string" },
          expected: { type: "string" },
        },
        required: ["specPath", "expected"],
      },
    },
  ],
}));

// ツール実行
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  if (name === "search_specs" || name === "get_api_endpoint") {
    const query = String(
      name === "search_specs" ? args?.query : args?.endpoint,
    ).toLowerCase();
    const results = SPEC_AREAS.flatMap((area) =>
      filesIn(area.directory, area.extensions).map(
        (file) => `${area.directory}/${file}`,
      ),
    ).filter((file) =>
      fs
        .readFileSync(resolveSpecPath(file), "utf-8")
        .toLowerCase()
        .includes(query),
    );
    return {
      content: [
        {
          type: "text",
          text:
            results.length > 0
              ? `検索結果:\n${results.map((r) => `- specs://${r}`).join("\n")}`
              : "該当する仕様が見つかりませんでした",
        },
      ],
    };
  }
  if (name === "validate_against_spec") {
    const specPath = String(args?.specPath ?? "");
    const expected = String(args?.expected ?? "");
    const valid = fs
      .readFileSync(resolveSpecPath(specPath), "utf-8")
      .includes(expected);
    return {
      content: [
        {
          type: "text",
          text: valid
            ? "仕様との整合性を確認しました"
            : "仕様との不整合を検出しました",
        },
      ],
      isError: !valid,
    };
  }
  return {
    content: [{ type: "text", text: `未知のツール: ${name}` }],
    isError: true,
  };
});

async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
main().catch(console.error);
