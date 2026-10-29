/** claw-gov v7.8.0 — delegation ledger: append-only records + query. */
import { describe, it, expect, beforeEach } from "vitest";
import { AuditLog } from "../../src/audit/audit_log";
import { DelegationLedger } from "../../src/permissions/delegation-ledger";
import type { DelegationRecordInput } from "../../src/permissions/delegation-ledger";

const base: DelegationRecordInput = {
  actor: "ArchitectAgent",
  delegationTarget: "CodeAgent",
  grantedScope: "implementation",
  allowed: true,
  reason: "Allowed: ArchitectAgent may spawn CodeAgent",
  hardExcluded: false,
  resource: "spawn:CodeAgent",
};

let audit: AuditLog;
let ledger: DelegationLedger;

beforeEach(() => {
  audit = new AuditLog();
  ledger = new DelegationLedger(audit);
});

describe("delegation ledger", () => {
  it("appends allowed and denied decisions with actor/target/scope/time", () => {
    ledger.record(base, { now: 1000, repoIdentity: "/repo/main", sessionId: "s-1" });
    ledger.record(
      { ...base, actor: "ArchitectAgent", delegationTarget: "Releaser", allowed: false, hardExcluded: true, reason: "Hard-excluded" },
      { now: 2000, repoIdentity: "/repo/main" }
    );

    const records = ledger.query();
    expect(records).toHaveLength(2);
    expect(records[0]).toMatchObject({
      id: "delegation-1",
      timestamp: 1000,
      actor: "ArchitectAgent",
      delegationTarget: "CodeAgent",
      grantedScope: "implementation",
      allowed: true,
      repoIdentity: "/repo/main",
    });
    expect(records[1]).toMatchObject({ timestamp: 2000, allowed: false, hardExcluded: true });
  });

  it("query filters by actor/target aliases, outcome, since, identity and limit", () => {
    ledger.record(base, { now: 1000, repoIdentity: "/repo/main" });
    ledger.record({ ...base, actor: "CodeAgent", allowed: false }, { now: 2000, repoIdentity: "/repo/wt" });
    ledger.record({ ...base, delegationTarget: "TestAgent", grantedScope: "acceptance" }, { now: 3000 });

    expect(ledger.query({ actor: "Friday" })).toHaveLength(2);
    expect(ledger.query({ target: "Jarvis" })).toHaveLength(2);
    expect(ledger.query({ target: "Edith" })).toHaveLength(1);
    expect(ledger.query({ allowed: false })).toHaveLength(1);
    expect(ledger.query({ since: 2500 })).toHaveLength(1);
    expect(ledger.query({ repoIdentity: "/repo/wt" })).toHaveLength(1);
    expect(ledger.query({ limit: 2 }).map((record) => record.timestamp)).toEqual([2000, 3000]);
  });

  it("mirrors every record into the audit store with additive details", () => {
    ledger.record(base, { now: 1000, repoIdentity: "/repo/main", sessionId: "s-9" });
    ledger.record({ ...base, allowed: false, reason: "denied" }, { now: 2000 });

    const entries = audit.query({ action: "delegation:spawn" });
    expect(entries).toHaveLength(2);
    expect(entries[0].outcome).toBe("success");
    expect(entries[1].outcome).toBe("blocked");
    expect(entries[0].metadata).toMatchObject({ delegationTarget: "CodeAgent", grantedScope: "implementation" });
    expect(JSON.parse(entries[1].details)).toMatchObject({
      delegationTarget: "CodeAgent",
      grantedScope: "implementation",
      allowed: false,
      hardExcluded: false,
      resource: "spawn:CodeAgent",
      repoIdentity: null,
    });
  });

  it("is append-only and returns defensive copies", () => {
    const first = ledger.record(base, { now: 1000 });
    ledger.record(base, { now: 2000 });
    expect(ledger.query()).toHaveLength(2);

    const copy = ledger.query()[0];
    (copy as { allowed: boolean }).allowed = false;
    expect(ledger.query()[0].allowed).toBe(true);
    expect(first.allowed).toBe(true);
  });

  it("AuditLog.query() without filters returns all entries (Edith F3)", () => {
    audit.record({
      action: "delegation:spawn",
      agent: "ArchitectAgent",
      sessionId: "s-1",
      outcome: "success",
      details: "{}",
      metadata: {},
    });
    expect(audit.query()).toHaveLength(1);
    expect(audit.query({ action: "delegation:spawn" })).toHaveLength(1);
  });
});
