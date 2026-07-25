// 出典: Articles/下巻/第７章/7-6.md:147

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

interface Savings {
  beforeHours: number;
  afterHours: number;
  savedHours: number;
  reductionRate: number;
}
async function calculateTimeSavings(
  args: Record<string, unknown> | undefined,
): Promise<Savings> {
  const beforeHours = Number(args?.beforeHours ?? 1_200);
  const afterHours = Number(args?.afterHours ?? 700);
  return {
    beforeHours,
    afterHours,
    savedHours: beforeHours - afterHours,
    reductionRate: (beforeHours - afterHours) / beforeHours,
  };
}
async function calculateCostReduction(
  args: Record<string, unknown> | undefined,
) {
  const savedHours = Number(args?.savedHours ?? 500);
  const hourlyCost = Number(args?.hourlyCost ?? 5_000);
  return { savedHours, hourlyCost, reducedCost: savedHours * hourlyCost };
}
function formatTimeSavingsReport(value: Savings): string {
  return JSON.stringify(value, null, 2);
}
function formatCostReductionReport(value: unknown): string {
  return JSON.stringify(value, null, 2);
}
const server = new Server(
  { name: "cost-analytics-server", version: "1.0.0" },
  { capabilities: { tools: {}, resources: {} } },
);

// ツール定義
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "calculate_time_savings",
      description: "時間削減効果を計算します",
      inputSchema: {
        type: "object",
        properties: {
          processId: { type: "string" },
          period: {
            type: "object",
            properties: { start: { type: "string" }, end: { type: "string" } },
          },
          comparisonMode: {
            type: "string",
            enum: ["before_after", "yoy", "mom"],
          },
        },
        required: ["processId", "period"],
      },
    },
    {
      name: "calculate_cost_reduction",
      description: "コスト削減効果を計算します",
      inputSchema: {
        type: "object",
        properties: {
          scope: { type: "string", enum: ["all", "department", "process"] },
          period: {
            type: "object",
            properties: { start: { type: "string" }, end: { type: "string" } },
          },
        },
        required: ["scope", "period"],
      },
    },
    {
      name: "calculate_roi",
      description: "投資対効果を計算します",
      inputSchema: {
        type: "object",
        properties: {
          benefit: { type: "number" },
          investment: { type: "number" },
        },
        required: ["benefit", "investment"],
      },
    },
    {
      name: "generate_executive_report",
      description: "経営層向け効果レポートを生成します",
      inputSchema: {
        type: "object",
        properties: {
          processId: { type: "string" },
        },
        required: ["processId"],
      },
    },
  ],
}));

// ツール実行
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  switch (name) {
    case "calculate_time_savings":
      return {
        content: [
          {
            type: "text",
            text: formatTimeSavingsReport(await calculateTimeSavings(args)),
          },
        ],
      };
    case "calculate_cost_reduction":
      return {
        content: [
          {
            type: "text",
            text: formatCostReductionReport(await calculateCostReduction(args)),
          },
        ],
      };
    case "calculate_roi": {
      const benefit = Number(args?.benefit);
      const investment = Number(args?.investment);
      return {
        content: [
          {
            type: "text",
            text: `ROI: ${investment > 0 ? (((benefit - investment) / investment) * 100).toFixed(1) : "0.0"}%`,
          },
        ],
      };
    }
    case "generate_executive_report":
      return {
        content: [
          {
            type: "text",
            text: `# MCP導入効果レポート\n\n対象: ${String(args?.processId)}\n`,
          },
        ],
      };
    default:
      return {
        content: [{ type: "text", text: `未知のツール: ${name}` }],
        isError: true,
      };
  }
});

await server.connect(new StdioServerTransport());
