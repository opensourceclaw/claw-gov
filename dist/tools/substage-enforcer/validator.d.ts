/** claw-gov v6.1.0 — SubStage Permission Validator */
import type { SubStageOperation, AgentRole, PermissionResult } from "./types";
export declare function validatePermission(operation: SubStageOperation, executor: AgentRole): PermissionResult;
