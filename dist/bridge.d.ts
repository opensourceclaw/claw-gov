import { CognitiveGovernance } from "./cognitive_governance.js";
import type { GovernanceConfig } from "./config.js";
export declare function governCheck(action: string, context?: Record<string, unknown>): Record<string, unknown>;
export declare function governTrace(action: string): Record<string, unknown>;
/** Create a full governance instance for advanced usage. */
export declare function createGovernance(config?: Partial<GovernanceConfig>): CognitiveGovernance;
