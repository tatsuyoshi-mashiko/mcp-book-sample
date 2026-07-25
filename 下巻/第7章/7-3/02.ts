// 出典: Articles/下巻/第７章/7-3.md:143

import * as fs from "node:fs";
import * as path from "node:path";

const OUTPUT_DIR = process.env.OUTPUT_DIR ?? "./generated-documents";
interface MeetingMinutesInput {
  transcript: string;
  attendees: string[];
  meetingTitle?: string;
  meetingDate?: string;
  meetingType?: string;
  absentees?: string[];
  nextMeeting?: string;
}
interface ActionItem {
  owner: string;
  task: string;
  dueDate?: string;
}
interface MeetingMinutes {
  title: string;
  date: string;
  attendees: string[];
  absentees: string[];
  agenda: string[];
  discussions: string[];
  decisions: string[];
  actionItems: ActionItem[];
  nextMeeting?: string;
}
async function analyzeTranscript(transcript: string, attendees: string[]) {
  const lines = transcript.split(/\r?\n/).filter(Boolean);
  return {
    inferredTitle: "会議議事録",
    agenda: lines.slice(0, 1),
    discussions: lines,
    decisions: lines.filter((line) => line.includes("決定")),
    actionItems: attendees
      .slice(0, 1)
      .map((owner) => ({ owner, task: "決定事項を実行する" })),
  };
}
function formatMeetingMinutes(
  minutes: MeetingMinutes,
  meetingType = "general",
): string {
  return `# ${minutes.title}\n\n- 日付: ${minutes.date}\n- 種別: ${meetingType}\n- 出席者: ${minutes.attendees.join(", ")}\n- 欠席者: ${minutes.absentees.join(", ") || "なし"}\n\n## 決定事項\n${minutes.decisions.map((item) => `- ${item}`).join("\n") || "- なし"}\n`;
}

// 議事録自動生成の核心部分
async function generateMeetingMinutes(
  input: MeetingMinutesInput,
): Promise<{ filePath: string; content: string }> {
  // 1. 書き起こしテキストをAIで解析（議題、発言者、決定事項、アクションアイテムを抽出）
  const analysis = await analyzeTranscript(input.transcript, input.attendees);

  // 2. 構造化データに変換
  const minutes: MeetingMinutes = {
    title: input.meetingTitle || analysis.inferredTitle,
    date: input.meetingDate || new Date().toISOString().slice(0, 10),
    attendees: input.attendees,
    agenda: analysis.agenda,
    discussions: analysis.discussions,
    decisions: analysis.decisions,
    actionItems: analysis.actionItems,
    absentees: input.absentees ?? [],
    nextMeeting: input.nextMeeting,
  };

  // 3. Markdown形式で議事録を生成（会議情報、議題、議事内容、決定事項、アクションアイテム表）
  const content = formatMeetingMinutes(minutes, input.meetingType);
  const filePath = path.join(
    OUTPUT_DIR,
    "minutes",
    `minutes_${minutes.date}.md`,
  );
  await fs.promises.mkdir(path.dirname(filePath), { recursive: true });
  await fs.promises.writeFile(filePath, content, "utf-8");
  return { filePath, content };
}

export { generateMeetingMinutes };
