// claw-gov v5.4.0 — Public API

// Constitution & Audit (v5.4.0)
export { parseConstitution, RuleValidator } from "./constitution.js";
export { AuditLog, AnomalyDetector, ComplianceChecker } from "./audit.js";
export type { Constitution, ConstitutionRule } from "./constitution.js";
export type { AnomalyAlert } from "./audit.js";

// Hooks (v5.3.0)
export {
  InputGuardrail,
  ActionValidator,
  InfoFlowControl,
  HumanLoop,
} from "./hooks.js";
export type {
  InputGuardResult,
  ActionValidationResult,
  InfoFlowResult,
  DataClassification,
  HumanLoopRequest,
  HumanLoopResult,
  ApprovalStatus,
} from "./hooks.js";

// Orchestrator
export { governAction, CognitiveGovernance } from "./cognitive_governance.js";

// Bridge utilities
export { governCheck, governTrace, createGovernance } from "./bridge.js";

// Individual layer check functions (backward compat)
export { checkIntentAlignment, IntentAlignment } from "./intent_alignment.js";
export { checkValueConstraints, ValueConstraints } from "./value_constraints.js";
export { checkSafetyBoundaries, SafetyBoundaries } from "./safety_boundaries.js";
export { checkLearningGovernance, LearningGovernance } from "./learning_governance.js";
export { checkSelfReflection, SelfReflection } from "./self_reflection.js";
export { checkEthicsCompliance, EthicsCompliance } from "./ethics_compliance.js";

// Models
export {
  createAction,
  createGovernanceResult,
  createIntent,
  createViolation,
} from "./models.js";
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
} from "./models.js";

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
} from "./config.js";
export type {
  IntentConfig,
  SafetyConfig,
  ValueConfig,
  LearningGovernanceConfig,
  ReflectionConfig,
  EthicsConfig,
  Phase3Config,
  GovernanceConfig,
} from "./config.js";
