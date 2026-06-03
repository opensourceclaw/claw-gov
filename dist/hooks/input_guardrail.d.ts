/** claw-gov H1 — Input Guardrails */
export interface InputGuardResult {
    allowed: boolean;
    sanitized?: string;
    blocks: string[];
    warnings: string[];
}
export declare class InputGuardrail {
    check(input: string): InputGuardResult;
}
