// 出典: Articles/下巻/第４章/4-5.md:110

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  ErrorCode,
  GetPromptRequestSchema,
  McpError,
} from "@modelcontextprotocol/sdk/types.js";

const server = new Server(
  { name: "prompt-handler-server", version: "1.0.0" },
  { capabilities: { prompts: {} } },
);

server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  switch (name) {
    case "code_review": {
      const code = args?.code as string;
      const language = (args?.language as string) || "自動検出";
      const focus = (args?.focus as string) || "all";

      return {
        description: "コードレビューの実施",
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `以下のコードをレビューしてください。

## レビュー対象コード
言語: ${language}
フォーカス: ${focus}

\`\`\`
${code}
\`\`\`

## レビュー観点
1. **コード品質**: 可読性、保守性、一貫性
2. **潜在的なバグ**: エッジケース、エラーハンドリング
3. **セキュリティ**: 脆弱性、入力検証
4. **パフォーマンス**: 効率性、最適化の余地
5. **ベストプラクティス**: 命名規則、設計パターン

## 出力形式
- 問題点ごとに重要度（高/中/低）を付けてください
- 具体的な改善案を提示してください
- 良い点も挙げてください`,
            },
          },
        ],
      };
    }

    case "bug_analysis": {
      const errorMessage = args?.error_message as string;
      const context = (args?.context as string) || "詳細不明";

      return {
        description: "バグ分析の実施",
        messages: [
          {
            role: "user",
            content: {
              type: "text",
              text: `以下のエラーを分析し、原因と修正案を提示してください。

## エラー情報
\`\`\`
${errorMessage}
\`\`\`

## 発生状況
${context}

## 分析してほしい内容
1. **エラーの種類**: どのカテゴリのエラーか
2. **根本原因**: なぜこのエラーが発生したか
3. **影響範囲**: このエラーが他に与える影響
4. **修正案**: 具体的な修正コードまたは手順
5. **予防策**: 再発防止のための提案`,
            },
          },
        ],
      };
    }

    default:
      throw new McpError(ErrorCode.InvalidRequest, `不明なプロンプト: ${name}`);
  }
});

await server.connect(new StdioServerTransport());
