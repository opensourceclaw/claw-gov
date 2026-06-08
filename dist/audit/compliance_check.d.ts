/** claw-gov Audit — Anomaly & Compliance */
import type { AuditEntry } from "./audit_log.js";
export interface AnomalyAlert {
    type: string;
    severity: "low" | "medium" | "high";
    description: string;
    timestamp: number;
    evidence: AuditEntry[];
}
export declare class AnomalyDetector {
    private alerts;
    /** Detect unusual spike in blocked actions */
    detectBlockSpike(recent: AuditEntry[], threshold?: number): AnomalyAlert | null;
    /** Detect repeated failures from same agent */
    detectAgentFailures(recent: AuditEntry[], threshold?: number): AnomalyAlert | null;
    private alert;
    recent(limit?: number): AnomalyAlert[];
    reset(): void;
}
export declare class ComplianceChecker {
    /** Verify audit trail completeness */
    verifyAuditTrail(entries: AuditEntry[]): {
        complete: boolean;
        gaps: number;
    };
    /** Check if all required actions are audited */
    checkCoverage(entries: AuditEntry[], requiredActions: string[]): {
        covered: string[];
        missing: string[];
    };
}
