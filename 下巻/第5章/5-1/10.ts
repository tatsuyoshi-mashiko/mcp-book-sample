// 出典: Articles/下巻/第５章/5-1.md:310

import { describe, expect, it } from "vitest";

class UserService {
  constructor(private readonly users: Set<string>) {}

  async resetPassword(email: string): Promise<string> {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !this.users.has(email)) {
      throw new Error("有効なユーザーのメールアドレスを指定してください");
    }
    return `reset-${Buffer.from(email).toString("base64url")}`;
  }
}

describe("UserService.resetPassword", () => {
  const service = new UserService(new Set(["user@example.com"]));

  it("有効なメールアドレスでリセットトークンを生成する", async () => {
    await expect(service.resetPassword("user@example.com")).resolves.toMatch(
      /^reset-/,
    );
  });

  it("無効なメールアドレスでエラーをスローする", async () => {
    await expect(service.resetPassword("invalid")).rejects.toThrow(
      "有効なユーザー",
    );
  });
});
