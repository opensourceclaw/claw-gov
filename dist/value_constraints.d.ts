import type { Action, ValidationResult, ValueEvaluationResult, ValueConflict, ConflictResolution } from "./models.js";
import { type ValueConfig } from "./config.js";
export declare const PRIVACY_SENSITIVE_PARAMS: Set<string>;
export declare class ValueConstraints {
    private config;
    private values;
    constructor(config?: Partial<ValueConfig>);
    private buildValueHierarchy;
    getConfig(): ValueConfig;
    setConfig(config: Partial<ValueConfig>): void;
    defineValues(values: Record<string, number>): void;
    checkAlignment(action: Action): ValueEvaluationResult;
    resolveConflicts(conflicts: ValueConflict[]): ConflictResolution[];
}
export declare function checkValueConstraints(action: Action): ValidationResult;
