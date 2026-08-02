/** claw-gov v7.2.0 — Git Commit Lock */
import type { AgentRole } from "../enforcers/types";
import type { GitCommitInterceptResult } from "./types";
export declare class GitCommitLock {
    private violations;
    private edithApprovals;
    interceptCommit(params: {
        pipelineId: string;
        committer: AgentRole;
        message: string;
    }): Promise<GitCommitInterceptResult>;
    recordEdithApproval(pipelineId: string): void;
    getViolations(): string[];
    reset(): void;
}
