/** claw-gov v7.8.0 — delegation (spawn) policy surface.
 *
 * Third role-gate dimension: file / tool / actor. A runtime spawn is governed
 * as `spawn:<targetAgentId>` with action `spawn`; the permission matrix keeps
 * the same allowed/reason contract as the existing dimensions.
 *
 * Boundary (explicit, to avoid double control): inbox file delivery to a named
 * agent is the sanctioned delegation path and does NOT pass through this gate.
 * Only runtime spawn / delegate calls are evaluated.
 */

import { resolveRole } from "../tools/substage-enforcer/types";
import type { AgentRole, PermissionRule } from "./types";

export const DELEGATION_ACTION = "spawn";
export const SPAWN_RESOURCE_PREFIX = "spawn:";

export const AGENT_ROLES: readonly AgentRole[] = [
  "ArchitectAgent",
  "CodeAgent",
  "TestAgent",
  "ProductOwner",
  "Releaser",
  "System",
];

/**
 * Governance hard exclusions — evaluated before any rule lookup, so neither
 * an explicit allow rule nor a wildcard can override them. The only way to
 * change this list is an audited code change to this table.
 *
 * ArchitectAgent: legislator/planner authority — a spawned copy could
 * re-delegate and multiply governance authority.
 * ProductOwner: human decision authority — never a runtime target.
 * Releaser: release authority — delegation must not duplicate it.
 * System: internal identity, not an agent.
 */
export const GOVERNANCE_HARD_EXCLUDE_SPAWN_TARGETS: readonly AgentRole[] = [
  "ArchitectAgent",
  "ProductOwner",
  "Releaser",
  "System",
];

/** Written into every seeded delegation rule's conditions. */
export const DELEGATION_BOUNDARY =
  "Runtime spawn only: inbox file delivery to a named agent is the sanctioned path and is not governed by this gate (no double control).";

const DELEGATION_CONDITIONS: Readonly<Record<string, unknown>> = {
  boundary: DELEGATION_BOUNDARY,
  inboxBypass: true,
};

/**
 * Minimal seeded whitelist: only the planner may delegate, and only to the
 * two runtime producers. Everything else is default-deny; hosts may add
 * rules for non-excluded targets, but never for the hard-exclusion table.
 */
export const DEFAULT_DELEGATION_RULES: readonly PermissionRule[] = [
  {
    id: "delegation-architect-to-code",
    role: "ArchitectAgent",
    resource: "spawn:CodeAgent",
    action: DELEGATION_ACTION,
    allowed: true,
    conditions: { ...DELEGATION_CONDITIONS },
  },
  {
    id: "delegation-architect-to-test",
    role: "ArchitectAgent",
    resource: "spawn:TestAgent",
    action: DELEGATION_ACTION,
    allowed: true,
    conditions: { ...DELEGATION_CONDITIONS },
  },
];

/** `spawn:<target>` → canonical target id (aliases resolved); null otherwise. */
export function spawnTargetOf(resource: string): string | null {
  if (typeof resource !== "string" || !resource.startsWith(SPAWN_RESOURCE_PREFIX)) return null;
  const raw = resource.slice(SPAWN_RESOURCE_PREFIX.length).trim();
  if (raw === "") return null;
  return resolveRole(raw);
}

/** Canonical role when the value names a known agent role, else null. */
export function canonicalAgentRole(value: string): AgentRole | null {
  if (typeof value !== "string" || value.trim() === "") return null;
  const role = resolveRole(value.trim());
  return AGENT_ROLES.includes(role) ? role : null;
}

export function isHardExcludedSpawnTarget(target: string): boolean {
  const role = canonicalAgentRole(target);
  return role !== null && GOVERNANCE_HARD_EXCLUDE_SPAWN_TARGETS.includes(role);
}
