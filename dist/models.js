// claw-gov v5.2.0 — Core data models (TypeScript)
// Ported from Python v4.7.1 full type hierarchy
// ---------------------------------------------------------------------------
// Factory Functions (v5.0.0 compatibility preserved)
// ---------------------------------------------------------------------------
export function createAction(target, type = "modify", ctx = null) {
    return {
        action_type: type,
        target,
        parameters: {},
        context: ctx,
        timestamp: new Date().toISOString(),
    };
}
export function createGovernanceResult(approved, violations = [], meta = {}) {
    return {
        approved,
        violations,
        metadata: meta,
        timestamp: new Date().toISOString(),
    };
}
export function createIntent(input) {
    return {
        action_type: "query",
        target: input || "",
        parameters: {},
        confidence: 0.0,
        raw_input: input,
        timestamp: new Date().toISOString(),
        is_valid: false,
        violations: [],
    };
}
export function createViolation(desc, severity, action) {
    return {
        timestamp: new Date().toISOString(),
        action: action ?? createAction(""),
        violation_type: "governance",
        severity,
        description: desc,
        resolved: false,
    };
}
