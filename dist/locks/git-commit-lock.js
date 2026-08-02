"use strict";
/** claw-gov v7.2.0 — Git Commit Lock */
Object.defineProperty(exports, "__esModule", { value: true });
exports.GitCommitLock = void 0;
class GitCommitLock {
    violations = [];
    edithApprovals = new Set();
    async interceptCommit(params) {
        // 1. Check committer is Friday
        if (params.committer !== "Friday") {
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
    recordEdithApproval(pipelineId) {
        this.edithApprovals.add(pipelineId);
    }
    getViolations() {
        return [...this.violations];
    }
    reset() {
        this.violations = [];
        this.edithApprovals.clear();
    }
}
exports.GitCommitLock = GitCommitLock;
