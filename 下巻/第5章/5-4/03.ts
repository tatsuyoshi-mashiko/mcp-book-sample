// 出典: Articles/下巻/第５章/5-4.md:150

// 問題のあるコード（SQLインジェクションの説明専用。実運用では04.tsの方式を使用する）
export function buildUnsafeOrderQuery(userId: string): string {
  return `SELECT * FROM orders WHERE user_id = '${userId}'`;
}
