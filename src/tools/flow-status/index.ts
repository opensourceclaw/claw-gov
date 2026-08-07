/** claw-gov v7.3.0 — gov_flow_status tool */

import { FlowVisualizer } from "../../flow/visualizer";
import type { FlowStatus } from "../../flow/visualizer";

export interface FlowStatusInput {
  pipelineId: string;
  format?: "summary" | "full";
}

const flows = new FlowVisualizer();

export function gov_flow_status(input: FlowStatusInput, format: "json" | "markdown" = "json"): string | FlowStatus | null {
  const flow = flows.getFlowStatus(input.pipelineId);
  if (!flow) return null;
  if (format === "markdown") return flows.exportHistory(input.pipelineId, "markdown");
  return flow;
}

export function getFlowVisualizer(): FlowVisualizer { return flows; }
