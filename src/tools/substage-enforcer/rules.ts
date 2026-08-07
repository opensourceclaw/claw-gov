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
  { operation: "detailed-design",  allowedExecutor: "CodeAgent", requiresGate: "plan-approval-gate" },
  { operation: "design-review",    allowedExecutor: "ArchitectAgent", requiresSubStage: "detailed-design", delegationTarget: "ArchitectAgent" },
  { operation: "implementation",   allowedExecutor: "CodeAgent", requiresSubStage: "design-review" },
  { operation: "code-review",      allowedExecutor: "ArchitectAgent", requiresSubStage: "implementation", delegationTarget: "ArchitectAgent" },
  { operation: "unit-test",        allowedExecutor: "CodeAgent", requiresSubStage: "code-review" },
  // TEST Stage
  { operation: "test-acceptance",  allowedExecutor: "TestAgent",  requiresGate: "build-gate", delegationTarget: "TestAgent" },
  // RELEASE Stage
  { operation: "git-commit",       allowedExecutor: "ArchitectAgent", requiresSubStage: "test-acceptance", delegationTarget: "ArchitectAgent" },
  { operation: "release-approval", allowedExecutor: "ProductOwner",  requiresSubStage: "git-commit", delegationTarget: "ProductOwner" },
];

export function getRule(operation: SubStageOperation): SubStageRule | undefined {
  return SUBSTAGE_RULES.find((r) => r.operation === operation);
}
