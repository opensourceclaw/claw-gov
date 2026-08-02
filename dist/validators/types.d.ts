/** claw-gov v6.1.0 — Validator Types */
export interface TestReport {
    path: string;
    totalTests: number;
    passedTests: number;
    failedTests: number;
    skippedTests: number;
    executionTimeMs: number;
    coverage?: CoverageData;
    generatedAt: string;
    generatedBy?: string;
}
export interface CoverageData {
    lines: number;
    functions: number;
    branches: number;
    statements: number;
}
export interface TestValidationResult {
    valid: boolean;
    report: TestReport;
    issues: string[];
    checks: {
        reportExists: boolean;
        testsExecuted: boolean;
        executionTimeValid: boolean;
        noForgery: boolean;
        coverageValid: boolean;
    };
}
