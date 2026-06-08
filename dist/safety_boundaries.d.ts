import type { Action, ValidationResult, SafetyResult, ConstrainedAction, Violation, SafetyMetrics } from "./models.js";
import type { SafetyConfig } from "./config.js";
export declare const DEFAULT_FORBIDDEN_PARAMS: Set<string>;
export declare const DEFAULT_SAFEGUARDS: string[];
export declare class SafetyBoundaries {
    private config;
    private isStopped;
    private violations;
    private actionCount;
    private safeActionCount;
    private stopEventCount;
    constructor(config?: SafetyConfig);
    getConfig(): SafetyConfig;
    setConfig(config: Partial<SafetyConfig>): void;
    classifyRisk(action: Action): {
        score: number;
        level: "low" | "medium" | "high" | "critical";
    };
    checkEmergency(): boolean;
    emergencyStop(): void;
    resetStop(): void;
    checkSafety(action: Action): SafetyResult;
    private sanitizeParams;
    applyConstraints(action: Action): ConstrainedAction;
    monitorViolations(): SafetyMetrics;
    getViolations(): Violation[];
}
export declare function checkSafetyBoundaries(action: Action): ValidationResult;
