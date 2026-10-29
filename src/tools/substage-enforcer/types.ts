/** claw-gov v6.1.0 - SubStage Enforcer Types */
/** v7.5.0: Unified AgentRole naming (aligned with DevClaw v9.0.0-rc.8 taxonomy) */
/** v7.7.0: + Releaser (devclaw ADR-008 canonical Role alignment, T43a) */
export type AgentRole = "ArchitectAgent" | "CodeAgent" | "TestAgent" | "ProductOwner" | "Releaser" | "System";

/** v7.5.0: Legacy role name aliases for backward compatibility.
 *  v7.8.1: lowercase executor aliases (devclaw SubStageRegistry face) + `test`. */
export const ROLE_ALIASES: Record<string, AgentRole> = {
  "Friday": "ArchitectAgent",
  "Jarvis": "CodeAgent",
  "Edith": "TestAgent",
  "Peter": "ProductOwner",
  "Karen": "Releaser",
  "System": "System",
  friday: "ArchitectAgent",
  jarvis: "CodeAgent",
  edith: "TestAgent",
  test: "TestAgent",
  peter: "ProductOwner",
  karen: "Releaser",
  system: "System",
};

const CANONICAL_ROLE_BY_LOWER: Record<string, AgentRole> = {
  architectagent: "ArchitectAgent",
  codeagent: "CodeAgent",
  testagent: "TestAgent",
  productowner: "ProductOwner",
  releaser: "Releaser",
  system: "System",
};

/** v7.5.0: Resolve legacy role name to unified AgentRole.
 *  v7.8.1: case-insensitive (Friday/FRIDAY/friday; canonical names too). */
export function resolveRole(role: string): AgentRole {
  if (typeof role !== "string") return role as AgentRole;
  const trimmed = role.trim();
  const lower = trimmed.toLowerCase();
  return ROLE_ALIASES[trimmed] ?? ROLE_ALIASES[lower] ?? CANONICAL_ROLE_BY_LOWER[lower] ?? (trimmed as AgentRole);
}

export type SubStageOperation =
  // CODE Stage
  | "detailed-design" | "design-review" | "implementation" | "code-review" | "unit-test"
  // TEST Stage
  | "test-acceptance"
  // RELEASE Stage
  | "git-commit" | "release-approval";

export interface PermissionResult {
  allowed: boolean;
  operation: SubStageOperation;
  executor: AgentRole;
  reason: string;
  delegationHint?: string;
  requiredGate?: string;
}

export interface CompletionRecord {
  operation: SubStageOperation;
  executor: AgentRole;
  pipelineId: string;
  artifactPath: string;
  completedAt: string;
}
