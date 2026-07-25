// 出典: Articles/下巻/第７章/7-3.md:58

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import * as fs from "node:fs/promises";
import * as path from "node:path";

const server = new Server(
  { name: "document-generator-server", version: "1.0.0" },
  { capabilities: { tools: {}, resources: {} } },
);

const TEMPLATE_DIR = process.env.TEMPLATE_DIR ?? "./templates";
const OUTPUT_DIR = process.env.OUTPUT_DIR ?? "./generated-documents";
interface TemplateInfo {
  category: string;
  name: string;
  displayName: string;
}

async function listTemplates(): Promise<TemplateInfo[]> {
  return [
    { category: "reports", name: "weekly", displayName: "週次レポート" },
    { category: "proposals", name: "standard", displayName: "標準提案書" },
    { category: "meetings", name: "minutes", displayName: "議事録" },
  ];
}
async function readTemplate(name: string): Promise<string> {
  try {
    return await fs.readFile(path.join(TEMPLATE_DIR, `${name}.md`), "utf-8");
  } catch {
    return "# {{title}}\n\n{{body}}\n";
  }
}
async function collectReportData(reportType: string, parameters: unknown) {
  return {
    title: `${reportType} レポート`,
    body: JSON.stringify(parameters ?? {}, null, 2),
  };
}
function applyTemplate(
  template: string,
  data: Record<string, unknown>,
): string {
  return Object.entries(data).reduce(
    (result, [key, value]) => result.replaceAll(`{{${key}}}`, String(value)),
    template,
  );
}
async function saveDocument(
  content: string,
  name: unknown,
  format: unknown,
): Promise<string> {
  await fs.mkdir(OUTPUT_DIR, { recursive: true });
  const extension =
    format === "html" ? "html" : format === "pdf" ? "pdf.txt" : "md";
  const filePath = path.join(
    OUTPUT_DIR,
    `${String(name)}_${Date.now()}.${extension}`,
  );
  await fs.writeFile(filePath, content, "utf-8");
  return filePath;
}

// リソース：テンプレート一覧を提供
server.setRequestHandler(ListResourcesRequestSchema, async () => {
  const templates = await listTemplates();
  return {
    resources: templates.map((t) => ({
      uri: `template://${t.category}/${t.name}`,
      name: t.displayName,
      mimeType: "text/markdown",
    })),
  };
});

// ツール定義
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "generate_report",
      description: "定型レポートを生成します",
      inputSchema: {
        type: "object",
        properties: {
          reportType: {
            type: "string",
            enum: ["daily", "weekly", "monthly", "project_status"],
          },
          parameters: { type: "object" },
          format: {
            type: "string",
            enum: ["markdown", "html", "pdf"],
            default: "markdown",
          },
        },
        required: ["reportType"],
      },
    },
    {
      name: "generate_proposal",
      description: "提案書を生成します",
      inputSchema: {
        type: "object",
        properties: {
          title: { type: "string" },
          body: { type: "string" },
        },
        required: ["title", "body"],
      },
    },
    {
      name: "generate_meeting_minutes",
      description: "議事録を生成します",
      inputSchema: {
        type: "object",
        properties: {
          title: { type: "string" },
          transcript: { type: "string" },
        },
        required: ["title", "transcript"],
      },
    },
  ],
}));

// ツール実行（generate_reportの例）
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  if (name === "generate_report") {
    const reportType = String(args?.reportType ?? "weekly");
    const template = await readTemplate(`reports/${reportType}`);
    const data = await collectReportData(reportType, args?.parameters);
    const content = applyTemplate(template, data);
    const filePath = await saveDocument(
      content,
      reportType,
      args?.format || "markdown",
    );
    return {
      content: [{ type: "text", text: `レポート生成完了: ${filePath}` }],
    };
  }
  if (name === "generate_proposal" || name === "generate_meeting_minutes") {
    const template = await readTemplate(
      name === "generate_proposal" ? "proposals/standard" : "meetings/minutes",
    );
    const body = String(args?.body ?? args?.transcript ?? "");
    const content = applyTemplate(template, {
      title: String(args?.title ?? ""),
      body,
    });
    const filePath = await saveDocument(content, name, "markdown");
    return { content: [{ type: "text", text: `文書生成完了: ${filePath}` }] };
  }
  return {
    content: [{ type: "text", text: `未知のツール: ${name}` }],
    isError: true,
  };
});

await server.connect(new StdioServerTransport());
