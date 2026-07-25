// 出典: Articles/下巻/第４章/4-6.md:106

import { ErrorCode, McpError } from "@modelcontextprotocol/sdk/types.js";

interface User {
  id: string;
  name: string;
}

const database = {
  async findUser(userId: string): Promise<User | undefined> {
    return userId === "user-1" ? { id: userId, name: "山田太郎" } : undefined;
  },
};

export async function fetchUserData(userId: string) {
  try {
    const user = await database.findUser(userId);
    if (!user) {
      throw new McpError(
        ErrorCode.InvalidParams,
        `ユーザーが見つかりません: ${userId}`,
      );
    }
    return { content: [{ type: "text", text: JSON.stringify(user, null, 2) }] };
  } catch (error) {
    if (error instanceof McpError) throw error; // McpErrorはそのまま再スロー
    // 接続エラーなど種類に応じてInternalErrorに変換
    console.error("Unexpected error:", error);
    throw new McpError(
      ErrorCode.InternalError,
      "ユーザー情報の取得中にエラーが発生しました",
    );
  }
}
