/** claw-gov Audit — Anomaly & Compliance */
import type { AuditEntry } from "./audit_log.js";

// ── Anomaly Detector ──
export interface AnomalyAlert {
  type: string;
  severity: "low" | "medium" | "high";
  description: string;
  timestamp: number;
  evidence: AuditEntry[];
}

export class AnomalyDetector {
  private alerts: AnomalyAlert[] = [];

  /** Detect unusual spike in blocked actions */
  detectBlockSpike(recent: AuditEntry[], threshold = 3): AnomalyAlert | null {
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
  detectAgentFailures(recent: AuditEntry[], threshold = 5): AnomalyAlert | null {
    const byAgent = new Map<string, AuditEntry[]>();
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

  private alert(partial: Omit<AnomalyAlert, "timestamp">): AnomalyAlert {
    const alert: AnomalyAlert = { ...partial, timestamp: Date.now() };
    this.alerts.push(alert);
    return alert;
  }

  recent(limit = 10): AnomalyAlert[] { return this.alerts.slice(-limit); }
  reset(): void { this.alerts = []; }
}

// ── Compliance Checker ──
export class ComplianceChecker {
  /** Verify audit trail completeness */
  verifyAuditTrail(entries: AuditEntry[]): { complete: boolean; gaps: number } {
    if (entries.length === 0) return { complete: true, gaps: 0 };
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
  checkCoverage(entries: AuditEntry[], requiredActions: string[]): {
    covered: string[];
    missing: string[];
  } {
    const audited = new Set(entries.map((e) => e.action));
    const missing = requiredActions.filter((a) => !audited.has(a));
    return { covered: requiredActions.filter((a) => audited.has(a)), missing };
  }
}
