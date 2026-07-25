// 出典: Articles/下巻/第４章/4-6.md:318

function log(
  level: string,
  message: string,
  meta: Record<string, unknown>,
): void {
  console.error(JSON.stringify({ level, message, ...meta }));
}

const SENSITIVE_KEYS = [
  "password",
  "secret",
  "token",
  "apiKey",
  "authorization",
  "creditCard",
];

function maskSensitiveData(data: unknown): unknown {
  if (typeof data !== "object" || data === null) return data;
  if (Array.isArray(data)) return data.map(maskSensitiveData);

  const masked: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    const isSensitive = SENSITIVE_KEYS.some((k) =>
      key.toLowerCase().includes(k.toLowerCase()),
    );
    masked[key] =
      isSensitive && typeof value === "string"
        ? "***REDACTED***"
        : maskSensitiveData(value);
  }
  return masked;
}

const requestData = {
  userId: "user123",
  password: "secret",
  apiKey: "key-123",
};
log("info", "Processing request", { data: maskSensitiveData(requestData) });

export { maskSensitiveData };
