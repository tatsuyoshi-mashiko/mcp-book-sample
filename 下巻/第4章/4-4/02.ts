// 出典: Articles/下巻/第４章/4-4.md:106

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ErrorCode,
  McpError,
} from "@modelcontextprotocol/sdk/types.js";

interface MailOptions {
  to: string;
  subject: string;
  body: string;
  cc?: string[];
  bcc?: string[];
  priority: string;
}

async function sendEmail(options: MailOptions): Promise<{ messageId: string }> {
  console.error(`メール送信: ${options.to} / ${options.subject}`);
  return { messageId: `mail-${Date.now()}` };
}

const server = new Server(
  { name: "mail-handler-server", version: "1.0.0" },
  { capabilities: { tools: {} } },
);

server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  // ツール名で処理を分岐
  switch (name) {
    case "send_email": {
      // 引数の取り出しと型アサーション
      const to = args?.to as string;
      const subject = args?.subject as string;
      const body = args?.body as string;
      const cc = args?.cc as string[] | undefined;
      const bcc = args?.bcc as string[] | undefined;
      const priority = (args?.priority as string) || "normal";

      // 入力検証
      if (!to || !subject || !body) {
        throw new McpError(
          ErrorCode.InvalidParams,
          "必須パラメータ（to, subject, body）が不足しています",
        );
      }

      // ビジネスロジックの実行
      const result = await sendEmail({ to, subject, body, cc, bcc, priority });

      // 結果の返却
      return {
        content: [
          {
            type: "text",
            text: `メールを送信しました。\n宛先: ${to}\n件名: ${subject}`,
          },
        ],
      };
    }

    default:
      throw new McpError(ErrorCode.MethodNotFound, `不明なツール: ${name}`);
  }
});

await server.connect(new StdioServerTransport());
