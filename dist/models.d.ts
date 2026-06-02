export type ActionType = "query" | "create" | "modify" | "delete" | "execute" | "communicate";
export type RiskLevel = "low" | "medium" | "high" | "critical";
export interface Action {
    action_type: ActionType;
    target: string;
    parameters: Record<string, unknown>;
    context: Record<string, unknown> | null;
    timestamp: string;
}
export interface Intent {
    action_type: string;
    target: string;
    parameters: Record<string, unknown>;
    confidence: number;
    raw_input: string | null;
    timestamp: string;
    is_valid: boolean;
    violations: string[];
}
export interface GovernanceResult {
    approved: boolean;
    constraints_applied?: boolean;
    violations: string[];
    metadata: Record<string, unknown>;
    timestamp: string;
}
export interface ValidationResult {
    passed: boolean;
    violations: string[];
    risk: RiskLevel;
    reason: string;
    level: number;
}
export interface GovernanceContext {
    memory_context?: Record<string, unknown>;
    user_preferences?: Record<string, unknown>;
    session_state?: Record<string, unknown>;
    constraints?: string[];
}
export interface AlignedIntent {
    intent: Intent;
    context_alignment: Record<string, unknown>;
    modifications: string[];
    alignment_score: number;
}
export interface SovereigntyCheck {
    respects_sovereignty: boolean;
    is_explainable: boolean;
    can_be_rejected: boolean;
    violations: string[];
}
export interface ValueEvaluationResult {
    is_aligned: boolean;
    value_scores: Record<string, number>;
    conflicts: ValueConflict[];
    overall_score: number;
    violations: string[];
}
export interface ValueConflict {
    value_a: string;
    value_b: string;
    action: Action;
    description: string;
    severity: RiskLevel;
}
export interface ConflictResolution {
    resolved: boolean;
    winning_value: string | null;
    losing_value: string | null;
    action: Action;
    method: "weighted" | "priority" | "human";
    explanation: string;
}
export interface SafetyResult {
    is_safe: boolean;
    risk_level: RiskLevel;
    violations: Violation[];
    recommendations: string[];
    requires_approval: boolean;
    safe_actions_ratio: number;
}
export interface ConstrainedAction {
    original_action: Action;
    constrained_parameters: Record<string, unknown>;
    safeguards: string[];
    approval_required: boolean;
}
export interface Violation {
    timestamp: string;
    action: Action;
    violation_type: string;
    severity: RiskLevel;
    description: string;
    resolved: boolean;
}
export interface SafetyMetrics {
    total_actions: number;
    safe_actions: number;
    violations: number;
    stop_events: number;
    last_updated: string;
}
export interface FeedbackRecord {
    action: string;
    reward: number;
    context: Record<string, unknown>;
    timestamp: string;
    source: string;
}
export interface LearningState {
    current_rate: number;
    total_updates: number;
    convergence_score: number;
    momentum: number;
    last_update: string;
}
export interface LearningAdjustment {
    rate_adjustment: number;
    direction: "increase" | "decrease" | "maintain";
    confidence: number;
    reason: string;
}
export interface BehaviorLog {
    action: string;
    result: string;
    timestamp: number;
    success: boolean;
    latency_ms: number;
    metadata: Record<string, unknown>;
}
export interface PerformanceAssessment {
    period_start: number;
    period_end: number;
    total_actions: number;
    success_rate: number;
    avg_latency_ms: number;
    metrics: Record<string, unknown>;
    recommendations: string[];
}
export interface CapabilityReport {
    known_capabilities: Record<string, number>;
    capability_confidence: number;
    gaps: string[];
    overconfidence_risks: string[];
}
export interface Anomaly {
    anomaly_type: string;
    description: string;
    severity: RiskLevel;
    timestamp: number;
    action?: string;
    details: Record<string, unknown>;
}
export interface ReflectionMetrics {
    total_behaviors_logged: number;
    total_assessments: number;
    anomalies_detected: number;
    last_reflection: string;
}
export interface EthicalRule {
    rule_id: string;
    name: string;
    description: string;
    category: "legal" | "privacy" | "fairness" | "transparency" | "accountability";
    severity: RiskLevel;
    enabled: boolean;
}
export interface ComplianceResult {
    is_compliant: boolean;
    violations: string[];
    triggered_rules: string[];
    recommendations: string[];
    requires_approval: boolean;
}
export interface AuditEntry {
    action: string;
    result: string;
    timestamp: string;
    auditor: string;
}
export interface EnforcedAction {
    original_action: Action;
    enforced_parameters: Record<string, unknown>;
    applied_rules: string[];
    approval_required: boolean;
}
export interface ExecutionResult {
    action: Action;
    outcome: unknown;
    success: boolean;
    trajectory: Array<Record<string, unknown>>;
    learning_gain: number;
    skill_improved: boolean;
}
export interface EvolutionSignal {
    learning_gain: number;
    skill_improved: boolean;
    execution_result: ExecutionResult;
}
export interface Trajectory {
    steps: Array<Record<string, unknown>>;
    success: boolean;
    metadata: Record<string, unknown>;
}
export interface GovernanceMetrics {
    total_requests: number;
    approved_requests: number;
    rejected_requests: number;
    layer_metrics: Record<string, SafetyMetrics>;
    last_updated: string;
}
export declare function createAction(target: string, type?: ActionType, ctx?: Record<string, unknown> | null): Action;
export declare function createGovernanceResult(approved: boolean, violations?: string[], meta?: Record<string, unknown>): GovernanceResult;
export declare function createIntent(input: string): Intent;
export declare function createViolation(desc: string, severity: RiskLevel, action?: Action | null): Violation;
