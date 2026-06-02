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
export declare function defaultIntentConfig(overrides?: Partial<IntentConfig>): IntentConfig;
export declare function defaultSafetyConfig(overrides?: Partial<SafetyConfig>): SafetyConfig;
export declare function defaultValueConfig(overrides?: Partial<ValueConfig>): ValueConfig;
export declare function defaultLearningConfig(overrides?: Partial<LearningGovernanceConfig>): LearningGovernanceConfig;
export declare function defaultReflectionConfig(overrides?: Partial<ReflectionConfig>): ReflectionConfig;
export declare function defaultEthicsConfig(overrides?: Partial<EthicsConfig>): EthicsConfig;
export declare function defaultPhase3Config(overrides?: Partial<Phase3Config>): Phase3Config;
export declare function defaultGovernanceConfig(overrides?: Partial<GovernanceConfig>): GovernanceConfig;
