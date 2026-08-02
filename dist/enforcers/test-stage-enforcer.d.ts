/** claw-gov v7.2.0 — TEST Stage Enforcer */
import type { EnforcementResult, TestEnforcementInput } from "./types";
export declare class TestStageEnforcer {
    private violations;
    enforceTestExecutor(input: TestEnforcementInput): Promise<EnforcementResult>;
    getViolations(): string[];
    reset(): void;
}
