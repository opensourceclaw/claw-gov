export { PermissionMatrix } from "./permission-matrix";
export { PermissionHotReloader } from "./hot-reloader";
export { PermissionEditor } from "./permission-editor";
export { ChangeAudit } from "./change-audit";
export { EscalationManager } from "./escalation";
export { DelegationLedger } from "./delegation-ledger";
export { resolveRepoIdentity } from "./repo-identity";
export {
  AGENT_ROLES,
  DELEGATION_ACTION,
  DELEGATION_BOUNDARY,
  DEFAULT_DELEGATION_RULES,
  GOVERNANCE_HARD_EXCLUDE_SPAWN_TARGETS,
  SPAWN_RESOURCE_PREFIX,
  canonicalAgentRole,
  isHardExcludedSpawnTarget,
  spawnTargetOf,
} from "./delegation-policy";
export type { PermissionRule, PermissionConfig, PermissionChange, EscalationToken, PermissionView, ValidationResult } from "./types";
export type { DelegationRecord, DelegationRecordInput, DelegationQuery, DelegationRecordOptions } from "./delegation-ledger";
export type { RepoIdentityResult } from "./repo-identity";
