"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InputGuardrail = void 0;
const BLOCKED_PATTERNS = [
    /rm\s+-rf\s+\//i,
    /DROP\s+TABLE/i,
    /sudo\s+rm/i,
    /fork\s*bomb/i,
    /eval\s*\(/i,
];
const WARNING_PATTERNS = [
    { pattern: /delete\s+(all|every)/i, reason: "Bulk delete operation" },
    { pattern: /chmod\s+777/i, reason: "Overly permissive file permissions" },
    { pattern: /curl\s+.*\|\s*(ba)?sh/i, reason: "Piping remote content to shell" },
];
class InputGuardrail {
    check(input) {
        const blocks = [];
        const warnings = [];
        for (const pattern of BLOCKED_PATTERNS) {
            if (pattern.test(input)) {
                blocks.push(`Blocked pattern: ${pattern.source}`);
            }
        }
        for (const { pattern, reason } of WARNING_PATTERNS) {
            if (pattern.test(input)) {
                warnings.push(reason);
            }
        }
        return {
            allowed: blocks.length === 0,
            blocks,
            warnings,
        };
    }
}
exports.InputGuardrail = InputGuardrail;
