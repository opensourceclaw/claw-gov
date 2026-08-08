/** claw-gov v7.5.0 — Permission Change Audit */
import { AuditLog } from "../audit/audit_log";
import type { AgentRole } from "../tools/substage-enforcer/types";
import type { PermissionChange } from "./types";
export class ChangeAudit {
  constructor(private auditLog: AuditLog = new AuditLog()) {}
  record(change: Omit<PermissionChange, "timestamp" | "field">): void {
    this.auditLog.record({ action: `permission_change:${change.ruleId}`, details: JSON.stringify(change), agent: "permission-editor", sessionId: "system", outcome: "success", metadata: {} });
  }
  getHistory(since?: number): PermissionChange[] {
    return this.auditLog.query(since ? { since } : {}).filter(e => e.action?.startsWith("permission_change")).map(e => { try { return JSON.parse(e.details ?? "{}") as PermissionChange; } catch { return null; } }).filter(Boolean) as PermissionChange[];
  }
  revert(changeId: string): void { /* inverse apply — requires re-application logic */ }
}
