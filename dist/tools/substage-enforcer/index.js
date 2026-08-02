"use strict";
/** claw-gov v6.1.0 — SubStage Enforcer Tool */
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubStageEnforcer = exports.validatePermission = exports.getRule = exports.SUBSTAGE_RULES = void 0;
const validator_1 = require("./validator");
const rules_1 = require("./rules");
var rules_2 = require("./rules");
Object.defineProperty(exports, "SUBSTAGE_RULES", { enumerable: true, get: function () { return rules_2.SUBSTAGE_RULES; } });
Object.defineProperty(exports, "getRule", { enumerable: true, get: function () { return rules_2.getRule; } });
var validator_2 = require("./validator");
Object.defineProperty(exports, "validatePermission", { enumerable: true, get: function () { return validator_2.validatePermission; } });
class SubStageEnforcer {
    completions = [];
    async checkPermission(params) {
        return (0, validator_1.validatePermission)(params.operation, params.executor);
    }
    async recordCompletion(params) {
        const rule = (0, rules_1.getRule)(params.operation);
        // Verify executor is allowed before recording
        const perm = (0, validator_1.validatePermission)(params.operation, params.executor);
        if (!perm.allowed) {
            throw new Error(`Cannot record completion: ${perm.reason}`);
        }
        this.completions.push({
            operation: params.operation,
            executor: params.executor,
            pipelineId: params.pipelineId,
            artifactPath: params.artifactPath,
            completedAt: new Date().toISOString(),
        });
    }
    isSubStageComplete(operation, pipelineId) {
        return this.completions.some((c) => c.operation === operation && c.pipelineId === pipelineId);
    }
    getRequiredGate(operation) {
        return (0, rules_1.getRule)(operation)?.requiresGate;
    }
    getCompletionHistory() {
        return [...this.completions];
    }
    reset() {
        this.completions = [];
    }
}
exports.SubStageEnforcer = SubStageEnforcer;
