/** claw-gov v7.0.0 — GovernanceCapability Tests */
import { describe, it, expect, beforeEach } from "vitest";
import { GovernanceCapability } from "../../src/capability/governance-capability";

describe("GovernanceCapability", () => {
  let cap: GovernanceCapability;

  beforeEach(() => {
    cap = new GovernanceCapability();
  });

  it("should have name 'governance'", () => {
    expect(cap.name).toBe("governance");
  });

  it("should have version '7.0.0'", () => {
    expect(cap.version).toBe("7.0.0");
  });

  it("should evaluate a policy", async () => {
    const result = await cap.evaluatePolicy({ type: "query", target: "test-query" });
    expect(result).toHaveProperty("approved");
    expect(result).toHaveProperty("violations");
    expect(result).toHaveProperty("timestamp");
  });

  it("should check permission for valid action", async () => {
    const result = await cap.checkPermission("read_file", { path: "/tmp/test" });
    expect(result).toHaveProperty("allowed");
    expect(result).toHaveProperty("action", "read_file");
  });

  it("should audit events", async () => {
    const result = await cap.logAudit([
      { action: "test", outcome: "success" },
      { action: "test2", outcome: "blocked", agent: "agent-1" },
    ]);
    expect(result.recorded).toBe(2);
    expect(result.totalEntries).toBe(2);
  });

  it("should get metrics", async () => {
    const metrics = await cap.getMetrics();
    expect(metrics).toHaveProperty("total_requests");
    expect(metrics).toHaveProperty("approved_requests");
    expect(metrics).toHaveProperty("rejected_requests");
  });

  it("should dispose cleanly", async () => {
    await cap.dispose();
    await expect(cap.getMetrics()).rejects.toThrow("disposed");
  });

  it("dispose should be idempotent", async () => {
    await cap.dispose();
    await cap.dispose();
  });
});
