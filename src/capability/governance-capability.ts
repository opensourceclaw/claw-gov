/** claw-gov v7.0.0 — GovernanceCapability Implementation */

import { CognitiveGovernance } from "../cognitive_governance";
import { ActionValidator } from "../hooks/action_validator";
import { SafetyBoundaries } from "../safety_boundaries";
import { AuditLog } from "../audit/index";
import { createAction } from "../models";
import type { ActionType, Action, GovernanceResult, GovernanceMetrics } from "../models";
import type {
  IGovernanceCapability, PermissionResult, AuditRecord, AuditResult,
} from "./types";

function toActionType(t: string): ActionType {
  const valid: ActionType[] = ["query", "create", "modify", "delete", "execute", "communicate"];
  return valid.includes(t as ActionType) ? (t as ActionType) : "modify";
}

export class GovernanceCapability implements IGovernanceCapability {
  readonly name = "governance" as const;
  readonly version = "7.0.0";

  private cognitive = new CognitiveGovernance();
  private actionValidator = new ActionValidator();
  private safety = new SafetyBoundaries();
  private auditLog = new AuditLog();
  private disposed = false;

  async evaluatePolicy(input: { type: string; target?: string; parameters?: Record<string, unknown> }): Promise<GovernanceResult> {
    this.checkDisposed();
    const action: Action = createAction(
      input.target ?? input.type,
      toActionType(input.type),
      null,
    );
    action.parameters = input.parameters ?? {};
    return this.cognitive.governAction(action);
  }

  async checkPermission(action: string, params?: Record<string, unknown>): Promise<PermissionResult> {
    this.checkDisposed();
    const avResult = this.actionValidator.validate(action, params);

    const safetyAction: Action = createAction(action, "execute", null);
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

  async logAudit(entries: AuditRecord[]): Promise<AuditResult> {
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

  async getMetrics(): Promise<GovernanceMetrics> {
    this.checkDisposed();
    return this.cognitive.getMetrics();
  }

  async dispose(): Promise<void> {
    if (this.disposed) return;
    this.auditLog.reset();
    this.disposed = true;
  }

  private checkDisposed(): void { if (this.disposed) throw new Error("GovernanceCapability disposed"); }
}
