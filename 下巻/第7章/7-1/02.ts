// 出典: Articles/下巻/第７章/7-1.md:140

// ボトルネック検出ツールの実装
interface ProcessData {
  caseCount: number;
  processingTimes: number[];
  waitingTimes: number[];
}
interface Bottleneck {
  activity: string;
  type: string;
  impact: number;
}
interface BottleneckAnalysis {
  processId: string;
  analysisTimestamp: string;
  totalCasesAnalyzed: number;
  bottlenecks: Bottleneck[];
  recommendations: string[];
}

async function getProcessData(_processId: string): Promise<ProcessData> {
  return {
    caseCount: 2_847,
    processingTimes: [1, 4, 6],
    waitingTimes: [2, 76, 24],
  };
}
function analyzeProcessingTime(data: ProcessData): Bottleneck[] {
  return [
    {
      activity: "経理確認",
      type: "processing_time",
      impact: Math.max(...data.processingTimes) / 10,
    },
  ];
}
function analyzeWaitingTime(data: ProcessData): Bottleneck[] {
  return [
    {
      activity: "部長承認待ち",
      type: "waiting_time",
      impact: Math.max(...data.waitingTimes) / 10,
    },
  ];
}
function analyzeResourceLoad(_data: ProcessData): Bottleneck[] {
  return [{ activity: "経理担当", type: "resource_load", impact: 0.65 }];
}
function analyzeRework(_data: ProcessData): Bottleneck[] {
  return [{ activity: "申請差戻し", type: "rework", impact: 0.42 }];
}
function generateRecommendations(items: Bottleneck[]): string[] {
  return items.map(
    (item) => `${item.activity}の${item.type}を改善してください`,
  );
}

async function detectBottlenecks(
  processId: string,
  analysisType: string,
): Promise<BottleneckAnalysis> {
  const processData = await getProcessData(processId);
  const bottlenecks: Bottleneck[] = [];

  // 分析タイプに応じて各種分析を実行
  if (analysisType === "all" || analysisType === "processing_time") {
    bottlenecks.push(...analyzeProcessingTime(processData));
  }
  if (analysisType === "all" || analysisType === "waiting_time") {
    bottlenecks.push(...analyzeWaitingTime(processData));
  }
  if (analysisType === "all" || analysisType === "resource_load")
    bottlenecks.push(...analyzeResourceLoad(processData));
  if (analysisType === "all" || analysisType === "rework")
    bottlenecks.push(...analyzeRework(processData));

  bottlenecks.sort((a, b) => b.impact - a.impact);

  return {
    processId,
    analysisTimestamp: new Date().toISOString(),
    totalCasesAnalyzed: processData.caseCount,
    bottlenecks,
    recommendations: generateRecommendations(bottlenecks),
  };
}

export { detectBottlenecks };
