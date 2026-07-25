// 出典: Articles/下巻/第１章/1-5.md:49

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "health-tools",
  version: "1.0.0",
});

server.registerTool(
  "calculate-bmi",
  {
    title: "BMI Calculator",
    description: "体重と身長からBMI（Body Mass Index）を計算します",
    inputSchema: {
      weightKg: z.number().describe("体重（kg）"),
      heightM: z.number().describe("身長（m）"),
    },
    outputSchema: {
      bmi: z.number(),
      category: z.string(),
    },
  },
  async ({ weightKg, heightM }) => {
    const bmi = weightKg / (heightM * heightM);
    let category: string;
    if (bmi < 18.5) category = "低体重";
    else if (bmi < 25) category = "普通体重";
    else if (bmi < 30) category = "肥満（1度）";
    else category = "肥満（2度以上）";

    return {
      content: [
        {
          type: "text",
          text: `BMI: ${bmi.toFixed(1)} - ${category}`,
        },
      ],
      structuredContent: { bmi: Math.round(bmi * 10) / 10, category },
    };
  },
);

await server.connect(new StdioServerTransport());
