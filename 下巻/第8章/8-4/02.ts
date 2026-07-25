// 出典: Articles/下巻/第８章/8-4.md:119

import crypto from "crypto";
import type { AuditLogEntry } from "./01.js";

// ログエントリーへのHMAC署名（改ざん検知用）
function signLogEntry(entry: AuditLogEntry, secretKey: string): string {
  const payload = JSON.stringify(entry);
  const hmac = crypto.createHmac("sha256", secretKey);
  hmac.update(payload);
  return hmac.digest("hex");
}

// ログ署名の検証（タイミングセーフな比較）
function verifyLogSignature(
  entry: AuditLogEntry,
  signature: string,
  secretKey: string,
): boolean {
  const expectedSignature = signLogEntry(entry, secretKey);
  const actual = Buffer.from(signature, "hex");
  const expected = Buffer.from(expectedSignature, "hex");
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

export { signLogEntry, verifyLogSignature };
