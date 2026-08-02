/** claw-gov v7.2.0 — Enforcer Shared Types */
export type AgentRole = "Friday" | "Jarvis" | "Edith" | "Peter";
export interface EnforcementResult {
    enforced: boolean;
    allowed: boolean;
    actualExecutor?: AgentRole;
    expectedExecutor?: AgentRole;
    reason: string;
    blocked: boolean;
}
export interface GateDocument {
    approvedBy: AgentRole;
    signatureValid: boolean;
    timestampValid: boolean;
    timestamp: Date;
    content: string;
}
export interface CommitInterceptResult {
    allowed: boolean;
    committer: AgentRole;
    pipelineId: string;
    reason: string;
    edithApproved: boolean;
}
export interface TestEnforcementInput {
    pipelineId: string;
    gateDocumentPath: string;
    claimedExecutor: AgentRole;
}
export interface ReleaseEnforcementInput {
    pipelineId: string;
    gateDocumentPath: string;
    claimedApprover: AgentRole;
}
export interface CommitInterceptInput {
    pipelineId: string;
    committer: AgentRole;
    message: string;
}
