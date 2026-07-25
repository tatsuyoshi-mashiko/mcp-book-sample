// 出典: Articles/下巻/第４章/4-5.md:449

export function createContextualHelpPrompt(
  currentFile: string,
  cursorLine: number,
  projectType: string,
) {
  // プロジェクトタイプに応じてプロンプトを調整
  let additionalContext = "";
  switch (projectType) {
    case "react":
      additionalContext =
        "Reactのベストプラクティス（Hooks、コンポーネント設計）を考慮してください。";
      break;
    case "nodejs":
      additionalContext =
        "Node.jsのイディオム（非同期処理、エラーハンドリング）を考慮してください。";
      break;
    case "python":
      additionalContext =
        "PEP8スタイルガイドとPythonのイディオムを考慮してください。";
      break;
    default:
      additionalContext =
        "一般的なプログラミングのベストプラクティスを考慮してください。";
  }

  return {
    description: "コンテキストに基づくヘルプ",
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `現在編集中のファイルについてヘルプをお願いします。

ファイル: ${currentFile}
カーソル位置: ${cursorLine}行目

${additionalContext}

このコードについて、以下の観点でアドバイスをください：
1. 現在の行で何をしようとしているかの推測
2. 次に書くべきコードの提案
3. 潜在的な問題点の指摘`,
        },
      },
    ],
  };
}
