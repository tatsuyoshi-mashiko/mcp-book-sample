// 出典: Articles/下巻/第５章/5-5.md:27

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import * as fs from "fs";

const server = new Server(
  { name: "test-generator-server", version: "1.0.0" },
  { capabilities: { tools: {} } },
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "generate_unit_tests",
      description: "指定されたファイルのユニットテストを生成します",
      inputSchema: {
        type: "object",
        properties: {
          sourceFile: {
            type: "string",
            description: "テスト対象のソースファイル",
          },
          framework: { type: "string", enum: ["jest", "mocha", "vitest"] },
          coverage: {
            type: "string",
            enum: ["minimal", "standard", "comprehensive"],
          },
        },
        required: ["sourceFile"],
      },
    },
    {
      name: "generate_integration_tests",
      description: "API統合テストの雛形を生成します",
      inputSchema: {
        type: "object",
        properties: {
          endpoint: { type: "string" },
          outputFile: { type: "string" },
        },
        required: ["endpoint", "outputFile"],
      },
    },
    {
      name: "analyze_test_coverage",
      description: "Istanbulのcoverage-summary.jsonを分析します",
      inputSchema: {
        type: "object",
        properties: {
          coverageFile: {
            type: "string",
            default: "coverage/coverage-summary.json",
          },
        },
      },
    },
  ],
}));

// ツール実行（generate_unit_testsの例）
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  if (name === "generate_unit_tests") {
    const sourceFile = args?.sourceFile as string;
    if (!fs.existsSync(sourceFile))
      return {
        content: [{ type: "text", text: `ファイル未検出: ${sourceFile}` }],
        isError: true,
      };
    const testFile = sourceFile.replace(/\.ts$/, ".test.ts");
    const framework = String(args?.framework ?? "vitest");
    const testSource = `import { describe, expect, it } from '${framework}';\n\ndescribe('${sourceFile}', () => {\n  it('正常系', () => {\n    expect(true).toBe(true);\n  });\n});\n`;
    fs.writeFileSync(testFile, testSource, "utf-8");
    return {
      content: [{ type: "text", text: `テストを生成しました: ${testFile}` }],
    };
  }
  if (name === "generate_integration_tests") {
    const endpoint = String(args?.endpoint ?? "");
    const outputFile = String(args?.outputFile ?? "");
    if (!outputFile.endsWith(".test.ts"))
      return {
        content: [
          { type: "text", text: "outputFile は .test.ts で指定してください" },
        ],
        isError: true,
      };
    fs.writeFileSync(
      outputFile,
      `import { describe, it } from 'vitest';\n\ndescribe('${endpoint}', () => {\n  it.todo('統合テストを実装する');\n});\n`,
      "utf-8",
    );
    return {
      content: [
        { type: "text", text: `統合テストを生成しました: ${outputFile}` },
      ],
    };
  }
  if (name === "analyze_test_coverage") {
    const coverageFile = String(
      args?.coverageFile ?? "coverage/coverage-summary.json",
    );
    if (!fs.existsSync(coverageFile))
      return {
        content: [
          { type: "text", text: `カバレッジファイル未検出: ${coverageFile}` },
        ],
        isError: true,
      };
    const summary = JSON.parse(fs.readFileSync(coverageFile, "utf-8")) as {
      total?: unknown;
    };
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(summary.total ?? summary, null, 2),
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
