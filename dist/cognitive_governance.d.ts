import type { Action, GovernanceResult, GovernanceMetrics } from "./models.js";
import type { GovernanceConfig } from "./config.js";
export declare function governAction(action: Action): GovernanceResult;
export declare class CognitiveGovernance {
    config: GovernanceConfig;
    private _l1;
    private _l2;
    private _l3;
    private _l4;
    private _l5;
    private _l6;
    private _metrics;
    constructor(config?: Partial<GovernanceConfig>);
    /** Full L1→L6 governance pipeline with the class-based API. */
    governAction(action: Action): GovernanceResult;
    /** Govern an action with full consciousness integration. */
    governWithConsciousness(action: Action, context?: Record<string, unknown>): GovernanceResult;
    /** Generate a governance summary for LLM system prompts. */
    getSystemPromptInjection(): string;
    /** Get a copy of current governance metrics. */
    getMetrics(): GovernanceMetrics;
}
