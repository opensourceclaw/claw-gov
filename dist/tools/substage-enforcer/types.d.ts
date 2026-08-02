/** claw-gov v6.1.0 — SubStage Enforcer Types */
export type AgentRole = "Friday" | "Jarvis" | "Edith" | "Peter";
export type SubStageOperation = "detailed-design" | "design-review" | "implementation" | "code-review" | "unit-test" | "test-acceptance" | "git-commit" | "release-approval";
export interface PermissionResult {
    allowed: boolean;
    operation: SubStageOperation;
    executor: AgentRole;
    reason: string;
    delegationHint?: string;
    requiredGate?: string;
}
export interface CompletionRecord {
    operation: SubStageOperation;
    executor: AgentRole;
    pipelineId: string;
    artifactPath: string;
    completedAt: string;
}
