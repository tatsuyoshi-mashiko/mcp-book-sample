// 出典: Articles/下巻/第４章/4-6.md:346

type LogLevel = "info" | "error";
function log(
  level: LogLevel,
  message: string,
  meta?: Record<string, unknown>,
): void {
  console.error(
    JSON.stringify({
      timestamp: new Date().toISOString(),
      level,
      message,
      ...meta,
    }),
  );
}

// 未処理のPromise rejectionをキャッチ
process.on("unhandledRejection", (reason, promise) => {
  log("error", "Unhandled Promise Rejection", {
    reason:
      reason instanceof Error
        ? {
            name: reason.name,
            message: reason.message,
            stack: reason.stack,
          }
        : String(reason),
  });
});

// 未処理の例外をキャッチ
process.on("uncaughtException", (error) => {
  log("error", "Uncaught Exception", {
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack,
    },
  });

  // クリーンアップ処理
  // 重大なエラーの場合はプロセスを終了
  process.exit(1);
});

// シグナルハンドラー
process.on("SIGTERM", () => {
  log("info", "Received SIGTERM, shutting down gracefully");
  // クリーンアップ処理
  process.exit(0);
});

process.on("SIGINT", () => {
  log("info", "Received SIGINT, shutting down gracefully");
  // クリーンアップ処理
  process.exit(0);
});
