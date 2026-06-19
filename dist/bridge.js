"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.governCheck = governCheck;
exports.governTrace = governTrace;
exports.createGovernance = createGovernance;
// claw-gov v5.2.0 — ClawMem Bridge
const cognitive_governance_1 = require("./cognitive_governance");
const cognitive_governance_2 = require("./cognitive_governance");
const models_1 = require("./models");
function governCheck(action, context = {}) {
    try {
        const result = (0, cognitive_governance_1.governAction)((0, models_1.createAction)(action, "modify", context));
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
function governTrace(action) {
    try {
        const result = (0, cognitive_governance_1.governAction)((0, models_1.createAction)(action, "modify"));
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
function createGovernance(config) {
    return new cognitive_governance_2.CognitiveGovernance(config);
}
