// 出典: Articles/下巻/第５章/5-6.md:47

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";
import { execFileSync } from "node:child_process";

const server = new Server(
  { name: "metrics-server", version: "1.0.0" },
  { capabilities: { tools: {} } },
);

server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "collect_productivity_metrics",
      description: "開発生産性メトリクスを収集します",
      inputSchema: {
        type: "object",
        properties: {
          startDate: { type: "string", description: "開始日（YYYY-MM-DD）" },
          endDate: { type: "string", description: "終了日（YYYY-MM-DD）" },
          developer: {
            type: "string",
            description: "開発者名（省略時は全員）",
          },
        },
        required: ["startDate", "endDate"],
      },
    },
    {
      name: "calculate_ai_assistance_ratio",
      description: "AI支援コミットの比率を計算します",
      inputSchema: {
        type: "object",
        properties: {
          totalCommits: { type: "number" },
          assistedCommits: { type: "number" },
        },
        required: ["totalCommits", "assistedCommits"],
      },
    },
    {
      name: "generate_roi_report",
      description: "削減時間と人件費からROIを計算します",
      inputSchema: {
        type: "object",
        properties: {
          savedHours: { type: "number" },
          hourlyCost: { type: "number" },
          investment: { type: "number" },
        },
        required: ["savedHours", "hourlyCost", "investment"],
      },
    },
  ],
}));

// ツール実行（collect_productivity_metricsの例）
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  if (name === "collect_productivity_metrics") {
    const { startDate, endDate, developer } = args as Record<string, string>;
    const gitArgs = [
      "log",
      `--since=${startDate}`,
      `--until=${endDate}`,
      "--shortstat",
      "--pretty=oneline",
    ];
    if (developer) gitArgs.push(`--author=${developer}`);
    const gitLog = execFileSync("git", gitArgs, { encoding: "utf-8" });
    const commits = gitLog
      .split("\n")
      .filter((line) => /^[0-9a-f]{7,40}\s/.test(line)).length;
    const insertions = [...gitLog.matchAll(/(\d+) insertion/g)].reduce(
      (sum, match) => sum + Number(match[1]),
      0,
    );
    const deletions = [...gitLog.matchAll(/(\d+) deletion/g)].reduce(
      (sum, match) => sum + Number(match[1]),
      0,
    );
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              startDate,
              endDate,
              developer: developer || "all",
              commits,
              insertions,
              deletions,
            },
            null,
            2,
          ),
        },
      ],
    };
  }
  if (name === "calculate_ai_assistance_ratio") {
    const total = Number(args?.totalCommits);
    const assisted = Number(args?.assistedCommits);
    const ratio = total > 0 ? assisted / total : 0;
    return {
      content: [
        { type: "text", text: `AI支援率: ${(ratio * 100).toFixed(1)}%` },
      ],
    };
  }
  if (name === "generate_roi_report") {
    const benefit = Number(args?.savedHours) * Number(args?.hourlyCost);
    const investment = Number(args?.investment);
    const roi =
      investment > 0 ? ((benefit - investment) / investment) * 100 : 0;
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            { benefit, investment, roiPercent: roi },
            null,
            2,
          ),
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
