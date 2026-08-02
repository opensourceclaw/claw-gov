/** claw-gov v7.2.0 — RELEASE Stage Enforcer */
import type { EnforcementResult, ReleaseEnforcementInput } from "./types";
export declare class ReleaseStageEnforcer {
    private violations;
    private locked;
    enforceReleaseApproval(input: ReleaseEnforcementInput): Promise<EnforcementResult>;
    isLocked(): boolean;
    getViolations(): string[];
    reset(): void;
}
