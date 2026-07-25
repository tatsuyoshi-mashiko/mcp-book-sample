// 出典: Articles/下巻/第５章/5-4.md:155

interface Database {
  query<T>(sql: string, params: unknown[]): Promise<T[]>;
}

export async function findOrdersByUser(
  db: Database,
  userId: string,
): Promise<unknown[]> {
  const query = "SELECT * FROM orders WHERE user_id = ?";
  return db.query(query, [userId]);
}
