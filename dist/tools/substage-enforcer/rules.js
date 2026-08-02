"use strict";
/** claw-gov v6.1.0 — SubStage Execution Rules */
Object.defineProperty(exports, "__esModule", { value: true });
exports.SUBSTAGE_RULES = void 0;
exports.getRule = getRule;
exports.SUBSTAGE_RULES = [
    // CODE Stage
    { operation: "detailed-design", allowedExecutor: "Jarvis", requiresGate: "plan-approval-gate" },
    { operation: "design-review", allowedExecutor: "Friday", requiresSubStage: "detailed-design", delegationTarget: "Friday" },
    { operation: "implementation", allowedExecutor: "Jarvis", requiresSubStage: "design-review" },
    { operation: "code-review", allowedExecutor: "Friday", requiresSubStage: "implementation", delegationTarget: "Friday" },
    { operation: "unit-test", allowedExecutor: "Jarvis", requiresSubStage: "code-review" },
    // TEST Stage
    { operation: "test-acceptance", allowedExecutor: "Edith", requiresGate: "build-gate", delegationTarget: "Edith" },
    // RELEASE Stage
    { operation: "git-commit", allowedExecutor: "Friday", requiresSubStage: "test-acceptance", delegationTarget: "Friday" },
    { operation: "release-approval", allowedExecutor: "Peter", requiresSubStage: "git-commit", delegationTarget: "Peter" },
];
function getRule(operation) {
    return exports.SUBSTAGE_RULES.find((r) => r.operation === operation);
}
