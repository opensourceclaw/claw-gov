// claw-gov v7.0.0 — Public API

// Constitution & Audit (v5.4.0)
export { parseConstitution, RuleValidator } from "./constitution";
export { AuditLog, AnomalyDetector, ComplianceChecker } from "./audit";
export type { Constitution, ConstitutionRule } from "./constitution";
export type { AnomalyAlert } from "./audit";

// Hooks (v5.3.0)
export {
  InputGuardrail,
  ActionValidator,
  InfoFlowControl,
  HumanLoop,
} from "./hooks";
export type {
  InputGuardResult,
  ActionValidationResult,
  InfoFlowResult,
  DataClassification,
  HumanLoopRequest,
  HumanLoopResult,
  ApprovalStatus,
} from "./hooks";

// Orchestrator
export { governAction, CognitiveGovernance } from "./cognitive_governance";

// Bridge utilities
export { governCheck, governTrace, createGovernance } from "./bridge";

// Individual layer check functions (backward compat)
export { checkIntentAlignment, IntentAlignment } from "./intent_alignment";
export { checkValueConstraints, ValueConstraints } from "./value_constraints";
export { checkSafetyBoundaries, SafetyBoundaries } from "./safety_boundaries";
export { checkLearningGovernance, LearningGovernance } from "./learning_governance";
export { checkSelfReflection, SelfReflection } from "./self_reflection";
export { checkEthicsCompliance, EthicsCompliance } from "./ethics_compliance";

// Models
export {
  createAction,
  createGovernanceResult,
  createIntent,
  createViolation,
} from "./models";
export type {
  // Core
  Action,
  Intent,
  GovernanceResult,
  ValidationResult,
  ActionType,
  RiskLevel,
  // Context
  GovernanceContext,
  // L1
  AlignedIntent,
  SovereigntyCheck,
  // L2
  ValueEvaluationResult,
  ValueConflict,
  ConflictResolution,
  // L3
  SafetyResult,
  ConstrainedAction,
  Violation,
  SafetyMetrics,
  // L4
  FeedbackRecord,
  LearningState,
  LearningAdjustment,
  // L5
  BehaviorLog,
  PerformanceAssessment,
  CapabilityReport,
  Anomaly,
  ReflectionMetrics,
  // L6
  EthicalRule,
  ComplianceResult,
  AuditEntry,
  EnforcedAction,
  // Phase 3
  ExecutionResult,
  EvolutionSignal,
  Trajectory,
  // Orchestrator
  GovernanceMetrics,
} from "./models";

// Config
export {
  defaultGovernanceConfig,
  defaultIntentConfig,
  defaultSafetyConfig,
  defaultValueConfig,
  defaultLearningConfig,
  defaultReflectionConfig,
  defaultEthicsConfig,
  defaultPhase3Config,
} from "./config";
export type {
  IntentConfig,
  SafetyConfig,
  ValueConfig,
  LearningGovernanceConfig,
  ReflectionConfig,
  EthicsConfig,
  Phase3Config,
  GovernanceConfig,
} from "./config";

// v7.0.0: Capability Layer
export { GovernanceCapability } from "./capability/index";
export type {
  IGovernanceCapability,
  PermissionResult, AuditRecord, AuditResult,
} from "./capability/index";

// v7.3.0: Flow Visualization exports
export { FlowVisualizer } from "./flow/visualizer";
export type { FlowStatus, StageState, GateEvent } from "./flow/visualizer";

// v7.4.0: Automated Audit Reports
export { ReportGenerator, ReportExporter, ReportScheduler } from "./reports";
export type { AuditReport, ReportType, ReportParams, ReportSection, TrendAnalysis } from "./reports";

// v7.5.0: Dynamic Permissions
export { PermissionMatrix, PermissionHotReloader, PermissionEditor, ChangeAudit, EscalationManager } from "./permissions";
export type { PermissionRule, PermissionConfig, PermissionChange, EscalationToken, PermissionView, ValidationResult as PermissionValidationResult } from "./permissions";
export { ROLE_ALIASES, resolveRole } from "./tools/substage-enforcer/types";

// v7.6.0: enforcer/lock type exports (for devclaw stubs re-export)
export type { AgentRole, EnforcementResult, TestEnforcementInput, ReleaseEnforcementInput } from "./enforcers/types";
export type { GitCommitInterceptResult } from "./locks/types";

// v7.8.0: Spawn Gate (delegation dimension)
export { evaluateSpawn, SpawnInterceptor } from "./interceptors/spawn-interceptor";
export type { SpawnDecision, SpawnScope, SpawnScopeInput, SpawnInterceptorOptions } from "./interceptors/spawn-interceptor";
export {
  DelegationLedger,
  resolveRepoIdentity,
  AGENT_ROLES,
  DELEGATION_ACTION,
  DELEGATION_BOUNDARY,
  DEFAULT_DELEGATION_RULES,
  GOVERNANCE_HARD_EXCLUDE_SPAWN_TARGETS,
  SPAWN_RESOURCE_PREFIX,
  canonicalAgentRole,
  isHardExcludedSpawnTarget,
  spawnTargetOf,
} from "./permissions";
export type { DelegationRecord, DelegationRecordInput, DelegationQuery, DelegationRecordOptions, RepoIdentityResult } from "./permissions";
