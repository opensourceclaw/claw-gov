/** claw-gov v6.1.0 — Interceptor Types */
import type { SubStageOperation, AgentRole } from "../tools/substage-enforcer/types";
export interface WriteInterceptResult {
    allowed: boolean;
    path: string;
    reason: string;
    matchedArtifact?: SubStageOperation;
    expectedExecutor?: AgentRole;
}
export interface ViolationLog {
    timestamp: string;
    path: string;
    writer: string;
    reason: string;
}
export declare const SUBSTAGE_ARTIFACT_PATTERNS: Array<{
    pattern: RegExp;
    operation: SubStageOperation;
}>;
