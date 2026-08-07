/** claw-gov v7.3.0 — Approval Flow Visualization */

export interface StageState {
  stage: string;
  status: "pending" | "active" | "completed";
  subStages: Array<{ name: string; executor: string; status: string }>;
  gates: Array<{ name: string; status: string }>;
  startedAt?: string;
  completedAt?: string;
}

export interface GateEvent {
  gate: string;
  status: string;
  timestamp: string;
  details?: string;
}

export interface FlowStatus {
  pipelineId: string;
  version: string;
  currentStage: string;
  stages: StageState[];
  gateHistory: GateEvent[];
  exportedAt: string;
}

export class FlowVisualizer {
  private pipelines: Map<string, FlowStatus> = new Map();

  createFlow(pipelineId: string, version: string, stages: StageState[]): FlowStatus {
    const flow: FlowStatus = {
      pipelineId, version, currentStage: stages[0]?.stage ?? "PLAN",
      stages, gateHistory: [], exportedAt: new Date().toISOString(),
    };
    this.pipelines.set(pipelineId, flow);
    return flow;
  }

  getFlowStatus(pipelineId: string): FlowStatus | null {
    return this.pipelines.get(pipelineId) ?? null;
  }

  recordGate(pipelineId: string, gate: string, status: string, details?: string): void {
    const flow = this.pipelines.get(pipelineId);
    if (!flow) return;
    flow.gateHistory.push({
      gate, status, timestamp: new Date().toISOString(), details,
    });
  }

  advanceStage(pipelineId: string, nextStage: string): void {
    const flow = this.pipelines.get(pipelineId);
    if (!flow) return;
    const currentIdx = flow.stages.findIndex(s => s.stage === flow.currentStage);
    if (currentIdx >= 0) flow.stages[currentIdx].status = "completed";
    const next = flow.stages.find(s => s.stage === nextStage);
    if (next) { next.status = "active"; flow.currentStage = nextStage; }
  }

  exportHistory(pipelineId: string, format: "json" | "markdown" = "json"): string | null {
    const flow = this.pipelines.get(pipelineId);
    if (!flow) return null;
    if (format === "json") return JSON.stringify({ stages: flow.stages, gateHistory: flow.gateHistory }, null, 2);
    return [
      `# Pipeline: ${pipelineId}`,
      `**Version**: ${flow.version} | **Stage**: ${flow.currentStage}`,
      "",
      "## Gate History",
      ...flow.gateHistory.map(g => `- \`${g.timestamp}\` **${g.gate}** → ${g.status} ${g.details ?? ""}`),
    ].join("\n");
  }
}
