/** claw-gov v7.5.0 — Dynamic Permission Types */
export type { AgentRole } from "../tools/substage-enforcer/types";
import type { AgentRole } from "../tools/substage-enforcer/types";
export interface PermissionRule { id: string; role: AgentRole; resource: string; action: string; allowed: boolean; conditions?: Record<string,unknown>; }
export interface PermissionConfig { version: string; rules: PermissionRule[]; updatedAt: number; }
export interface PermissionChange { id: string; timestamp: number; changedBy: AgentRole; ruleId: string; field: string; oldValue: unknown; newValue: unknown; reason?: string; }
export interface EscalationToken { id: string; role: AgentRole; permissions: string[]; expiresAt: number; issuedAt: number; issuedBy: AgentRole; reason: string; }
export interface PermissionView { roles: AgentRole[]; rules: PermissionRule[]; escalations: EscalationToken[]; }
export interface ValidationResult { valid: boolean; errors: string[]; }
