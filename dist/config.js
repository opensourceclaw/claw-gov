"use strict";
// claw-gov v5.2.0 — Configuration (TypeScript)
// Ported from Python v4.7.1 all config classes
// Copyright 2026 Peter Cheng
Object.defineProperty(exports, "__esModule", { value: true });
exports.defaultIntentConfig = defaultIntentConfig;
exports.defaultSafetyConfig = defaultSafetyConfig;
exports.defaultValueConfig = defaultValueConfig;
exports.defaultLearningConfig = defaultLearningConfig;
exports.defaultReflectionConfig = defaultReflectionConfig;
exports.defaultEthicsConfig = defaultEthicsConfig;
exports.defaultPhase3Config = defaultPhase3Config;
exports.defaultGovernanceConfig = defaultGovernanceConfig;
// ---------------------------------------------------------------------------
// Factory functions returning default configurations
// ---------------------------------------------------------------------------
function defaultIntentConfig(overrides) {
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
function defaultSafetyConfig(overrides) {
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
function defaultValueConfig(overrides) {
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
function defaultLearningConfig(overrides) {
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
function defaultReflectionConfig(overrides) {
    return {
        reflection_frequency: 50,
        min_actions_for_assessment: 10,
        enable_deep_reflection: true,
        anomaly_sensitivity: 0.3,
        capability_decay_days: 30,
        ...overrides,
    };
}
function defaultEthicsConfig(overrides) {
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
function defaultPhase3Config(overrides) {
    return {
        enable_evolution_feedback: true,
        enable_echo_rewrite: true,
        echo_rewrite_on_failure: true,
        learning_gain_threshold: 0.1,
        ...overrides,
    };
}
function defaultGovernanceConfig(overrides) {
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
