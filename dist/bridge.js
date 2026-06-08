// claw-gov v5.2.0 — ClawMem Bridge
import { governAction } from "./cognitive_governance.js";
import { CognitiveGovernance } from "./cognitive_governance.js";
import { createAction } from "./models.js";
export function governCheck(action, context = {}) {
    try {
        const result = governAction(createAction(action, "modify", context));
        return {
            passed: result.approved,
            violations: result.violations,
            layers: result.metadata.layers_executed,
            timestamp: result.timestamp,
        };
    }
    catch (e) {
        return {
            passed: false,
            violations: [String(e)],
            layers: [],
            timestamp: "",
        };
    }
}
export function governTrace(action) {
    try {
        const result = governAction(createAction(action, "modify"));
        return {
            trace: result.metadata.layers_executed.map((l) => ({ level: l, evaluated: true })),
            steps: result.metadata.layers_executed.length,
            approved: result.approved,
        };
    }
    catch (e) {
        return {
            trace: [],
            steps: 0,
            approved: false,
            error: String(e),
        };
    }
}
/** Create a full governance instance for advanced usage. */
export function createGovernance(config) {
    return new CognitiveGovernance(config);
}
