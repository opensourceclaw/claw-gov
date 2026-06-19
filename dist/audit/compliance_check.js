"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ComplianceChecker = exports.AnomalyDetector = void 0;
class AnomalyDetector {
    alerts = [];
    /** Detect unusual spike in blocked actions */
    detectBlockSpike(recent, threshold = 3) {
        const blocked = recent.filter((e) => e.outcome === "blocked");
        if (blocked.length >= threshold) {
            return this.alert({
                type: "block_spike",
                severity: blocked.length > 10 ? "high" : "medium",
                description: `${blocked.length} blocked actions in recent window`,
                evidence: blocked,
            });
        }
        return null;
    }
    /** Detect repeated failures from same agent */
    detectAgentFailures(recent, threshold = 5) {
        const byAgent = new Map();
        for (const e of recent) {
            if (e.outcome === "failure") {
                const list = byAgent.get(e.agent) ?? [];
                list.push(e);
                byAgent.set(e.agent, list);
            }
        }
        for (const [agent, entries] of byAgent) {
            if (entries.length >= threshold) {
                return this.alert({
                    type: "agent_failure",
                    severity: "high",
                    description: `Agent "${agent}" failed ${entries.length} times`,
                    evidence: entries,
                });
            }
        }
        return null;
    }
    alert(partial) {
        const alert = { ...partial, timestamp: Date.now() };
        this.alerts.push(alert);
        return alert;
    }
    recent(limit = 10) { return this.alerts.slice(-limit); }
    reset() { this.alerts = []; }
}
exports.AnomalyDetector = AnomalyDetector;
// ── Compliance Checker ──
class ComplianceChecker {
    /** Verify audit trail completeness */
    verifyAuditTrail(entries) {
        if (entries.length === 0)
            return { complete: true, gaps: 0 };
        const sorted = [...entries].sort((a, b) => a.timestamp - b.timestamp);
        let gaps = 0;
        for (let i = 1; i < sorted.length; i++) {
            // Flag gaps > 1 hour as suspicious
            if (sorted[i].timestamp - sorted[i - 1].timestamp > 3600000) {
                gaps++;
            }
        }
        return { complete: gaps === 0, gaps };
    }
    /** Check if all required actions are audited */
    checkCoverage(entries, requiredActions) {
        const audited = new Set(entries.map((e) => e.action));
        const missing = requiredActions.filter((a) => !audited.has(a));
        return { covered: requiredActions.filter((a) => audited.has(a)), missing };
    }
}
exports.ComplianceChecker = ComplianceChecker;
