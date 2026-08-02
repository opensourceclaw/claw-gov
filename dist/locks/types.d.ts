/** claw-gov v7.2.0 — Git Commit Lock Types */
import type { AgentRole } from "../enforcers/types";
export interface GitCommitInterceptResult {
    allowed: boolean;
    committer: AgentRole;
    pipelineId: string;
    reason: string;
    edithApprovalExists: boolean;
}
