// 出典: Articles/下巻/第８章/8-4.md:216

interface ProcessingTrace {
  traceId: string;
  timestamp: string;
  steps: ProcessingStep[];
  finalOutput: unknown;
  metadata: { modelId: string; totalDuration: number; tokenCount: number };
}

interface ProcessingStep {
  stepNumber: number;
  type:
    | "prompt_construction"
    | "model_inference"
    | "tool_call"
    | "resource_access"
    | "output_processing";
  description: string;
  input: unknown;
  output: unknown;
  duration: number;
  reasoning?: string; // AIがなぜその判断をしたかの記録
}
