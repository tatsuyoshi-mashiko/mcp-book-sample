// 出典: Articles/下巻/第４章/4-6.md:174

export function reportToStderr(requestId: string, error: Error): void {
  console.error("Server started");
  console.error("Processing request:", requestId);
  console.error("Error occurred:", error.message);
}

// 間違った方法：console.log は使用禁止
// console.log('This will break MCP protocol!');
