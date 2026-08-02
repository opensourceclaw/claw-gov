/** claw-gov v6.1.0 — SubStage Enforcer Tool */

import { validatePermission } from "./validator";
import { getRule } from "./rules";
import type { SubStageOperation, AgentRole, PermissionResult, CompletionRecord } from "./types";

export type { SubStageOperation, AgentRole, PermissionResult, CompletionRecord } from "./types";
export { SUBSTAGE_RULES, getRule } from "./rules";
export { validatePermission } from "./validator";

export class SubStageEnforcer {
  private completions: CompletionRecord[] = [];

  async checkPermission(params: {
    operation: SubStageOperation;
    executor: AgentRole;
    pipelineId: string;
  }): Promise<PermissionResult> {
    return validatePermission(params.operation, params.executor);
  }

  async recordCompletion(params: {
    operation: SubStageOperation;
    executor: AgentRole;
    pipelineId: string;
    artifactPath: string;
  }): Promise<void> {
    const rule = getRule(params.operation);

    // Verify executor is allowed before recording
    const perm = validatePermission(params.operation, params.executor);
    if (!perm.allowed) {
      throw new Error(`Cannot record completion: ${perm.reason}`);
    }

    this.completions.push({
      operation: params.operation,
      executor: params.executor,
      pipelineId: params.pipelineId,
      artifactPath: params.artifactPath,
      completedAt: new Date().toISOString(),
    });
  }

  isSubStageComplete(operation: SubStageOperation, pipelineId: string): boolean {
    return this.completions.some(
      (c) => c.operation === operation && c.pipelineId === pipelineId,
    );
  }

  getRequiredGate(operation: SubStageOperation): string | undefined {
    return getRule(operation)?.requiresGate;
  }

  getCompletionHistory(): CompletionRecord[] {
    return [...this.completions];
  }

  reset(): void {
    this.completions = [];
  }
}
