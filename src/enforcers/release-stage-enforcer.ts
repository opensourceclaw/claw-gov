/** claw-gov v7.2.0 — RELEASE Stage Enforcer */

import * as fs from "fs";
import type { AgentRole, EnforcementResult, ReleaseEnforcementInput } from "./types";

export class ReleaseStageEnforcer {
  private violations: string[] = [];
  private locked = false;

  async enforceReleaseApproval(input: ReleaseEnforcementInput): Promise<EnforcementResult> {
    // 1. Verify approver is Peter
    if (input.claimedApprover !== "ProductOwner") {
      const msg = `RELEASE Stage release-approval requires Peter as approver, got ${input.claimedApprover}`;
      this.violations.push(msg);
      return {
        enforced: true,
        allowed: false,
        actualExecutor: input.claimedApprover,
        expectedExecutor: "ProductOwner",
        reason: msg,
        blocked: true,
      };
    }

    // 2. Verify gate document and approval signature
    try {
      if (!fs.existsSync(input.gateDocumentPath)) {
        return {
          enforced: true,
          allowed: false,
          reason: `RELEASE gate document not found: ${input.gateDocumentPath}`,
          blocked: true,
        };
      }

      const content = fs.readFileSync(input.gateDocumentPath, "utf-8");

      // Verify Peter as approver
      const approvalMatch = content.match(/\*\*?Approved\s+[Bb]y\*\*?:\s*(\w+)/i)
        || content.match(/Approved by:\s*(\w+)/i);
      const approver = approvalMatch?.[1];

      if (!approver || approver.toLowerCase() !== "peter") {
        const msg = `RELEASE gate approver is "${approver ?? "unknown"}", expected "ProductOwner"`;
        this.violations.push(msg);
        return {
          enforced: true,
          allowed: false,
          actualExecutor: (approver as AgentRole) ?? undefined,
          expectedExecutor: "ProductOwner",
          reason: msg,
          blocked: true,
        };
      }

      // Verify signature timestamp
      const hasTimestamp = /\d{4}-\d{2}-\d{2}/.test(content);
      if (!hasTimestamp) {
        return {
          enforced: true,
          allowed: false,
          reason: "RELEASE gate document missing approval timestamp",
          blocked: true,
        };
      }
    } catch (e) {
      return {
        enforced: true,
        allowed: false,
        reason: `Failed to read gate document: ${e}`,
        blocked: true,
      };
    }

    // 3. Lock GitHub API access
    this.locked = true;

    return {
      enforced: true,
      allowed: true,
      actualExecutor: "ProductOwner",
      expectedExecutor: "ProductOwner",
      reason: "Peter verified as RELEASE Stage approver. GitHub API access locked.",
      blocked: false,
    };
  }

  isLocked(): boolean {
    return this.locked;
  }

  getViolations(): string[] {
    return [...this.violations];
  }

  reset(): void {
    this.violations = [];
    this.locked = false;
  }
}
