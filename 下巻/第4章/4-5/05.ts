// 出典: Articles/下巻/第４章/4-5.md:297

async function readConfigFile(): Promise<string> {
  return JSON.stringify({ logLevel: "info" }, null, 2);
}

export async function createAnalyzeConfigPrompt() {
  // 設定ファイルをリソースとして取得
  const configContent = await readConfigFile();

  return {
    description: "設定ファイルの分析",
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: "添付の設定ファイルを分析し、潜在的な問題点や最適化の提案をしてください。",
        },
      },
      {
        role: "user",
        content: {
          type: "resource",
          resource: {
            uri: "config://app/settings",
            mimeType: "application/json",
            text: configContent,
          },
        },
      },
    ],
  };
}
