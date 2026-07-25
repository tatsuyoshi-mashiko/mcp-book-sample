// 出典: Articles/下巻/第４章/4-5.md:253

export function createInteractiveDebuggingPrompt(errorLog: string) {
  return {
    description: "インタラクティブデバッグセッション",
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `デバッグを手伝ってください。以下のエラーログがあります：

\`\`\`
${errorLog}
\`\`\``,
        },
      },
      {
        role: "assistant",
        content: {
          type: "text",
          text: `エラーログを確認しました。いくつか質問させてください：

1. このエラーが発生した時、どのような操作をしていましたか？
2. 最近コードに変更を加えましたか？
3. 開発環境と本番環境のどちらで発生していますか？

これらの情報を教えていただければ、より正確な分析ができます。`,
        },
      },
    ],
  };
}
