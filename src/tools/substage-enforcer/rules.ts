/** claw-gov v6.1.0 — SubStage Execution Rules */

import type { SubStageOperation, AgentRole } from "./types";

export interface SubStageRule {
  operation: SubStageOperation;
  allowedExecutor: AgentRole;
  requiresGate?: string;
  requiresSubStage?: SubStageOperation;
  delegationTarget?: AgentRole;
}

export const SUBSTAGE_RULES: SubStageRule[] = [
  // CODE Stage
  { operation: "detailed-design",  allowedExecutor: "Jarvis", requiresGate: "plan-approval-gate" },
  { operation: "design-review",    allowedExecutor: "Friday", requiresSubStage: "detailed-design", delegationTarget: "Friday" },
  { operation: "implementation",   allowedExecutor: "Jarvis", requiresSubStage: "design-review" },
  { operation: "code-review",      allowedExecutor: "Friday", requiresSubStage: "implementation", delegationTarget: "Friday" },
  { operation: "unit-test",        allowedExecutor: "Jarvis", requiresSubStage: "code-review" },
  // TEST Stage
  { operation: "test-acceptance",  allowedExecutor: "Edith",  requiresGate: "build-gate", delegationTarget: "Edith" },
  // RELEASE Stage
  { operation: "git-commit",       allowedExecutor: "Friday", requiresSubStage: "test-acceptance", delegationTarget: "Friday" },
  { operation: "release-approval", allowedExecutor: "Peter",  requiresSubStage: "git-commit", delegationTarget: "Peter" },
];

export function getRule(operation: SubStageOperation): SubStageRule | undefined {
  return SUBSTAGE_RULES.find((r) => r.operation === operation);
}
