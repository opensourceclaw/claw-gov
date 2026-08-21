/** claw-gov v6.1.0 - SubStage Enforcer Types */
/** v7.5.0: Unified AgentRole naming (aligned with DevClaw v9.0.0-rc.8 taxonomy) */
/** v7.7.0: + Releaser (devclaw ADR-008 canonical Role alignment, T43a) */
export type AgentRole = "ArchitectAgent" | "CodeAgent" | "TestAgent" | "ProductOwner" | "Releaser" | "System";

/** v7.5.0: Legacy role name aliases for backward compatibility */
export const ROLE_ALIASES: Record<string, AgentRole> = {
  "Friday": "ArchitectAgent",
  "Jarvis": "CodeAgent",
  "Edith": "TestAgent",
  "Peter": "ProductOwner",
  "Karen": "Releaser",
  "System": "System",
};

/** v7.5.0: Resolve legacy role name to unified AgentRole */
export function resolveRole(role: string): AgentRole {
  return ROLE_ALIASES[role] ?? (role as AgentRole);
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
