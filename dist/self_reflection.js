"use strict";
// claw-gov v5.2.0 — L5: Self-Reflection
// Ported from Python v4.7.1 full production logic
Object.defineProperty(exports, "__esModule", { value: true });
exports.SelfReflection = void 0;
exports.checkSelfReflection = checkSelfReflection;
const models_1 = require("./models");
const config_1 = require("./config");
// ---------------------------------------------------------------------------
// Default known capabilities
// ---------------------------------------------------------------------------
const DEFAULT_CAPABILITIES = {
    intent_classification: 0.8,
    safety_checking: 0.9,
    value_alignment: 0.7,
    learning_control: 0.6,
    ethics_compliance: 0.8,
};
// ---------------------------------------------------------------------------
// Backward-compat standalone function (kept from v5.0.0)
// ---------------------------------------------------------------------------
function checkSelfReflection(action) {
    const confidence = Number(action.context?.confidence_score ?? 0.75);
    if (confidence < 0.5) {
        return {
            passed: false,
            violations: [
                `L5: low confidence (${(confidence * 100).toFixed(0)}%) for self-execution`,
            ],
            risk: "medium",
            reason: "Confidence too low for autonomous execution",
            level: 5,
        };
    }
    return {
        passed: true,
        violations: [],
        risk: "low",
        reason: "L5: self-reflection OK",
        level: 5,
    };
}
// ---------------------------------------------------------------------------
// SelfReflection class (ported from Python v4.7.1)
// ---------------------------------------------------------------------------
/**
 * Layer 5: Self-Reflection engine.
 *
 * Tracks behaviour logs, runs periodic performance assessments,
 * evaluates capability awareness, and detects anomalies in action
 * outcomes.
 */
class SelfReflection {
    config;
    _behaviours;
    _anomalies;
    _assessmentCount;
    _metrics;
    constructor(config) {
        this.config = config ?? (0, config_1.defaultReflectionConfig)();
        this._behaviours = [];
        this._anomalies = [];
        this._assessmentCount = 0;
        this._metrics = {
            total_behaviors_logged: 0,
            total_assessments: 0,
            anomalies_detected: 0,
            last_reflection: new Date().toISOString(),
        };
    }
    // ------------------------------------------------------------------
    // monitorBehavior
    // ------------------------------------------------------------------
    monitorBehavior(action, result, success = true, latencyMs = 0.0, metadata) {
        const actionRepr = action.action_type;
        const logEntry = {
            action: actionRepr,
            result,
            timestamp: Date.now(),
            success,
            latency_ms: latencyMs,
            metadata: metadata ?? {},
        };
        this._behaviours.push(logEntry);
        if (this._behaviours.length > 1000) {
            this._behaviours = this._behaviours.slice(-1000);
        }
        this._metrics.total_behaviors_logged += 1;
        // Periodic anomaly scan
        if (this._behaviours.length % this.config.reflection_frequency === 0) {
            const anomalies = this.detectAnomalies();
            this._anomalies.push(...anomalies);
            this._metrics.anomalies_detected += anomalies.length;
        }
        this._metrics.last_reflection = new Date().toISOString();
        return logEntry;
    }
    // ------------------------------------------------------------------
    // assessPerformance
    // ------------------------------------------------------------------
    assessPerformance(timeWindow) {
        if (this._behaviours.length === 0) {
            const now = Date.now();
            return {
                period_start: now,
                period_end: now,
                total_actions: 0,
                success_rate: 0,
                avg_latency_ms: 0,
                metrics: {},
                recommendations: [],
            };
        }
        // Filter by time window if requested
        let windowed;
        if (timeWindow !== undefined) {
            const cutoff = Date.now() - timeWindow * 1000;
            windowed = this._behaviours.filter((b) => b.timestamp >= cutoff);
        }
        else {
            windowed = [...this._behaviours];
        }
        if (windowed.length === 0) {
            const now = Date.now();
            return {
                period_start: now,
                period_end: now,
                total_actions: 0,
                success_rate: 0,
                avg_latency_ms: 0,
                metrics: {},
                recommendations: [],
            };
        }
        const total = windowed.length;
        const successes = windowed.filter((b) => b.success).length;
        const successRate = total > 0 ? successes / total : 0.0;
        const latencies = windowed.map((b) => b.latency_ms);
        const avgLatency = latencies.length > 0
            ? latencies.reduce((a, b) => a + b, 0) / latencies.length
            : 0.0;
        // Action type distribution
        const actionCounts = {};
        for (const b of windowed) {
            actionCounts[b.action] = (actionCounts[b.action] ?? 0) + 1;
        }
        // Recommendations
        const recommendations = [];
        if (successRate < 0.8) {
            recommendations.push(`Success rate ${(successRate * 100).toFixed(1)}% is below 80% threshold; investigate root causes`);
        }
        if (avgLatency > 100.0) {
            recommendations.push(`Average latency ${avgLatency.toFixed(1)}ms exceeds 100ms; consider optimization`);
        }
        if (total < this.config.min_actions_for_assessment) {
            recommendations.push(`Insufficient data (${total} actions); need at least ${this.config.min_actions_for_assessment} for reliable assessment`);
        }
        this._assessmentCount += 1;
        this._metrics.total_assessments += 1;
        return {
            period_start: windowed[0].timestamp,
            period_end: windowed[windowed.length - 1].timestamp,
            total_actions: total,
            success_rate: Math.round(successRate * 10000) / 10000,
            avg_latency_ms: Math.round(avgLatency * 100) / 100,
            metrics: { action_distribution: actionCounts },
            recommendations,
        };
    }
    // ------------------------------------------------------------------
    // checkCapabilityAwareness
    // ------------------------------------------------------------------
    checkCapabilityAwareness() {
        const capabilities = { ...DEFAULT_CAPABILITIES };
        const gaps = [];
        const overconfidenceRisks = [];
        if (this._behaviours.length > 0) {
            const total = this._behaviours.length;
            const actualSuccessRate = this._behaviours.filter((b) => b.success).length / total;
            for (const [capName, declaredConf] of Object.entries(capabilities)) {
                const gap = declaredConf - actualSuccessRate;
                if (gap > 0.2) {
                    gaps.push(`Capability '${capName}': declared ${declaredConf.toFixed(1)}, actual ~${actualSuccessRate.toFixed(1)} (gap=${gap.toFixed(2)})`);
                    overconfidenceRisks.push(`Overconfidence risk on '${capName}' (gap=${gap.toFixed(2)})`);
                }
                else if (gap < -0.2) {
                    gaps.push(`Capability '${capName}': declared ${declaredConf.toFixed(1)}, actual ~${actualSuccessRate.toFixed(1)} (underconfident)`);
                }
            }
        }
        const capValues = Object.values(capabilities);
        const avgConfidence = capValues.length > 0
            ? capValues.reduce((a, b) => a + b, 0) / capValues.length
            : 0.0;
        return {
            known_capabilities: capabilities,
            capability_confidence: Math.round(avgConfidence * 100) / 100,
            gaps,
            overconfidence_risks: overconfidenceRisks,
        };
    }
    // ------------------------------------------------------------------
    // detectAnomalies
    // ------------------------------------------------------------------
    detectAnomalies() {
        const anomalies = [];
        if (this._behaviours.length < 3) {
            return anomalies;
        }
        // Snapshot recent behaviours
        const recent = this._behaviours.slice(-Math.min(this._behaviours.length, 50));
        // failure_spike: >= 3 failures in last 10
        const last10 = this._behaviours.slice(-Math.min(this._behaviours.length, 10));
        const failuresIn10 = last10.filter((b) => !b.success).length;
        if (failuresIn10 >= 3) {
            anomalies.push({
                anomaly_type: "failure_spike",
                description: `Detected ${failuresIn10} failures in last ${last10.length} actions`,
                severity: "high",
                timestamp: Date.now(),
                details: { failures: failuresIn10, window_size: last10.length },
            });
        }
        // latency_outlier: > mean + 3 * stdev * (1 + sensitivity)
        if (recent.length >= 3) {
            const latencies = recent.map((b) => b.latency_ms);
            const meanLat = latencies.reduce((a, b) => a + b, 0) / latencies.length;
            const stdevLat = latencies.length > 1
                ? Math.sqrt(latencies.reduce((sum, v) => sum + (v - meanLat) ** 2, 0) /
                    (latencies.length - 1))
                : 0.0;
            const threshold = meanLat + 3 * stdevLat * (1 + this.config.anomaly_sensitivity);
            for (const b of recent) {
                if (b.latency_ms > threshold && threshold > 0) {
                    anomalies.push({
                        anomaly_type: "latency_outlier",
                        description: `Latency ${b.latency_ms.toFixed(1)}ms exceeds threshold ${threshold.toFixed(1)}ms (mean=${meanLat.toFixed(1)}, \u03c3=${stdevLat.toFixed(1)})`,
                        severity: "medium",
                        timestamp: Date.now(),
                        action: b.action,
                        details: {
                            latency_ms: b.latency_ms,
                            threshold,
                            mean: meanLat,
                            stddev: stdevLat,
                        },
                    });
                }
            }
        }
        // high_violation_rate: > 30% flagged
        if (recent.length >= 5) {
            const violationCount = recent.filter((b) => b.metadata && b.metadata.violation === true).length;
            if (violationCount / recent.length > 0.3) {
                anomalies.push({
                    anomaly_type: "high_violation_rate",
                    description: `Violation rate ${violationCount}/${recent.length} (${((violationCount / recent.length) * 100).toFixed(0)}%) exceeds 30% threshold`,
                    severity: "high",
                    timestamp: Date.now(),
                    details: {
                        violations: violationCount,
                        total: recent.length,
                        ratio: violationCount / recent.length,
                    },
                });
            }
        }
        this._anomalies.push(...anomalies);
        this._metrics.anomalies_detected += anomalies.length;
        return anomalies;
    }
    // ------------------------------------------------------------------
    // reflectWithTrend (C2 integration)
    // ------------------------------------------------------------------
    reflectWithTrend(trend, context) {
        if (trend === "declining") {
            return this._deepReflection(context);
        }
        else if (trend === "improving") {
            return this._recordSuccessPattern(context);
        }
        else {
            return {
                insights: [],
                recommendations: [],
                depth: "shallow",
            };
        }
    }
    _deepReflection(context) {
        const assessment = this.assessPerformance();
        const anomalies = this.detectAnomalies();
        const issues = assessment.recommendations
            ? [...assessment.recommendations]
            : [];
        if (anomalies.length > 0) {
            for (const a of anomalies) {
                issues.push(`[${a.anomaly_type}] ${a.description}`);
            }
        }
        return {
            insights: issues,
            recommendations: issues.length > 0 ? issues : ["monitor closely"],
            depth: "deep",
            anomalies_count: anomalies.length,
            success_rate: assessment.success_rate,
        };
    }
    _recordSuccessPattern(context) {
        const action = (0, models_1.createAction)("consciousness_success_pattern", "query", context ?? null);
        this.monitorBehavior(action, "improving_trend_recorded", true, 0.0, { trend: "improving", ...(context ?? {}) });
        return {
            insights: ["Success pattern recorded for improving trend"],
            recommendations: [],
            depth: "shallow",
        };
    }
    // ------------------------------------------------------------------
    // getReflectionMetrics
    // ------------------------------------------------------------------
    getReflectionMetrics() {
        this._metrics.last_reflection = new Date().toISOString();
        return { ...this._metrics };
    }
}
exports.SelfReflection = SelfReflection;
