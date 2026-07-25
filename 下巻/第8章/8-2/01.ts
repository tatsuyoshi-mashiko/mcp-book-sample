// 出典: Articles/下巻/第８章/8-2.md:110

import { z } from "zod";
import { ErrorCode, McpError } from "@modelcontextprotocol/sdk/types.js";

// 入力バリデーションスキーマ（zodによる厳密な検証）
const FileReadSchema = z.object({
  path: z
    .string()
    .max(500)
    .refine(
      (path) => !path.includes("..") && !path.startsWith("/"),
      "パスにディレクトリトラバーサルが含まれています",
    ),
  encoding: z.enum(["utf-8", "ascii", "base64"]).default("utf-8"),
});

const DatabaseQuerySchema = z.object({
  query: z
    .string()
    .max(1000)
    .refine(
      (q) => !containsDangerousPatterns(q),
      "許可されていないクエリパターンが含まれています",
    ),
  params: z
    .array(z.union([z.string(), z.number()]))
    .max(10)
    .optional(),
});

function containsDangerousPatterns(query: string): boolean {
  const dangerousPatterns = [
    /;\s*(DROP|DELETE|TRUNCATE|ALTER|CREATE)/i,
    /UNION\s+SELECT/i,
    /--/,
    /\/\*/,
  ];
  return dangerousPatterns.some((pattern) => pattern.test(query));
}

// レート制限
class RateLimiter {
  private requests: Map<string, number[]> = new Map();
  constructor(
    private readonly limit: number = 100,
    private readonly windowMs: number = 60000,
  ) {}

  isAllowed(clientId: string): boolean {
    const now = Date.now();
    const recentRequests = (this.requests.get(clientId) || []).filter(
      (t) => t > now - this.windowMs,
    );
    if (recentRequests.length >= this.limit) return false;
    recentRequests.push(now);
    this.requests.set(clientId, recentRequests);
    return true;
  }
}
