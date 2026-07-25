// 出典: Articles/下巻/第８章/8-1.md:109

// 権限定義
interface Permission {
  resource: string;
  actions: ("read" | "write" | "execute")[];
  conditions?: {
    timeRange?: { start: string; end: string };
    ipRange?: string[];
    dataClassification?: ("public" | "internal" | "confidential")[];
  };
}

interface UserContext {
  userId: string;
  roles: string[];
  permissions: Permission[];
  sessionId: string;
}

function evaluateConditions(
  conditions: NonNullable<Permission["conditions"]>,
): boolean {
  if (conditions.timeRange) {
    const now = new Date();
    const current = now.toTimeString().slice(0, 5);
    if (
      current < conditions.timeRange.start ||
      current > conditions.timeRange.end
    )
      return false;
  }
  const currentClassification = process.env.DATA_CLASSIFICATION as
    | "public"
    | "internal"
    | "confidential"
    | undefined;
  if (
    conditions.dataClassification &&
    currentClassification &&
    !conditions.dataClassification.includes(currentClassification)
  )
    return false;
  const currentIp = process.env.CLIENT_IP;
  if (
    conditions.ipRange &&
    currentIp &&
    !conditions.ipRange.includes(currentIp)
  )
    return false;
  return true;
}

// 権限チェック関数
function checkPermission(
  userContext: UserContext,
  resource: string,
  action: "read" | "write" | "execute",
): boolean {
  const permission = userContext.permissions.find(
    (p) => p.resource === resource || p.resource === "*",
  );
  if (!permission || !permission.actions.includes(action)) {
    return false;
  }
  // 条件チェック（時間帯、IPアドレスなど）
  if (permission.conditions) {
    return evaluateConditions(permission.conditions);
  }
  return true;
}

export { checkPermission };
