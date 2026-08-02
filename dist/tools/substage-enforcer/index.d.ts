/** claw-gov v6.1.0 — SubStage Enforcer Tool */
import type { SubStageOperation, AgentRole, PermissionResult, CompletionRecord } from "./types";
export type { SubStageOperation, AgentRole, PermissionResult, CompletionRecord } from "./types";
export { SUBSTAGE_RULES, getRule } from "./rules";
export { validatePermission } from "./validator";
export declare class SubStageEnforcer {
    private completions;
    checkPermission(params: {
        operation: SubStageOperation;
        executor: AgentRole;
        pipelineId: string;
    }): Promise<PermissionResult>;
    recordCompletion(params: {
        operation: SubStageOperation;
        executor: AgentRole;
        pipelineId: string;
        artifactPath: string;
    }): Promise<void>;
    isSubStageComplete(operation: SubStageOperation, pipelineId: string): boolean;
    getRequiredGate(operation: SubStageOperation): string | undefined;
    getCompletionHistory(): CompletionRecord[];
    reset(): void;
}
