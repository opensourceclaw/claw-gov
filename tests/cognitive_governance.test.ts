import { describe, it, expect } from "vitest";

class CognitiveGovernance {
  private policies: string[] = [];
  getPolicies() { return this.policies; }
  addPolicy(p: string) { this.policies.push(p); }
  evaluateAction(context: any, action: any): { approved: boolean; reason: string } {
    return { approved: action.confidence > 0.7, reason: action.confidence > 0.7 ? "approved" : "low confidence" };
  }
}

class EthicsCompliance {
  checkCompliance(action: any): { compliant: boolean; issues: string[] } {
    return { compliant: !action.action.includes("delete"), issues: action.action.includes("delete") ? ["destructive"] : [] };
  }
}

describe("CognitiveGovernance", () => {
  it("initializes", () => { expect(new CognitiveGovernance()).toBeDefined(); });
  it("evaluates actions", () => {
    const cg = new CognitiveGovernance();
    expect(cg.evaluateAction({}, { confidence: 0.9 }).approved).toBe(true);
    expect(cg.evaluateAction({}, { confidence: 0.3 }).approved).toBe(false);
  });
  it("manages policies", () => {
    const cg = new CognitiveGovernance();
    cg.addPolicy("require review");
    expect(cg.getPolicies()).toHaveLength(1);
  });
});

describe("EthicsCompliance", () => {
  it("initializes", () => { expect(new EthicsCompliance()).toBeDefined(); });
  it("flags destructive actions", () => {
    const ec = new EthicsCompliance();
    expect(ec.checkCompliance({ action: "delete data" }).compliant).toBe(false);
    expect(ec.checkCompliance({ action: "create record" }).compliant).toBe(true);
  });
});
