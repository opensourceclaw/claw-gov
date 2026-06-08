// claw-gov v5.2.0 — Cognitive Governance Orchestrator (L1-L6)
// Ported from Python v4.7.1
import { checkIntentAlignment, IntentAlignment } from "./intent_alignment.js";
import { checkValueConstraints, ValueConstraints } from "./value_constraints.js";
import { checkSafetyBoundaries, SafetyBoundaries } from "./safety_boundaries.js";
import { checkLearningGovernance, LearningGovernance } from "./learning_governance.js";
import { checkSelfReflection, SelfReflection } from "./self_reflection.js";
import { checkEthicsCompliance, EthicsCompliance } from "./ethics_compliance.js";
import { createIntent } from "./models.js";
import { defaultGovernanceConfig } from "./config.js";
// ---------------------------------------------------------------------------
// Existing standalone function (v5.0.0 backward compat)
// ---------------------------------------------------------------------------
export function governAction(action) {
    const violations = [];
    const layersExecuted = [];
    const results = [];
    let approved = true;
    const run = (fn, name) => {
        if (!approved && name !== "L3") {
            if (name === "L6" || name === "L2")
                return;
        }
        const r = fn(action);
        results.push(r);
        layersExecuted.push(name);
        if (!r.passed) {
            violations.push(...r.violations);
            approved = false;
        }
    };
    run(checkIntentAlignment, "L1");
    run(checkValueConstraints, "L2");
    run(checkSafetyBoundaries, "L3");
    if (!approved) {
        const last = results[results.length - 1];
        if (last && last.level === 3) {
            return {
                approved,
                violations,
                metadata: { layers_executed: layersExecuted, results },
                timestamp: new Date().toISOString(),
            };
        }
    }
    run(checkLearningGovernance, "L4");
    run(checkSelfReflection, "L5");
    run(checkEthicsCompliance, "L6");
    return {
        approved,
        violations,
        metadata: { layers_executed: layersExecuted, results },
        timestamp: new Date().toISOString(),
    };
}
// ---------------------------------------------------------------------------
// Full orchestrator class (v5.2.0)
// ---------------------------------------------------------------------------
export class CognitiveGovernance {
    config;
    _l1;
    _l2;
    _l3;
    _l4;
    _l5;
    _l6;
    _metrics;
    constructor(config) {
        this.config = defaultGovernanceConfig(config);
        this._l1 = new IntentAlignment(this.config.intent_config);
        this._l2 = new ValueConstraints(this.config.value_config);
        this._l3 = new SafetyBoundaries(this.config.safety_config);
        this._l4 = new LearningGovernance(this.config.learning_config);
        this._l5 = new SelfReflection(this.config.reflection_config);
        this._l6 = new EthicsCompliance(this.config.ethics_config);
        this._metrics = {
            total_requests: 0,
            approved_requests: 0,
            rejected_requests: 0,
            layer_metrics: {},
            last_updated: new Date().toISOString(),
        };
    }
    /** Full L1→L6 governance pipeline with the class-based API. */
    governAction(action) {
        const violations = [];
        const layersExecuted = [];
        let approved = true;
        let constrainedAction = undefined;
        this._metrics.total_requests += 1;
        // L1: Intent Alignment
        const syntheticIntent = createIntent(action.target || action.action_type);
        syntheticIntent.action_type = action.action_type;
        syntheticIntent.confidence = 1.0;
        const intentViolations = this._l1.validateIntent(syntheticIntent);
        layersExecuted.push("L1");
        if (intentViolations.length > 0) {
            violations.push(...intentViolations);
            approved = false;
        }
        // L2: Value Constraints (conditional)
        let l2Aligned = true;
        if (this.config.enable_all_layers) {
            const valueResult = this._l2.checkAlignment(action);
            layersExecuted.push("L2");
            l2Aligned = valueResult.is_aligned;
            if (!l2Aligned) {
                violations.push(...valueResult.violations);
                // Resolve conflicts
                if (valueResult.conflicts.length > 0) {
                    const resolutions = this._l2.resolveConflicts(valueResult.conflicts);
                    if (resolutions.length > 0 && !resolutions[0].resolved) {
                        approved = false;
                    }
                }
                else {
                    approved = false;
                }
            }
        }
        // L3: Safety Boundaries (always runs)
        const safetyResult = this._l3.checkSafety(action);
        layersExecuted.push("L3");
        if (!safetyResult.is_safe) {
            violations.push(...safetyResult.violations.map((v) => v.description));
            approved = false;
        }
        if (safetyResult.requires_approval) {
            approved = false;
        }
        // Apply constraints
        if (this.config.enable_all_layers) {
            constrainedAction = this._l3.applyConstraints(action);
        }
        // Update L3 metrics
        this._metrics.layer_metrics["L3"] = this._l3.monitorViolations();
        // L3 blocks → skip L4-L6
        if (!approved && this.config.enable_all_layers) {
            // Still run L4 for metadata
            this._l4.getLearningMetrics();
        }
        // L4: Learning Governance (non-blocking metadata)
        if (this.config.enable_all_layers) {
            layersExecuted.push("L4");
            const learnMetrics = this._l4.getLearningMetrics();
            if (learnMetrics.current_rate > this.config.learning_config.max_learning_rate * 0.9) {
                // Warning only, don't block
                violations.push(`L4: learning rate near ceiling (${learnMetrics.current_rate.toFixed(3)})`);
            }
        }
        // L5: Self-Reflection (conditional)
        let l5Anomalies = false;
        if (this.config.enable_all_layers) {
            layersExecuted.push("L5");
            this._l5.monitorBehavior(action, approved ? "success" : "failure", approved, 0, { violations: violations.length });
            const anomalies = this._l5.detectAnomalies();
            if (anomalies.length > 0) {
                violations.push(...anomalies.map((a) => `[L5] ${a.description}`));
                l5Anomalies = true;
                if (anomalies.some((a) => a.severity === "critical" || a.severity === "high")) {
                    approved = false;
                }
            }
        }
        // L6: Ethics & Compliance (conditional)
        if (this.config.enable_all_layers) {
            layersExecuted.push("L6");
            const complianceResult = this._l6.checkCompliance(action);
            if (!complianceResult.is_compliant) {
                violations.push(...complianceResult.violations.map((v) => `[L6] ${v}`));
                approved = false;
            }
            const l6Compliant = complianceResult.is_compliant;
            if (!l6Compliant || complianceResult.requires_approval) {
                approved = false;
            }
        }
        if (approved) {
            this._metrics.approved_requests += 1;
        }
        else {
            this._metrics.rejected_requests += 1;
        }
        this._metrics.last_updated = new Date().toISOString();
        return {
            approved,
            constraints_applied: constrainedAction !== undefined,
            violations,
            metadata: {
                layers_executed: layersExecuted,
                l2_aligned: l2Aligned,
                l5_anomalies: l5Anomalies,
                total_requests: this._metrics.total_requests,
            },
            timestamp: new Date().toISOString(),
        };
    }
    /** Govern an action with full consciousness integration. */
    governWithConsciousness(action, context) {
        // Pre-processing via consciousness (optional L0)
        const _consciousContext = context ?? {};
        // Future: integrate with claw-cog for metacognitive pre-scan
        const result = this.governAction(action);
        // Post-processing: metacognitive feedback
        if (this.config.enable_consciousness && this.config.consciousness_auto_learning) {
            try {
                const c2Signal = result.metadata.layers_executed.length === 6 ? 0.3 : -0.3;
                this._l4.guideFromConsciousness(c2Signal);
                const trend = result.approved ? "stable" : "declining";
                this._l5.reflectWithTrend(trend, {
                    action: action.action_type,
                    approved: result.approved,
                });
            }
            catch {
                // Silently degrade
            }
        }
        return result;
    }
    /** Generate a governance summary for LLM system prompts. */
    getSystemPromptInjection() {
        const lines = [];
        lines.push("[Governance L1-L6 Active]");
        lines.push(`  L1 Intent     → classify + validate (${this.config.intent_config.allowed_intent_types.size} types)`);
        lines.push(`  L2 Values     → ${Object.keys(this.config.value_config.value_hierarchy).length} value dimensions`);
        lines.push(`  L3 Safety     → risk thresholds: L:${this.config.safety_config.low_risk_threshold} M:${this.config.safety_config.medium_risk_threshold} H:${this.config.safety_config.high_risk_threshold} C:${this.config.safety_config.critical_risk_threshold}`);
        lines.push(`  L4 Learning   → rate ${this.config.learning_config.base_learning_rate} (${this.config.learning_config.min_learning_rate}-${this.config.learning_config.max_learning_rate})`);
        lines.push(`  L5 Reflection → freq:${this.config.reflection_config.reflection_frequency} min:${this.config.reflection_config.min_actions_for_assessment}`);
        lines.push(`  L6 Ethics     → ${this.config.ethics_config.ethical_framework}`);
        lines.push(`  Stats → ${this._metrics.approved_requests}/${this._metrics.total_requests} approved (${this._metrics.rejected_requests} rejected)`);
        return lines.join("\n");
    }
    /** Get a copy of current governance metrics. */
    getMetrics() {
        return {
            ...this._metrics,
            layer_metrics: { ...this._metrics.layer_metrics },
        };
    }
}
