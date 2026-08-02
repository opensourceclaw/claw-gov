/** claw-gov v6.1.0 — SubStage Execution Rules */
import type { SubStageOperation, AgentRole } from "./types";
export interface SubStageRule {
    operation: SubStageOperation;
    allowedExecutor: AgentRole;
    requiresGate?: string;
    requiresSubStage?: SubStageOperation;
    delegationTarget?: AgentRole;
}
export declare const SUBSTAGE_RULES: SubStageRule[];
export declare function getRule(operation: SubStageOperation): SubStageRule | undefined;
