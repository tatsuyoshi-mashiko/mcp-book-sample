// 出典: Articles/下巻/第８章/8-4.md:78

export interface AuditLogEntry {
  id: string; // ログエントリーの一意識別子
  timestamp: string; // ISO 8601形式のタイムスタンプ
  version: string; // ログスキーマのバージョン

  actor: {
    type: "user" | "system" | "service";
    id: string;
    name?: string;
    roles: string[];
    sessionId: string;
    ipAddress: string;
  };

  action: {
    type: "tool_call" | "resource_read" | "resource_write" | "auth" | "admin";
    name: string;
    status: "success" | "failure" | "denied";
    errorCode?: string;
    errorMessage?: string;
  };

  resource: {
    type: string;
    uri: string;
    classification?: "public" | "internal" | "confidential" | "secret";
  };

  details: {
    input?: Record<string, unknown>; // サニタイズ済み入力
    output?: Record<string, unknown>; // サニタイズ済み出力
    duration?: number;
    tokensUsed?: number;
    modelId?: string;
  };

  metadata: {
    correlationId: string;
    environment: string;
    serverInstance: string;
    tags?: string[];
  };
}
