/** claw-gov v6.1.0 — File Write Interceptor */

import { validatePermission } from "../tools/substage-enforcer/validator";
import { SUBSTAGE_ARTIFACT_PATTERNS, type WriteInterceptResult, type ViolationLog } from "./types";
import type { AgentRole } from "../tools/substage-enforcer/types";

export class FileWriteInterceptor {
  private violations: ViolationLog[] = [];

  intercept(filePath: string, writer: AgentRole): WriteInterceptResult {
    const normalizedPath = filePath.toLowerCase();

    for (const { pattern, operation } of SUBSTAGE_ARTIFACT_PATTERNS) {
      if (pattern.test(normalizedPath)) {
        const perm = validatePermission(operation, writer);

        if (!perm.allowed) {
          this.violations.push({
            timestamp: new Date().toISOString(),
            path: filePath,
            writer,
            reason: perm.reason,
          });

          return {
            allowed: false,
            path: filePath,
            reason: `Blocked: ${perm.reason}. ${perm.delegationHint ?? ""}`,
            matchedArtifact: operation,
            expectedExecutor: (perm.reason.match(/by (\w+)/)?.[1] ?? undefined) as AgentRole | undefined,
          };
        }

        return {
          allowed: true,
          path: filePath,
          reason: `${writer} is authorized for ${operation}`,
          matchedArtifact: operation,
        };
      }
    }

    // No pattern matched — allow
    return { allowed: true, path: filePath, reason: "No SubStage artifact pattern matched" };
  }

  getViolations(): ViolationLog[] {
    return [...this.violations];
  }

  getViolationCount(): number {
    return this.violations.length;
  }

  reset(): void {
    this.violations = [];
  }
}
