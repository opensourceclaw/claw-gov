/** claw-gov v7.8.0 — delegation ledger (append-only audit store).
 *
 * Mirrors src/permissions/change-audit.ts: the records live in claw-gov's own
 * AuditLog, are append-only, and are queried by parsing the `details` JSON.
 * Additive fields `delegationTarget` / `grantedScope` follow the devclaw
 * autonomy_action field precedent; this module does not touch devclaw bundles
 * or PTB (host-side wiring is a follow-up cross-repo task).
 */

import { AuditLog } from "../audit/audit_log";
import { resolveRole } from "../tools/substage-enforcer/types";

export interface DelegationRecordInput {
  readonly actor: string;
  readonly delegationTarget: string;
  readonly grantedScope: string | null;
  readonly allowed: boolean;
  readonly reason: string;
  readonly hardExcluded: boolean;
  readonly resource?: string;
}

export interface DelegationRecord extends DelegationRecordInput {
  readonly id: string;
  /** ms epoch — caller may inject for deterministic audits. */
  readonly timestamp: number;
  readonly repoIdentity: string | null;
}

export interface DelegationQuery {
  readonly actor?: string;
  readonly target?: string;
  readonly allowed?: boolean;
  readonly since?: number;
  readonly repoIdentity?: string;
  /** Newest N records, insertion order (default 50, matching AuditLog). */
  readonly limit?: number;
}

export interface DelegationRecordOptions {
  readonly repoIdentity?: string | null;
  readonly sessionId?: string;
  readonly now?: number;
}

export class DelegationLedger {
  private readonly records: DelegationRecord[] = [];
  private counter = 0;

  constructor(private readonly auditLog: AuditLog = new AuditLog()) {}

  /** Append one delegation decision (allowed and denied are both audited). */
  record(input: DelegationRecordInput, opts: DelegationRecordOptions = {}): DelegationRecord {
    const timestamp =
      typeof opts.now === "number" && Number.isFinite(opts.now) ? opts.now : Date.now();
    const record: DelegationRecord = {
      id: `delegation-${++this.counter}`,
      timestamp,
      actor: resolveRole(input.actor),
      delegationTarget: input.delegationTarget,
      grantedScope: input.grantedScope,
      allowed: input.allowed,
      reason: input.reason,
      hardExcluded: input.hardExcluded,
      ...(input.resource !== undefined ? { resource: input.resource } : {}),
      repoIdentity: opts.repoIdentity ?? null,
    };
    this.records.push(record);

    this.auditLog.record({
      action: "delegation:spawn",
      agent: record.actor,
      sessionId: opts.sessionId ?? "system",
      outcome: record.allowed ? "success" : "blocked",
      details: JSON.stringify({
        delegationTarget: record.delegationTarget,
        grantedScope: record.grantedScope,
        allowed: record.allowed,
        reason: record.reason,
        hardExcluded: record.hardExcluded,
        resource: record.resource ?? null,
        repoIdentity: record.repoIdentity,
      }),
      metadata: {
        delegationTarget: record.delegationTarget,
        grantedScope: record.grantedScope,
        hardExcluded: record.hardExcluded,
      },
    });
    return { ...record };
  }

  /** Read-only query; returned records are copies. */
  query(filters: DelegationQuery = {}): DelegationRecord[] {
    let results = this.records;
    if (filters.actor !== undefined) {
      const actor = resolveRole(filters.actor);
      results = results.filter((record) => record.actor === actor);
    }
    if (filters.target !== undefined) {
      const target = resolveRole(filters.target);
      results = results.filter(
        (record) => record.delegationTarget === filters.target || record.delegationTarget === target
      );
    }
    if (filters.allowed !== undefined) {
      results = results.filter((record) => record.allowed === filters.allowed);
    }
    if (filters.since !== undefined) {
      results = results.filter((record) => record.timestamp >= filters.since!);
    }
    if (filters.repoIdentity !== undefined) {
      results = results.filter((record) => record.repoIdentity === filters.repoIdentity);
    }
    return results.slice(-(filters.limit ?? 50)).map((record) => ({ ...record }));
  }

  /** AuditLog mirror (for tests / host diagnostics); the ledger stays append-only. */
  getAuditLog(): AuditLog {
    return this.auditLog;
  }
}
