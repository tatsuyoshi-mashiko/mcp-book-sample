// 出典: Articles/下巻/第７章/7-5.md:111

import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
} from "@modelcontextprotocol/sdk/types.js";

interface Document {
  id: string;
  title: string;
  content: string;
  collection: string;
  score?: number;
}
class EmbeddingClient {
  async embed(text: unknown): Promise<number[]> {
    return [...String(text)]
      .slice(0, 32)
      .map((char) => char.codePointAt(0)! / 65535);
  }
}
class VectorDBClient {
  private readonly documents: Document[] = [
    {
      id: "doc-1",
      title: "経費精算ガイド",
      content: "経費精算は月末までに申請します。",
      collection: "internal",
    },
  ];
  async search(options: {
    collections?: unknown;
    limit?: unknown;
    minScore?: unknown;
  }): Promise<Document[]> {
    const collections = Array.isArray(options.collections)
      ? options.collections
      : [];
    const limit = typeof options.limit === "number" ? options.limit : 10;
    return this.documents
      .filter(
        (doc) =>
          collections.length === 0 || collections.includes(doc.collection),
      )
      .slice(0, limit)
      .map((doc) => ({ ...doc, score: 0.91 }));
  }
  async add(document: Document): Promise<void> {
    this.documents.push(document);
  }
  all(): Document[] {
    return [...this.documents];
  }
}

const server = new Server(
  { name: "knowledge-base-server", version: "1.0.0" },
  { capabilities: { tools: {}, resources: {} } },
);
const vectorDB = new VectorDBClient();
const embedding = new EmbeddingClient();

function formatSearchResults(results: Document[]): string {
  return JSON.stringify(results, null, 2);
}
async function retrieveRelevantDocuments(
  question: unknown,
  collections: unknown,
): Promise<Document[]> {
  await embedding.embed(question);
  return vectorDB.search({ collections, limit: 5, minScore: 0.7 });
}
async function generateAnswer(
  question: unknown,
  documents: Document[],
): Promise<string> {
  return documents.length
    ? `「${String(question)}」への回答: ${documents.map((doc) => doc.content).join(" ")}`
    : "関連情報が見つかりませんでした。";
}
function formatRAGResponse(
  answer: string,
  documents: Document[],
  citeSources: unknown,
): string {
  return citeSources === false
    ? answer
    : `${answer}\n\n出典: ${documents.map((doc) => doc.title).join(", ")}`;
}

// ツール定義
server.setRequestHandler(ListToolsRequestSchema, async () => ({
  tools: [
    {
      name: "semantic_search",
      description: "意味検索でナレッジを検索します",
      inputSchema: {
        type: "object",
        properties: {
          query: { type: "string" },
          collections: { type: "array", items: { type: "string" } },
          limit: { type: "number", default: 10 },
          minScore: { type: "number", default: 0.7 },
        },
        required: ["query"],
      },
    },
    {
      name: "ask_knowledge_base",
      description: "ナレッジベースに質問します（RAG）",
      inputSchema: {
        type: "object",
        properties: {
          question: { type: "string" },
          collections: { type: "array", items: { type: "string" } },
          citeSources: { type: "boolean", default: true },
        },
        required: ["question"],
      },
    },
    {
      name: "keyword_search",
      description: "キーワードでナレッジを検索します",
      inputSchema: {
        type: "object",
        properties: { query: { type: "string" } },
        required: ["query"],
      },
    },
    {
      name: "find_related",
      description: "関連ドキュメントを検索します",
      inputSchema: {
        type: "object",
        properties: { documentId: { type: "string" } },
        required: ["documentId"],
      },
    },
    {
      name: "add_knowledge",
      description: "ナレッジを追加します",
      inputSchema: {
        type: "object",
        properties: {
          title: { type: "string" },
          content: { type: "string" },
          collection: { type: "string" },
        },
        required: ["title", "content", "collection"],
      },
    },
  ],
}));

// ツール実行（semantic_searchとask_knowledge_baseの実装）
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;
  switch (name) {
    case "semantic_search": {
      const queryVector = await embedding.embed(args?.query);
      const results = await vectorDB.search({
        // ベクトルDBで類似検索
        collections: args?.collections,
        limit: args?.limit,
        minScore: args?.minScore,
      });
      void queryVector;
      return {
        content: [{ type: "text", text: formatSearchResults(results) }],
      };
    }
    case "ask_knowledge_base": {
      // RAG: 関連ドキュメント検索 → 回答生成 → 出典付きで返却
      const relevantDocs = await retrieveRelevantDocuments(
        args?.question,
        args?.collections,
      );
      const answer = await generateAnswer(args?.question, relevantDocs);
      return {
        content: [
          {
            type: "text",
            text: formatRAGResponse(answer, relevantDocs, args?.citeSources),
          },
        ],
      };
    }
    case "keyword_search": {
      const query = String(args?.query ?? "").toLowerCase();
      const results = vectorDB
        .all()
        .filter((doc) => JSON.stringify(doc).toLowerCase().includes(query));
      return {
        content: [{ type: "text", text: formatSearchResults(results) }],
      };
    }
    case "find_related": {
      const results = vectorDB
        .all()
        .filter((doc) => doc.id !== args?.documentId)
        .slice(0, 3);
      return {
        content: [{ type: "text", text: formatSearchResults(results) }],
      };
    }
    case "add_knowledge": {
      await vectorDB.add({
        id: `doc-${Date.now()}`,
        title: String(args?.title),
        content: String(args?.content),
        collection: String(args?.collection),
      });
      return { content: [{ type: "text", text: "ナレッジを追加しました" }] };
    }
    default:
      return {
        content: [{ type: "text", text: `未知のツール: ${name}` }],
        isError: true,
      };
  }
});

await server.connect(new StdioServerTransport());
