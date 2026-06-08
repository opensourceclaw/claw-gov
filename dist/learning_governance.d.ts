import type { Action, FeedbackRecord, LearningAdjustment, LearningState, ValidationResult } from "./models.js";
import type { LearningGovernanceConfig } from "./config.js";
export declare function checkLearningGovernance(action: Action): ValidationResult;
/**
 * Layer 4: Learning Governance engine.
 *
 * Controls learning metadata -- rate, direction, convergence -- and
 * validates learning state.
 */
export declare class LearningGovernance {
    private config;
    private _state;
    private _feedbackHistory;
    constructor(config?: LearningGovernanceConfig);
    setLearningRate(rate: number): void;
    guideDirection(feedback: FeedbackRecord): LearningAdjustment;
    validateLearning(_update?: LearningState): boolean;
    guideFromConsciousness(signal: number): void;
    getLearningMetrics(): LearningState;
}
