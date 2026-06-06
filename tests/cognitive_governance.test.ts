import { describe, it, expect } from "vitest";
import { CognitiveGovernance } from "../src/cognitive_governance";
import { EthicsCompliance } from "../src/ethics_compliance";

describe("CognitiveGovernance", () => {
  it("initializes", () => {
    const cg = new CognitiveGovernance();
    expect(cg).toBeDefined();
  });

  it("evaluates actions", () => {
    const cg = new CognitiveGovernance();
    const result = cg.evaluateAction({ task: "test" } as any, { action: "deploy", confidence: 0.8 } as any);
    expect(result).toBeDefined();
  });

  it("manages policies", () => {
    const cg = new CognitiveGovernance();
    const policies = cg.getPolicies();
    expect(Array.isArray(policies)).toBe(true);
  });
});

describe("EthicsCompliance", () => {
  it("initializes", () => {
    const ec = new EthicsCompliance();
    expect(ec).toBeDefined();
  });

  it("checks compliance", () => {
    const ec = new EthicsCompliance();
    const result = ec.checkCompliance({ action: "test", params: {} } as any);
    expect(result).toBeDefined();
  });
});
