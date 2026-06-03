"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HumanLoop = void 0;
const HIGH_RISK_ACTIONS = [
    "deploy",
    "publish",
    "release",
    "grant",
    "revoke",
    "transfer",
];
const CRITICAL_RISK_ACTIONS = [
    "delete_production",
    "drop_database",
    "revoke_admin",
    "transfer_ownership",
];
class HumanLoop {
    pending = [];
    history = [];
    idCounter = 0;
    /** Check if action requires human approval */
    check(action, description) {
        const lower = action.toLowerCase();
        let risk = null;
        if (CRITICAL_RISK_ACTIONS.some((a) => lower.includes(a))) {
            risk = "critical";
        }
        else if (HIGH_RISK_ACTIONS.some((a) => lower.includes(a))) {
            risk = "high";
        }
        if (risk) {
            const request = {
                id: `hlr-${++this.idCounter}-${Date.now()}`,
                action,
                risk,
                description,
                timestamp: Date.now(),
                status: "pending",
            };
            this.pending.push(request);
            return { requiresApproval: true, request, reason: `${risk} risk action requires approval` };
        }
        return { requiresApproval: false };
    }
    /** Approve a pending request */
    approve(requestId, approver) {
        const req = this.pending.find((r) => r.id === requestId);
        if (!req)
            return null;
        req.status = "approved";
        req.approver = approver;
        this.pending = this.pending.filter((r) => r.id !== requestId);
        this.history.push(req);
        return req;
    }
    /** Reject a pending request */
    reject(requestId, approver) {
        const req = this.pending.find((r) => r.id === requestId);
        if (!req)
            return null;
        req.status = "rejected";
        req.approver = approver;
        this.pending = this.pending.filter((r) => r.id !== requestId);
        this.history.push(req);
        return req;
    }
    get pendingCount() { return this.pending.length; }
    getPending() { return [...this.pending]; }
    getHistory(limit = 20) {
        return this.history.slice(-limit);
    }
    reset() { this.pending = []; this.history = []; }
}
exports.HumanLoop = HumanLoop;
