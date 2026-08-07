/** claw-gov v7.5.0 — Escalation Manager */
import type { AgentRole } from "../tools/substage-enforcer/types";
import type { EscalationToken, ValidationResult } from "./types";
export class EscalationManager {
  private tokens: EscalationToken[] = [];
  escalate(role: AgentRole, permissions: string[], durationMs: number, issuedBy: AgentRole, reason: string): ValidationResult {
    const now = Date.now();
    const token: EscalationToken = { id: `esc-${now}`, role, permissions, expiresAt: now + durationMs, issuedAt: now, issuedBy, reason };
    this.tokens.push(token);
    return { valid: true, errors: [] };
  }
  checkExpired(): void { const now = Date.now(); this.tokens = this.tokens.filter(t => t.expiresAt > now); }
  getActiveEscalations(): EscalationToken[] { this.checkExpired(); return [...this.tokens]; }
  revokeEscalation(id: string): void { this.tokens = this.tokens.filter(t => t.id !== id); }
}
