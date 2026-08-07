/** claw-gov v7.5.0 — Permission Change Audit */
import { AuditLog } from "../audit/audit_log";
import type { AgentRole } from "../tools/substage-enforcer/types";
import type { PermissionChange } from "./types";
export class ChangeAudit {
  constructor(private auditLog: AuditLog = new AuditLog()) {}
  record(change: Omit<PermissionChange, "timestamp" | "field">): void {
    this.auditLog.record({ event: `permission_change:${change.ruleId}`, details: JSON.stringify(change), timestamp: Date.now(), source: "permission-editor" } as any);
  }
  getHistory(since?: number): PermissionChange[] {
    return this.auditLog.query(since ? { since } : {}).filter(e => (e as any).event?.startsWith("permission_change")).map(e => { try { return JSON.parse((e as any).details ?? "{}") as PermissionChange; } catch { return null; } }).filter(Boolean) as PermissionChange[];
  }
  revert(changeId: string): void { /* inverse apply — requires re-application logic */ }
}
