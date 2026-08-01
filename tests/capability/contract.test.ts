/** claw-gov v7.0.0 — IGovernanceCapability Contract Tests */
import { describe, it, expect } from "vitest";
import { GovernanceCapability } from "../../src/capability/governance-capability";
import type { IGovernanceCapability } from "../../src/capability/types";

describe("IGovernanceCapability Contract", () => {
  it("GovernanceCapability satisfies IGovernanceCapability", () => {
    const cap: IGovernanceCapability = new GovernanceCapability();
    expect(cap.name).toBe("governance");
    expect(cap.version).toBe("7.0.0");
    expect(typeof cap.evaluatePolicy).toBe("function");
    expect(typeof cap.checkPermission).toBe("function");
    expect(typeof cap.logAudit).toBe("function");
    expect(typeof cap.getMetrics).toBe("function");
    expect(typeof cap.dispose).toBe("function");
  });

  it("all methods return Promises", async () => {
    const cap = new GovernanceCapability();
    const p1 = cap.evaluatePolicy({ type: "query", target: "t" });
    const p2 = cap.checkPermission("test");
    const p3 = cap.logAudit([{ action: "t", outcome: "success" }]);
    const p4 = cap.getMetrics();
    expect(p1).toBeInstanceOf(Promise);
    expect(p2).toBeInstanceOf(Promise);
    expect(p3).toBeInstanceOf(Promise);
    expect(p4).toBeInstanceOf(Promise);
    await Promise.all([p1, p2, p3, p4]);
    await cap.dispose();
  });

  it("evaluatePolicy returns GovernanceResult", async () => {
    const cap = new GovernanceCapability();
    const r = await cap.evaluatePolicy({ type: "query", target: "t" });
    expect(r).toHaveProperty("approved");
    expect(r).toHaveProperty("violations");
    expect(r).toHaveProperty("metadata");
    await cap.dispose();
  });

  it("logAudit returns correct counts", async () => {
    const cap = new GovernanceCapability();
    const r = await cap.logAudit([{ action: "a", outcome: "success" }]);
    expect(r.recorded).toBe(1);
    await cap.dispose();
  });
});
