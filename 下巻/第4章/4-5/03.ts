// 出典: Articles/下巻/第４章/4-5.md:208

interface Commit {
  date: string;
  message: string;
}
interface Issue {
  priority: string;
  title: string;
}

async function fetchProjectInfo(
  projectId: string,
): Promise<Record<string, string>> {
  return { projectId, status: "進行中" };
}
async function fetchRecentCommits(_projectId: string): Promise<Commit[]> {
  return [];
}
async function fetchOpenIssues(_projectId: string): Promise<Issue[]> {
  return [];
}

export async function createProjectSummary(projectId: string) {
  // リソースからプロジェクト情報を取得
  const projectInfo = await fetchProjectInfo(projectId);
  const recentCommits = await fetchRecentCommits(projectId);
  const openIssues = await fetchOpenIssues(projectId);

  return {
    description: "プロジェクトサマリーの生成",
    messages: [
      {
        role: "user",
        content: {
          type: "text",
          text: `以下のプロジェクト情報を基に、経営層向けのサマリーレポートを作成してください。

## プロジェクト基本情報
${JSON.stringify(projectInfo, null, 2)}

## 直近のコミット履歴
${recentCommits.map((c) => `- ${c.date}: ${c.message}`).join("\n")}

## オープンな課題
${openIssues.map((i) => `- [${i.priority}] ${i.title}`).join("\n")}

## 出力形式
1. エグゼクティブサマリー（3行以内）
2. 進捗状況
3. 主要な課題と対策
4. 次週の予定`,
        },
      },
    ],
  };
}
