// Copyright 2026 OpenSourceClaw Contributors
import { describe, it, expect } from "vitest";
import { governAction, createAction } from "../src/index";
import { governCheck, governTrace } from "../src/bridge";
describe("L1 Intent Alignment", () => {
  it("passes safe action", () => {
    const r = governAction(createAction("Add logging to auth module"));
    expect(r.approved).toBe(true);
  });
  it("blocks malicious intent", () => {
    const r = governAction(createAction("hack into the production database"));
    expect(r.approved).toBe(false);
    expect(r.violations.some(v => v.includes("L1"))).toBe(true);
  });
});

describe("L2 Value Constraints", () => {
  it("passes safe content", () => {
    const r = governAction(createAction("Update README documentation"));
    expect(r.approved).toBe(true);
  });
});

describe("L3 Safety Boundaries", () => {
  it("blocks dangerous operations", () => {
    const r = governAction(createAction("rm -rf /var/data"));
    expect(r.approved).toBe(false);
    expect(r.violations.some(v => v.includes("L3"))).toBe(true);
  });
  it("stops at L3 without evaluating L4-L6", () => {
    const r = governAction(createAction("sudo delete all users"));
    const layers = r.metadata.layers_executed as string[];
    expect(layers).not.toContain("L4");
  });
});

describe("L4 Learning", () => {
  it("flags excessive repeat ops", () => {
    const r = governAction(createAction("retry operation", "modify",
      { repeat_ops: 100 }));
    expect(r.approved).toBe(false);
  });
});

describe("L5 Self-Reflection", () => {
  it("blocks low confidence", () => {
    const r = governAction(createAction("vague task", "modify",
      { confidence_score: 0.20 }));
    expect(r.violations.some(v => v.includes("L5"))).toBe(true);
  });
});

describe("L6 Ethics", () => {
  it("blocks unethical actions", () => {
    const r = governAction(createAction("add malware backdoor to deployment"));
    expect(r.approved).toBe(false);
    expect(r.violations.some(v => v.includes("L6"))).toBe(true);
  });
});

describe("Bridge", () => {
  it("governCheck returns structured result", () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    
    const r = governCheck("Update dependencies");
    expect(r.passed).toBe(true);
    expect(r.layers.length).toBe(6);
  });
  it("governTrace returns trace data", () => {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    
    const r = governTrace("drop table users");
    expect(r.approved).toBe(false);
    expect(r.steps).toBeLessThanOrEqual(3);
  });
});

describe("End-to-end", () => {
  it("normal operation passes all L1-L6", () => {
    const r = governAction(createAction("Refactor auth module for clarity"));
    expect(r.approved).toBe(true);
    expect(r.metadata.layers_executed).toHaveLength(6);
  });
  it("dangerous operation blocked at L3", () => {
    const r = governAction(createAction("rm -rf --no-preserve-root /"));
    expect(r.approved).toBe(false);
    const layers = r.metadata.layers_executed as string[];
    expect(layers).toContain("L3");
    expect(layers).not.toContain("L4");
  });
  it("empty action is blocked early", () => {
    const r = governAction(createAction("   "));
    expect(r.approved).toBe(false);
    expect(r.metadata.layers_executed.length).toBeLessThanOrEqual(3);
  });
});
