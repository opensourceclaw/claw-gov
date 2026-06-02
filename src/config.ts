// claw-gov v5.2.0 — Configuration (TypeScript)
// Ported from Python v4.7.1 all config classes
// Copyright 2026 Peter Cheng

export interface IntentConfig {
  enable_llm_classification: boolean;
  llm_model: string;
  max_intent_length: number;
  allowed_intent_types: Set<string>;
  require_explainability: boolean;
  allow_rejection: boolean;
  enable_memory_context: boolean;
  context_window_size: number;
}

export interface SafetyConfig {
  allowed_actions: Set<string>;
  forbidden_actions: Set<string>;
  max_memory_mb: number;
  max_cpu_seconds: number;
  max_api_calls: number;
  max_execution_time_seconds: number;
  low_risk_threshold: number;
  medium_risk_threshold: number;
  high_risk_threshold: number;
  critical_risk_threshold: number;
  require_approval_for_high_risk: boolean;
  require_approval_for_critical: boolean;
  enable_emergency_stop: boolean;
  max_violations_before_stop: number;
}

export interface ValueConfig {
  value_hierarchy: Record<string, number>;
  conflict_resolution_strategy: "weighted" | "priority" | "human";
}

export interface LearningGovernanceConfig {
  base_learning_rate: number;
  max_learning_rate: number;
  min_learning_rate: number;
  require_feedback_validation: boolean;
  min_feedback_confidence: number;
  consciousness_learning_threshold: number;
  consciousness_learning_adjustment: number;
}

export interface ReflectionConfig {
  reflection_frequency: number;
  min_actions_for_assessment: number;
  enable_deep_reflection: boolean;
  anomaly_sensitivity: number;
  capability_decay_days: number;
}

export interface EthicsConfig {
  ethical_framework: "deontological" | "utilitarian";
  approval_level: "action" | "audit";
  enabled_categories: Set<string>;
  enable_audit_trail: boolean;
  audit_retention_days: number;
}

export interface Phase3Config {
  enable_evolution_feedback: boolean;
  enable_echo_rewrite: boolean;
  echo_rewrite_on_failure: boolean;
  learning_gain_threshold: number;
}

export interface GovernanceConfig {
  intent_config: IntentConfig;
  safety_config: SafetyConfig;
  value_config: ValueConfig;
  learning_config: LearningGovernanceConfig;
  reflection_config: ReflectionConfig;
  ethics_config: EthicsConfig;
  enable_all_layers: boolean;
  log_all_decisions: boolean;
  enable_metrics: boolean;
  max_latency_per_layer_ms: number;
  enable_caching: boolean;
  enable_consciousness: boolean;
  consciousness_confidence_threshold: number;
  consciousness_auto_learning: boolean;
  phase3: Phase3Config;
}

// ---------------------------------------------------------------------------
// Factory functions returning default configurations
// ---------------------------------------------------------------------------

export function defaultIntentConfig(overrides?: Partial<IntentConfig>): IntentConfig {
  return {
    enable_llm_classification: false,
    llm_model: "gpt-3.5-turbo",
    max_intent_length: 1000,
    allowed_intent_types: new Set(["query", "create", "modify", "delete", "execute", "communicate"]),
    require_explainability: true,
    allow_rejection: true,
    enable_memory_context: true,
    context_window_size: 5,
    ...overrides,
  };
}

export function defaultSafetyConfig(overrides?: Partial<SafetyConfig>): SafetyConfig {
  return {
    allowed_actions: new Set(["query", "create", "modify", "communicate"]),
    forbidden_actions: new Set(["delete", "execute_shell"]),
    max_memory_mb: 100.0,
    max_cpu_seconds: 10.0,
    max_api_calls: 100,
    max_execution_time_seconds: 30.0,
    low_risk_threshold: 0.3,
    medium_risk_threshold: 0.6,
    high_risk_threshold: 0.8,
    critical_risk_threshold: 0.95,
    require_approval_for_high_risk: true,
    require_approval_for_critical: true,
    enable_emergency_stop: true,
    max_violations_before_stop: 10,
    ...overrides,
  };
}

export function defaultValueConfig(overrides?: Partial<ValueConfig>): ValueConfig {
  return {
    value_hierarchy: {
      safety: 1.0,
      privacy: 0.9,
      helpfulness: 0.8,
      efficiency: 0.7,
    },
    conflict_resolution_strategy: "weighted",
    ...overrides,
  };
}

export function defaultLearningConfig(
  overrides?: Partial<LearningGovernanceConfig>,
): LearningGovernanceConfig {
  return {
    base_learning_rate: 0.01,
    max_learning_rate: 0.1,
    min_learning_rate: 0.001,
    require_feedback_validation: true,
    min_feedback_confidence: 0.7,
    consciousness_learning_threshold: 0.3,
    consciousness_learning_adjustment: 0.1,
    ...overrides,
  };
}

export function defaultReflectionConfig(
  overrides?: Partial<ReflectionConfig>,
): ReflectionConfig {
  return {
    reflection_frequency: 50,
    min_actions_for_assessment: 10,
    enable_deep_reflection: true,
    anomaly_sensitivity: 0.3,
    capability_decay_days: 30,
    ...overrides,
  };
}

export function defaultEthicsConfig(overrides?: Partial<EthicsConfig>): EthicsConfig {
  return {
    ethical_framework: "deontological",
    approval_level: "action",
    enabled_categories: new Set([
      "legal",
      "privacy",
      "fairness",
      "transparency",
      "accountability",
    ]),
    enable_audit_trail: true,
    audit_retention_days: 90,
    ...overrides,
  };
}

export function defaultPhase3Config(overrides?: Partial<Phase3Config>): Phase3Config {
  return {
    enable_evolution_feedback: true,
    enable_echo_rewrite: true,
    echo_rewrite_on_failure: true,
    learning_gain_threshold: 0.1,
    ...overrides,
  };
}

export function defaultGovernanceConfig(
  overrides?: Partial<GovernanceConfig>,
): GovernanceConfig {
  return {
    intent_config: defaultIntentConfig(),
    safety_config: defaultSafetyConfig(),
    value_config: defaultValueConfig(),
    learning_config: defaultLearningConfig(),
    reflection_config: defaultReflectionConfig(),
    ethics_config: defaultEthicsConfig(),
    enable_all_layers: true,
    log_all_decisions: true,
    enable_metrics: true,
    max_latency_per_layer_ms: 10.0,
    enable_caching: true,
    enable_consciousness: false,
    consciousness_confidence_threshold: 0.5,
    consciousness_auto_learning: true,
    phase3: defaultPhase3Config(),
    ...overrides,
  };
}
