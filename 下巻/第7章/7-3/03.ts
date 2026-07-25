// 出典: Articles/下巻/第７章/7-3.md:188

export const documentTools = [
  {
    name: "classify_document",
    description: "ドキュメントを自動分類し、タグを付与します",
    inputSchema: {
      type: "object",
      properties: { path: { type: "string" } },
      required: ["path"],
    },
  },
  {
    name: "search_documents",
    description:
      "ドキュメントを検索します（カテゴリ、タグ、日付等でフィルタ可能）",
    inputSchema: {
      type: "object",
      properties: { query: { type: "string" } },
      required: ["query"],
    },
  },
  {
    name: "detect_duplicates",
    description: "重複・類似ドキュメントを検出します",
    inputSchema: {
      type: "object",
      properties: { path: { type: "string" } },
      required: ["path"],
    },
  },
  {
    name: "check_document_freshness",
    description: "ドキュメントの鮮度をチェックし、更新が必要なものを特定します",
    inputSchema: {
      type: "object",
      properties: { maxAgeDays: { type: "number" } },
    },
  },
] as const;
