/** claw-gov v7.0.0 — GovernanceCapability Implementation */
import type { GovernanceResult, GovernanceMetrics } from "../models";
import type { IGovernanceCapability, PermissionResult, AuditRecord, AuditResult } from "./types";
export declare class GovernanceCapability implements IGovernanceCapability {
    readonly name: "governance";
    readonly version = "7.0.0";
    private cognitive;
    private actionValidator;
    private safety;
    private auditLog;
    private disposed;
    evaluatePolicy(input: {
        type: string;
        target?: string;
        parameters?: Record<string, unknown>;
    }): Promise<GovernanceResult>;
    checkPermission(action: string, params?: Record<string, unknown>): Promise<PermissionResult>;
    logAudit(entries: AuditRecord[]): Promise<AuditResult>;
    getMetrics(): Promise<GovernanceMetrics>;
    dispose(): Promise<void>;
    private checkDisposed;
}
