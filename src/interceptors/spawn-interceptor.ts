/** claw-gov v7.8.0 — Spawn Interceptor (delegation gate, pure evaluation).
 *
 * Third role-gate dimension: runtime spawn. `evaluateSpawn(actor, target,
 * scope)` is pure — no I/O, no wall clock, no auto-approval. It resolves
 * legacy role aliases, applies governance hard exclusions first, then asks
 * PermissionMatrix for the `spawn:<target>` / `spawn` rule (default-deny).
 *
 * Boundary: inbox file delivery to a named agent is the sanctioned path and
 * does NOT pass through this gate; only runtime spawn is governed.
 *
 * The devclaw `before_tool_call` hook wiring is a follow-up cross-repo task;
 * this module only delivers the evaluation capability and the ledger.
 */

import { PermissionMatrix } from "../permissions/permission-matrix";
import {
  DELEGATION_ACTION,
  SPAWN_RESOURCE_PREFIX,
  canonicalAgentRole,
  isHardExcludedSpawnTarget,
} from "../permissions/delegation-policy";
import { DelegationLedger } from "../permissions/delegation-ledger";
import type { AgentRole } from "../tools/substage-enforcer/types";

export interface SpawnScope {
  /** Permission surface granted to the child, recorded verbatim. */
  readonly grantedScope?: string;
  /** Optional matrix override for hosts with extra rules (default: seeded matrix). */
  readonly matrix?: PermissionMatrix;
  /** `resolveRepoIdentity()` output; required for worktree-consistent ledgers. */
  readonly repoIdentity?: string | null;
  readonly sessionId?: string;
}

/** String shorthand: `evaluateSpawn(actor, target, "implementation")`. */
export type SpawnScopeInput = SpawnScope | string | undefined;

export interface SpawnDecision {
  readonly allowed: boolean;
  /** Canonical role when known, otherwise the trimmed raw actor id. */
  readonly actor: string;
  readonly actorRaw: string;
  /** Canonical role when known, otherwise the trimmed raw target id. */
  readonly target: string;
  readonly targetRaw: string;
  readonly resource: string;
  readonly action: "spawn";
  readonly grantedScope: string | null;
  readonly hardExcluded: boolean;
  readonly knownTarget: boolean;
  readonly reason: string;
  readonly repoIdentity: string | null;
}

function normalizeScope(scope: SpawnScopeInput): SpawnScope {
  if (typeof scope === "string") return { grantedScope: scope };
  return scope ?? {};
}

function decisionFor(
  actorRaw: string,
  targetRaw: string,
  scope: SpawnScope,
  overrides: Partial<SpawnDecision> = {}
): SpawnDecision {
  const actor = canonicalAgentRole(actorRaw) ?? actorRaw;
  const target = canonicalAgentRole(targetRaw);
  const targetId = target ?? targetRaw;
  return {
    allowed: false,
    actor,
    actorRaw,
    target: targetId,
    targetRaw,
    resource: `${SPAWN_RESOURCE_PREFIX}${targetId}`,
    action: DELEGATION_ACTION,
    grantedScope: typeof scope.grantedScope === "string" ? scope.grantedScope : null,
    hardExcluded: false,
    knownTarget: target !== null,
    reason: "",
    repoIdentity: typeof scope.repoIdentity === "string" ? scope.repoIdentity : null,
    ...overrides,
  };
}

/**
 * Pure delegation decision. Hard exclusions first (non-overridable), then the
 * matrix rule for `spawn:<target>`; unknown targets are denied before any
 * wildcard can match (the whitelist is closed over known AgentRoles).
 */
export function evaluateSpawn(
  actorInput: string,
  targetInput: string,
  scopeInput?: SpawnScopeInput
): SpawnDecision {
  const scope = normalizeScope(scopeInput);
  const actorRaw = typeof actorInput === "string" ? actorInput.trim() : "";
  const targetRaw = typeof targetInput === "string" ? targetInput.trim() : "";

  if (actorRaw === "" || targetRaw === "") {
    return decisionFor(actorRaw, targetRaw, scope, {
      reason: "Invalid spawn request: actor and target are required",
    });
  }

  const target = canonicalAgentRole(targetRaw);
  if (target !== null && isHardExcludedSpawnTarget(target)) {
    return decisionFor(actorRaw, targetRaw, scope, {
      hardExcluded: true,
      reason: `Hard-excluded spawn target: ${target} (governance policy)`,
    });
  }
  if (target === null) {
    return decisionFor(actorRaw, targetRaw, scope, {
      reason: `Unknown spawn target: ${targetRaw} (default-deny)`,
    });
  }

  const matrix = scope.matrix ?? new PermissionMatrix();
  const permission = matrix.checkPermission(
    (canonicalAgentRole(actorRaw) ?? actorRaw) as AgentRole,
    `${SPAWN_RESOURCE_PREFIX}${target}`,
    DELEGATION_ACTION
  );
  const base = decisionFor(actorRaw, targetRaw, scope);
  return {
    ...base,
    allowed: permission.allowed,
    reason: permission.allowed
      ? `Allowed: ${base.actor} may spawn ${target}`
      : (permission.reason ?? `Default-deny: no delegation rule for ${base.actor} → ${target}`),
  };
}

export interface SpawnInterceptorOptions {
  readonly matrix?: PermissionMatrix;
  readonly ledger?: DelegationLedger;
}

/** Stateful convenience wrapper: one matrix + optional append-only ledger. */
export class SpawnInterceptor {
  private readonly matrix: PermissionMatrix;
  private readonly ledger: DelegationLedger | undefined;

  constructor(opts: SpawnInterceptorOptions = {}) {
    this.matrix = opts.matrix ?? new PermissionMatrix();
    this.ledger = opts.ledger;
  }

  evaluateSpawn(actor: string, target: string, scope?: SpawnScopeInput): SpawnDecision {
    return evaluateSpawn(actor, target, { ...normalizeScope(scope), matrix: this.matrix });
  }

  /** Evaluate and append the decision to the ledger (allowed and denied). */
  checkAndRecord(actor: string, target: string, scope?: SpawnScopeInput): SpawnDecision {
    const normalized = normalizeScope(scope);
    const decision = this.evaluateSpawn(actor, target, { ...normalized, matrix: this.matrix });
    this.ledger?.record(
      {
        actor: decision.actor,
        delegationTarget: decision.target,
        grantedScope: decision.grantedScope,
        allowed: decision.allowed,
        reason: decision.reason,
        hardExcluded: decision.hardExcluded,
        resource: decision.resource,
      },
      { repoIdentity: decision.repoIdentity, sessionId: normalized.sessionId }
    );
    return decision;
  }

  getLedger(): DelegationLedger | undefined {
    return this.ledger;
  }
}
