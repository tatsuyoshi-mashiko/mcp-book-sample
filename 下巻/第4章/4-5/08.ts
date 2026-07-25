// 出典: Articles/下巻/第４章/4-5.md:400

export const prepareMeetingPrompt = {
  name: "prepare_meeting",
  description: "会議の準備資料と議題を整理します",
  arguments: [
    {
      name: "meeting_topic",
      description: "会議のメインテーマ",
      required: true,
    },
    {
      name: "attendees",
      description: "参加者のリスト（カンマ区切り）",
      required: true,
    },
    {
      name: "duration",
      description: "会議時間（分）",
      required: false,
    },
    {
      name: "previous_notes",
      description: "前回の議事録や関連資料",
      required: false,
    },
  ],
};
