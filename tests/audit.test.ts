import { describe, it, expect } from "vitest";
import { parseConstitution, RuleValidator } from "../src/constitution/policy_engine";
import { AuditLog } from "../src/audit/audit_log";
import { AnomalyDetector, ComplianceChecker } from "../src/audit/compliance_check";

// ── Constitution ──
describe("parseConstitution", () => {
  it("parses YAML-like constitution", () => {
    const yaml = `
name: security-policy
version: "1.0"
- id: no-secrets
  name: No Secrets in Code
  description: Prevent secret leakage
  severity: critical
  condition: contains_secret
  action: deny
- id: token-limit
  name: Token Limit
  description: Prevent excessive token usage
  severity: warning
  condition: has_tokens > 100000
  action: warn
`;
    const c = parseConstitution(yaml);
    expect(c.name).toBe("security-policy");
    expect(c.rules).toHaveLength(2);
    expect(c.rules[0].id).toBe("no-secrets");
    expect(c.rules[0].severity).toBe("critical");
  });
});

describe("RuleValidator", () => {
  const validator = new RuleValidator();
  const constitution = parseConstitution(`
name: test
version: "1"
- id: r1
  name: Test Rule
  severity: critical
  condition: contains_secret
  action: deny
- id: r2
  name: Token Limit
  severity: warning
  condition: has_tokens > 1000
  action: warn
`);

  it("validates with no violations", () => {
    const r = validator.validate(constitution, { tokenCount: 100 });
    expect(r.valid).toBe(true);
  });

  it("detects secret leakage", () => {
    const r = validator.validate(constitution, { password: "abc123" });
    expect(r.valid).toBe(false);
    expect(r.violations[0].rule.id).toBe("r1");
  });

  it("warns on token limit exceeded", () => {
    const r = validator.validate(constitution, { tokenCount: 5000 });
    expect(r.warnings.length).toBeGreaterThan(0);
  });
});

// ── Audit Log ──
describe("AuditLog", () => {
  let log: AuditLog;
  beforeEach(() => { log = new AuditLog(); });

  it("records entries", () => {
    log.record({ action: "deploy", agent: "stark", sessionId: "s1", outcome: "success", details: "deployed v2", metadata: {} });
    expect(log.length).toBe(1);
  });

  it("queries by outcome", () => {
    log.record({ action: "read", agent: "a", sessionId: "s1", outcome: "success", details: "", metadata: {} });
    log.record({ action: "delete", agent: "b", sessionId: "s2", outcome: "blocked", details: "", metadata: {} });
    const blocked = log.query({ outcome: "blocked" });
    expect(blocked).toHaveLength(1);
  });

  it("queries by agent", () => {
    log.record({ action: "read", agent: "pepper", sessionId: "s1", outcome: "success", details: "", metadata: {} });
    log.record({ action: "read", agent: "stark", sessionId: "s2", outcome: "success", details: "", metadata: {} });
    expect(log.query({ agent: "stark" })).toHaveLength(1);
  });

  it("returns stats", () => {
    log.record({ action: "deploy", agent: "a", sessionId: "s1", outcome: "success", details: "", metadata: {} });
    log.record({ action: "deploy", agent: "a", sessionId: "s2", outcome: "blocked", details: "", metadata: {} });
    log.record({ action: "read", agent: "b", sessionId: "s3", outcome: "failure", details: "", metadata: {} });
    const stats = log.getStats();
    expect(stats.total).toBe(3);
    expect(stats.blocked).toBe(1);
    expect(stats.failures).toBe(1);
  });
});

// ── Anomaly Detector ──
describe("AnomalyDetector", () => {
  it("detects block spike", () => {
    const d = new AnomalyDetector();
    const entries = Array.from({ length: 5 }, (_, i) => ({
      id: `${i}`, timestamp: Date.now() + i, action: "delete", agent: "a",
      sessionId: "s", outcome: "blocked" as const, details: "", metadata: {},
    }));
    const alert = d.detectBlockSpike(entries);
    expect(alert).not.toBeNull();
    expect(alert!.type).toBe("block_spike");
  });

  it("returns null when no spike", () => {
    const d = new AnomalyDetector();
    const entries = Array.from({ length: 2 }, (_, i) => ({
      id: `${i}`, timestamp: Date.now() + i, action: "read", agent: "a",
      sessionId: "s", outcome: "success" as const, details: "", metadata: {},
    }));
    expect(d.detectBlockSpike(entries)).toBeNull();
  });
});

// ── Compliance Checker ──
describe("ComplianceChecker", () => {
  it("verifies audit trail completeness", () => {
    const cc = new ComplianceChecker();
    const now = Date.now();
    const entries = [
      { id: "1", timestamp: now, action: "read", agent: "a", sessionId: "s", outcome: "success" as const, details: "", metadata: {} },
      { id: "2", timestamp: now + 1000, action: "write", agent: "a", sessionId: "s", outcome: "success" as const, details: "", metadata: {} },
    ];
    expect(cc.verifyAuditTrail(entries).complete).toBe(true);
  });

  it("checks coverage", () => {
    const cc = new ComplianceChecker();
    const entries: any[] = [
      { id: "1", timestamp: 1, action: "read", agent: "a", sessionId: "s", outcome: "success", details: "", metadata: {} },
      { id: "2", timestamp: 2, action: "write", agent: "a", sessionId: "s", outcome: "success", details: "", metadata: {} },
    ];
    const result = cc.checkCoverage(entries, ["read", "write", "delete"]);
    expect(result.covered).toEqual(["read", "write"]);
    expect(result.missing).toEqual(["delete"]);
  });
});
