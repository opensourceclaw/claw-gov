/** claw-gov H2 — Action Validation */
export interface ActionValidationResult {
    valid: boolean;
    action: string;
    reason?: string;
}
export declare class ActionValidator {
    validate(action: string, params?: Record<string, unknown>): ActionValidationResult;
}
