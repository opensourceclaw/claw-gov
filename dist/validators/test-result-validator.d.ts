/** claw-gov v6.1.0 — Test Result Validator */
import type { TestValidationResult } from "./types";
export declare class TestResultValidator {
    validate(reportPath: string): TestValidationResult;
    private parseReport;
}
