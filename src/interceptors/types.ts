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

export const SUBSTAGE_ARTIFACT_PATTERNS: Array<{ pattern: RegExp; operation: SubStageOperation }> = [
  { pattern: /detailed-design/i, operation: "detailed-design" },
  { pattern: /design-review/i, operation: "design-review" },
  { pattern: /implementation/i, operation: "implementation" },
  { pattern: /code-review/i, operation: "code-review" },
  { pattern: /unit-test/i, operation: "unit-test" },
  { pattern: /test-acceptance|acceptance-test/i, operation: "test-acceptance" },
  { pattern: /git-commit/i, operation: "git-commit" },
  { pattern: /release-approval/i, operation: "release-approval" },
];
