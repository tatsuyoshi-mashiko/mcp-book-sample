// 出典: Articles/下巻/第４章/4-5.md:361

export function createApiDocsPrompt(endpointCode: string, format = "markdown") {
  return {
    description: "APIドキュメントの生成",
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `以下のAPIエンドポイントのコードを分析し、${format}形式のドキュメントを生成してください。

## ソースコード
\`\`\`
${endpointCode}
\`\`\`

## ドキュメントに含める内容
- エンドポイントURL
- HTTPメソッド
- リクエストパラメータ（型、必須/任意、説明）
- レスポンス形式（成功時、エラー時）
- 使用例（curlコマンド）
- 注意事項・制限事項`,
        },
      },
    ],
  };
}
