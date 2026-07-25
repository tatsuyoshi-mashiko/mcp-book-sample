// 出典: Articles/下巻/第７章/7-1.md:69

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListResourcesRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  { name: "process-mining-server", version: "1.0.0" },
  { capabilities: { tools: {}, resources: {} } },
);

interface DateRange {
  start?: string;
  end?: string;
}
interface EventLogSummary {
  eventCount: number;
  caseCount: number;
}
async function extractEventLog(
  systemName: string,
  processType: string,
  dateRange?: DateRange,
): Promise<EventLogSummary> {
  console.error(`イベントログ抽出: ${systemName}/${processType}`, dateRange);
  return { eventCount: 12_480, caseCount: 2_847 };
}

// リソース一覧（分析可能なプロセスの一覧）
server.setRequestHandler(ListResourcesRequestSchema, async () => ({
  resources: [
    {
      uri: "process://sales/order-to-delivery",
      name: "受注から出荷プロセス",
      description: "顧客受注から商品出荷までの業務フロー",
      mimeType: "application/json",
    },
    {
      uri: "process://finance/expense-approval",
      name: "経費承認プロセス",
      mimeType: "application/json",
    },
    {
      uri: "process://hr/recruitment",
      name: "採用プロセス",
      mimeType: "application/json",
    },
    {
      uri: "process://support/ticket-resolution",
      name: "サポートチケット対応",
      mimeType: "application/json",
    },
  ],
}));

// ツール定義
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "extract_event_log",
      description: "指定された業務システムからイベントログを抽出します",
      inputSchema: {
        type: "object",
        properties: {
          systemName: { type: "string", description: "対象システム名" },
          processType: { type: "string", description: "プロセス種別" },
          dateRange: {
            type: "object",
            properties: { start: { type: "string" }, end: { type: "string" } },
          },
        },
        required: ["systemName", "processType"],
      },
    },
    {
      name: "discover_process",
      description: "イベントログからプロセスを発見します",
      inputSchema: {
        type: "object",
        properties: {
          processId: { type: "string" },
        },
        required: ["processId"],
      },
    },
    {
      name: "calculate_process_metrics",
      description: "プロセス指標を計算します",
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

// ツール実行（extract_event_logの例）
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  if (name === "extract_event_log") {
    const systemName = args?.systemName;
    const processType = args?.processType;
    if (typeof systemName !== "string" || typeof processType !== "string")
      throw new Error("systemName と processType は必須です");
    const eventLog = await extractEventLog(
      systemName,
      processType,
      args?.dateRange as DateRange | undefined,
    );
    return {
      content: [
        {
          type: "text",
          text: `イベントログ抽出完了 - イベント数: ${eventLog.eventCount}, ケース数: ${eventLog.caseCount}`,
        },
      ],
    };
  }
  if (name === "discover_process")
    return {
      content: [
        {
          type: "text",
          text: `プロセスモデルを生成: ${String(args?.processId)}`,
        },
      ],
    };
  if (name === "calculate_process_metrics")
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({
            processId: args?.processId,
            averageLeadTimeHours: 112,
            reworkRate: 0.18,
          }),
        },
      ],
    };
  return {
    content: [{ type: "text", text: `未知のツール: ${name}` }],
    isError: true,
  };
});

await server.connect(new StdioServerTransport());
