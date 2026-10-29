/** claw-gov v7.8.0 — spawn gate three states (task acceptance). */
import { describe, it, expect } from "vitest";
import { evaluateSpawn, SpawnInterceptor } from "../../src/interceptors/spawn-interceptor";
import { PermissionMatrix } from "../../src/permissions/permission-matrix";
import { DelegationLedger } from "../../src/permissions/delegation-ledger";
import { AuditLog } from "../../src/audit/audit_log";
import { DELEGATION_BOUNDARY } from "../../src/permissions/delegation-policy";

describe("spawn gate — three states", () => {
  it("whitelisted: ArchitectAgent may spawn CodeAgent / TestAgent", () => {
    for (const target of ["CodeAgent", "TestAgent"]) {
      const decision = evaluateSpawn("ArchitectAgent", target);
      expect(decision.allowed).toBe(true);
      expect(decision.reason).toContain("may spawn");
      expect(decision.resource).toBe(`spawn:${target}`);
      expect(decision.hardExcluded).toBe(false);
      expect(decision.knownTarget).toBe(true);
    }
  });

  it("legacy aliases resolve to canonical roles", () => {
    expect(evaluateSpawn("Friday", "Jarvis").allowed).toBe(true);
    expect(evaluateSpawn("Friday", "Edith").allowed).toBe(true);
    expect(evaluateSpawn("Friday", "Jarvis").actor).toBe("ArchitectAgent");
    expect(evaluateSpawn("Friday", "Jarvis").target).toBe("CodeAgent");
  });

  it("outside the whitelist: default-deny with a reason", () => {
    const decision = evaluateSpawn("CodeAgent", "CodeAgent");
    expect(decision.allowed).toBe(false);
    expect(decision.hardExcluded).toBe(false);
    expect(decision.reason).toMatch(/No rule found|default-deny/i);
  });

  it("unknown target: default-deny, never guessed as a role", () => {
    const decision = evaluateSpawn("ArchitectAgent", "DeployAgent");
    expect(decision.allowed).toBe(false);
    expect(decision.knownTarget).toBe(false);
    expect(decision.reason).toContain("Unknown spawn target");
  });

  it("hard exclusions: non-overridable by explicit allow or wildcard rules", () => {
    const matrix = new PermissionMatrix();
    expect(
      matrix.addRule({ id: "allow-peter", role: "ArchitectAgent", resource: "spawn:ProductOwner", action: "spawn", allowed: true }).valid
    ).toBe(true);
    expect(
      matrix.addRule({ id: "wildcard-spawn", role: "ArchitectAgent", resource: "*", action: "spawn", allowed: true }).valid
    ).toBe(true);

    for (const target of ["ArchitectAgent", "ProductOwner", "Releaser", "System"]) {
      const decision = evaluateSpawn("ArchitectAgent", target, { matrix });
      expect(decision.allowed).toBe(false);
      expect(decision.hardExcluded).toBe(true);
      expect(decision.reason).toContain("Hard-excluded");
    }
    expect(evaluateSpawn("ArchitectAgent", "Peter", { matrix }).hardExcluded).toBe(true);
    // The whitelist is closed over known AgentRoles: a wildcard cannot invent one.
    const unknown = evaluateSpawn("ArchitectAgent", "DeployAgent", { matrix });
    expect(unknown.allowed).toBe(false);
    expect(unknown.reason).toContain("Unknown spawn target");
  });

  it("scope surfaces are recorded, not invented", () => {
    const withScope = evaluateSpawn("ArchitectAgent", "CodeAgent", "implementation");
    expect(withScope.grantedScope).toBe("implementation");
    expect(evaluateSpawn("ArchitectAgent", "CodeAgent").grantedScope).toBeNull();
    expect(evaluateSpawn("", "CodeAgent").reason).toContain("Invalid spawn request");
    expect(evaluateSpawn("ArchitectAgent", "").allowed).toBe(false);
  });

  it("evaluation is pure — identical inputs, identical decisions", () => {
    expect(evaluateSpawn("ArchitectAgent", "TestAgent", { grantedScope: "acceptance" })).toEqual(
      evaluateSpawn("ArchitectAgent", "TestAgent", { grantedScope: "acceptance" })
    );
  });

  it("boundary is explicit: inbox delivery bypasses this gate", () => {
    expect(DELEGATION_BOUNDARY).toContain("inbox");
    expect(DELEGATION_BOUNDARY).toContain("not governed");
  });
});

describe("spawn interceptor — ledger integration", () => {
  it("records allowed and denied decisions with additive fields", () => {
    const audit = new AuditLog();
    const ledger = new DelegationLedger(audit);
    const interceptor = new SpawnInterceptor({ ledger });

    interceptor.checkAndRecord("ArchitectAgent", "CodeAgent", {
      grantedScope: "implementation",
      repoIdentity: "/repo/main",
      sessionId: "s-1",
    });
    interceptor.checkAndRecord("CodeAgent", "TestAgent", { grantedScope: "verification" });
    interceptor.checkAndRecord("ArchitectAgent", "Releaser", { grantedScope: "release" });

    const records = ledger.query();
    expect(records).toHaveLength(3);
    expect(records[0]).toMatchObject({
      actor: "ArchitectAgent",
      delegationTarget: "CodeAgent",
      grantedScope: "implementation",
      allowed: true,
      repoIdentity: "/repo/main",
    });
    expect(records[1].allowed).toBe(false);
    expect(records[2].hardExcluded).toBe(true);

    expect(ledger.query({ actor: "Friday" })).toHaveLength(2);
    expect(ledger.query({ target: "Jarvis" })).toHaveLength(1);
    expect(ledger.query({ allowed: false })).toHaveLength(2);

    const auditEntries = audit.query({ action: "delegation:spawn" });
    expect(auditEntries.map((entry) => entry.outcome)).toEqual(["success", "blocked", "blocked"]);
    expect(JSON.parse(auditEntries[0].details)).toMatchObject({
      delegationTarget: "CodeAgent",
      grantedScope: "implementation",
      repoIdentity: "/repo/main",
    });
    expect(interceptor.getLedger()).toBe(ledger);
  });
});
