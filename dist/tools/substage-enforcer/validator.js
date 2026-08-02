"use strict";
/** claw-gov v6.1.0 — SubStage Permission Validator */
Object.defineProperty(exports, "__esModule", { value: true });
exports.validatePermission = validatePermission;
const rules_1 = require("./rules");
function validatePermission(operation, executor) {
    const rule = (0, rules_1.getRule)(operation);
    if (!rule) {
        return {
            allowed: false,
            operation,
            executor,
            reason: `Unknown SubStage operation: ${operation}`,
        };
    }
    if (executor === rule.allowedExecutor) {
        return {
            allowed: true,
            operation,
            executor,
            reason: `${executor} is the allowed executor for ${operation}`,
            requiredGate: rule.requiresGate,
        };
    }
    return {
        allowed: false,
        operation,
        executor,
        reason: `${operation} must be executed by ${rule.allowedExecutor}, not ${executor}`,
        delegationHint: rule.delegationTarget
            ? `Please delegate this task to ${rule.delegationTarget}`
            : `Please delegate this task to ${rule.allowedExecutor}`,
        requiredGate: rule.requiresGate,
    };
}
