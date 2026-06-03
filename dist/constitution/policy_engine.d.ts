/** claw-gov Constitution — Declarative Policy Engine */
export interface ConstitutionRule {
    id: string;
    name: string;
    description: string;
    severity: "info" | "warning" | "error" | "critical";
    condition: string;
    action: "allow" | "deny" | "warn" | "require_approval";
}
export interface Constitution {
    name: string;
    version: string;
    rules: ConstitutionRule[];
}
export interface ValidationResult {
    valid: boolean;
    violations: {
        rule: ConstitutionRule;
        detail: string;
    }[];
    warnings: {
        rule: ConstitutionRule;
        detail: string;
    }[];
}
/** Parse YAML-like constitution string */
export declare function parseConstitution(yaml: string): Constitution;
export declare class RuleValidator {
    validate(constitution: Constitution, context: Record<string, unknown>): ValidationResult;
    private evaluateRule;
}
