/** claw-gov v7.2.0 — Git Commit Lock */

import type { AgentRole, EnforcementResult } from "../enforcers/types";
import type { GitCommitInterceptResult } from "./types";

export class GitCommitLock {
  private violations: string[] = [];
  private edithApprovals: Set<string> = new Set();

  async interceptCommit(params: {
    pipelineId: string;
    committer: AgentRole;
    message: string;
  }): Promise<GitCommitInterceptResult> {
    // 1. Check committer is Friday
    if (params.committer !== "ArchitectAgent") {
      const msg = `Git commit requires Friday as committer, got ${params.committer}`;
      this.violations.push(msg);
      return {
        allowed: false,
        committer: params.committer,
        pipelineId: params.pipelineId,
        reason: msg,
        edithApprovalExists: this.edithApprovals.has(params.pipelineId),
      };
    }

    // 2. Check Edith approval exists
    if (!this.edithApprovals.has(params.pipelineId)) {
      const msg = `Git commit blocked: Edith has not approved TEST Stage for pipeline ${params.pipelineId}`;
      this.violations.push(msg);
      return {
        allowed: false,
        committer: params.committer,
        pipelineId: params.pipelineId,
        reason: msg,
        edithApprovalExists: false,
      };
    }

    return {
      allowed: true,
      committer: params.committer,
      pipelineId: params.pipelineId,
      reason: "Friday verified as committer, Edith approval confirmed",
      edithApprovalExists: true,
    };
  }

  recordEdithApproval(pipelineId: string): void {
    this.edithApprovals.add(pipelineId);
  }

  getViolations(): string[] {
    return [...this.violations];
  }

  reset(): void {
    this.violations = [];
    this.edithApprovals.clear();
  }
}
