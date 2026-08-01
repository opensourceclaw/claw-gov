"use strict";
/** claw-gov v7.0.0 — GovernanceCapability Implementation */
Object.defineProperty(exports, "__esModule", { value: true });
exports.GovernanceCapability = void 0;
const cognitive_governance_1 = require("../cognitive_governance");
const action_validator_1 = require("../hooks/action_validator");
const safety_boundaries_1 = require("../safety_boundaries");
const index_1 = require("../audit/index");
const models_1 = require("../models");
function toActionType(t) {
    const valid = ["query", "create", "modify", "delete", "execute", "communicate"];
    return valid.includes(t) ? t : "modify";
}
class GovernanceCapability {
    name = "governance";
    version = "7.0.0";
    cognitive = new cognitive_governance_1.CognitiveGovernance();
    actionValidator = new action_validator_1.ActionValidator();
    safety = new safety_boundaries_1.SafetyBoundaries();
    auditLog = new index_1.AuditLog();
    disposed = false;
    async evaluatePolicy(input) {
        this.checkDisposed();
        const action = (0, models_1.createAction)(input.target ?? input.type, toActionType(input.type), null);
        action.parameters = input.parameters ?? {};
        return this.cognitive.governAction(action);
    }
    async checkPermission(action, params) {
        this.checkDisposed();
        const avResult = this.actionValidator.validate(action, params);
        const safetyAction = (0, models_1.createAction)(action, "execute", null);
        safetyAction.parameters = params ?? {};
        const safetyResult = this.safety.checkSafety(safetyAction);
        return {
            allowed: avResult.valid && safetyResult.is_safe,
            action,
            reason: avResult.valid
                ? (safetyResult.is_safe ? undefined : `Safety: risk level ${safetyResult.risk_level}`)
                : (avResult.reason ?? "Action validation failed"),
            riskLevel: safetyResult.risk_level,
            requiresApproval: safetyResult.requires_approval,
            violations: safetyResult.violations.map(v => v.description),
        };
    }
    async logAudit(entries) {
        this.checkDisposed();
        for (const e of entries) {
            this.auditLog.record({
                action: e.action,
                agent: e.agent ?? "capability",
                sessionId: "capability",
                outcome: e.outcome,
                details: JSON.stringify(e.details ?? {}),
                metadata: {},
            });
        }
        return { recorded: entries.length, totalEntries: this.auditLog.length };
    }
    async getMetrics() {
        this.checkDisposed();
        return this.cognitive.getMetrics();
    }
    async dispose() {
        if (this.disposed)
            return;
        this.auditLog.reset();
        this.disposed = true;
    }
    checkDisposed() { if (this.disposed)
        throw new Error("GovernanceCapability disposed"); }
}
exports.GovernanceCapability = GovernanceCapability;
