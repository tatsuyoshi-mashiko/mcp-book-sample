// 出典: Articles/下巻/第４章/4-5.md:340

export const generateApiDocsPrompt = {
  name: "generate_api_docs",
  description: "APIエンドポイントのドキュメントを生成します",
  arguments: [
    {
      name: "endpoint_code",
      description: "APIエンドポイントのソースコード",
      required: true,
    },
    {
      name: "format",
      description: "出力形式（markdown, openapi, html）",
      required: false,
    },
  ],
};
