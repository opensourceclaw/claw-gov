/** claw-gov v7.0.0 — Capability Layer Types */
import type { GovernanceResult, GovernanceMetrics } from "../models";
export interface PermissionResult {
    allowed: boolean;
    action: string;
    reason?: string;
    riskLevel?: string;
    requiresApproval?: boolean;
    violations?: string[];
}
export interface AuditRecord {
    action: string;
    agent?: string;
    outcome: "success" | "failure" | "blocked";
    details?: Record<string, unknown>;
}
export interface AuditResult {
    recorded: number;
    totalEntries: number;
}
export interface IGovernanceCapability {
    readonly name: "governance";
    readonly version: string;
    evaluatePolicy(action: {
        type: string;
        target?: string;
        parameters?: Record<string, unknown>;
    }): Promise<GovernanceResult>;
    checkPermission(action: string, params?: Record<string, unknown>): Promise<PermissionResult>;
    logAudit(entries: AuditRecord[]): Promise<AuditResult>;
    getMetrics(): Promise<GovernanceMetrics>;
    dispose(): Promise<void>;
}
