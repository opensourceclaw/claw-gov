/** claw-gov v7.2.0 — TEST Stage Enforcer */

import * as fs from "fs";
import type { AgentRole, EnforcementResult, TestEnforcementInput } from "./types";

export class TestStageEnforcer {
  private violations: string[] = [];

  async enforceTestExecutor(input: TestEnforcementInput): Promise<EnforcementResult> {
    // 1. Verify executor is Edith
    if (input.claimedExecutor !== "TestAgent") {
      const msg = `TEST Stage test-acceptance requires Edith as executor, got ${input.claimedExecutor}`;
      this.violations.push(msg);
      return {
        enforced: true,
        allowed: false,
        actualExecutor: input.claimedExecutor,
        expectedExecutor: "TestAgent",
        reason: msg,
        blocked: true,
      };
    }

    // 2. Verify gate document exists and is authored by Edith
    try {
      if (!fs.existsSync(input.gateDocumentPath)) {
        return {
          enforced: true,
          allowed: false,
          actualExecutor: input.claimedExecutor,
          expectedExecutor: "TestAgent",
          reason: `TEST gate document not found: ${input.gateDocumentPath}`,
          blocked: true,
        };
      }

      const content = fs.readFileSync(input.gateDocumentPath, "utf-8");
      const authorMatch = content.match(/\*\*?Author\*\*?:\s*(\w+)/i) || content.match(/From:\s*(\w+)/i);
      const author = authorMatch?.[1];

      if (!author || author.toLowerCase() !== "edith") {
        const msg = `TEST gate document author is "${author ?? "unknown"}", expected "TestAgent"`;
        this.violations.push(msg);
        return {
          enforced: true,
          allowed: false,
          actualExecutor: input.claimedExecutor,
          expectedExecutor: "TestAgent",
          reason: msg,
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

    return {
      enforced: true,
      allowed: true,
      actualExecutor: "TestAgent",
      expectedExecutor: "TestAgent",
      reason: "Edith verified as TEST Stage executor",
      blocked: false,
    };
  }

  getViolations(): string[] {
    return [...this.violations];
  }

  reset(): void {
    this.violations = [];
  }
}
