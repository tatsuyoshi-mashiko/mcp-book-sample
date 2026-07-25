// 出典: Articles/下巻/第４章/4-7.md:162

import { Pool } from "pg";

const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: parseInt(process.env.DB_PORT || "5432"),
  database: process.env.DB_NAME || "myapp",
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD,
  min: 2, // 最小接続数
  max: 10, // 最大接続数
  idleTimeoutMillis: 30000, // アイドル接続のタイムアウト
  connectionTimeoutMillis: 5000, // 接続確立のタイムアウト
});
// pool.connect()で接続を取得し、使用後にclient.release()でプールに返却する
// シャットダウン時にはpool.end()でプール全体を閉じる
