import type { Action, Anomaly, BehaviorLog, CapabilityReport, PerformanceAssessment, ReflectionMetrics, ValidationResult } from "./models.js";
import type { ReflectionConfig } from "./config.js";
export declare function checkSelfReflection(action: Action): ValidationResult;
/**
 * Layer 5: Self-Reflection engine.
 *
 * Tracks behaviour logs, runs periodic performance assessments,
 * evaluates capability awareness, and detects anomalies in action
 * outcomes.
 */
export declare class SelfReflection {
    private config;
    private _behaviours;
    private _anomalies;
    private _assessmentCount;
    private _metrics;
    constructor(config?: ReflectionConfig);
    monitorBehavior(action: Action, result: string, success?: boolean, latencyMs?: number, metadata?: Record<string, unknown>): BehaviorLog;
    assessPerformance(timeWindow?: number): PerformanceAssessment;
    checkCapabilityAwareness(): CapabilityReport;
    detectAnomalies(): Anomaly[];
    reflectWithTrend(trend: string, context?: Record<string, unknown>): Record<string, unknown>;
    private _deepReflection;
    private _recordSuccessPattern;
    getReflectionMetrics(): ReflectionMetrics;
}
