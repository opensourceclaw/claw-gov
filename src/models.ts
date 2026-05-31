// claw-gov v5.0.0 — Core data models (TypeScript)

export type ActionType = "query" | "create" | "modify" | "delete" | "execute" | "communicate";
export type RiskLevel = "low" | "medium" | "high" | "critical";

export interface Action {
  action_type: ActionType;
  target: string;
  parameters: Record<string, unknown>;
  context: Record<string, unknown> | null;
  timestamp: string;
}

export interface Intent {
  action_type: string; target: string;
  parameters: Record<string, unknown>;
  confidence: number; raw_input: string | null;
  timestamp: string; is_valid: boolean; violations: string[];
}

export interface GovernanceResult {
  approved: boolean;
  violations: string[];
  metadata: Record<string, unknown>;
  timestamp: string;
}

export interface ValidationResult {
  passed: boolean; violations: string[]; risk: RiskLevel;
  reason: string; level: number;
}

export function createAction(target: string, type: ActionType = "modify",
  ctx: Record<string, unknown> | null = null): Action {
  return { action_type: type, target, parameters: {}, context: ctx,
           timestamp: new Date().toISOString() };
}

export function createGovernanceResult(approved: boolean, violations: string[] = [],
  meta: Record<string, unknown> = {}): GovernanceResult {
  return { approved, violations, metadata: meta, timestamp: new Date().toISOString() };
}
