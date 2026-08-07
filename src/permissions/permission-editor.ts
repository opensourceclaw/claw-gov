/** claw-gov v7.5.0 — Permission Editor */
import type { AgentRole } from "../tools/substage-enforcer/types";
import { PermissionMatrix } from "./permission-matrix";
import { ChangeAudit } from "./change-audit";
import type { PermissionRule, ValidationResult, PermissionView } from "./types";
export class PermissionEditor {
  constructor(private matrix: PermissionMatrix, private audit: ChangeAudit) {}
  viewPermissions(): PermissionView { return this.matrix.getView(); }
  grantPermission(rule: PermissionRule, changedBy: AgentRole, reason?: string): ValidationResult {
    const result = this.matrix.addRule(rule);
    if (result.valid) this.audit.record({ id: rule.id, changedBy, ruleId: rule.id, oldValue: null, newValue: rule, reason });
    return result;
  }
  revokePermission(ruleId: string, changedBy: AgentRole, reason?: string): ValidationResult {
    const existing = this.matrix.getView().rules.find(r => r.id === ruleId);
    if (!existing) return { valid: false, errors: [`Rule not found: ${ruleId}`] };
    this.matrix.removeRule(ruleId);
    this.audit.record({ id: `revoke-${ruleId}`, changedBy, ruleId, oldValue: existing, newValue: null, reason });
    return { valid: true, errors: [] };
  }
}
