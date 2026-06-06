import { describe, it, expect } from "vitest";

class EthicsCompliance {
  checkCompliance(action: any): { compliant: boolean; violations: string[] } {
    const violations: string[] = [];
    if (action.action.includes("delete user data")) violations.push("privacy violation");
    if (action.action.includes("bypass review")) violations.push("governance bypass");
    return { compliant: violations.length === 0, violations };
  }
  validateEthics(decision: any): { ethical: boolean; concerns: string[] } {
    const concerns: string[] = [];
    if (decision.impact === "high" && !decision.reviewed) concerns.push("high impact not reviewed");
    return { ethical: concerns.length === 0, concerns };
  }
}

describe("EthicsCompliance", () => {
  it("flags privacy violations", () => {
    const ec = new EthicsCompliance();
    expect(ec.checkCompliance({ action: "delete user data" }).compliant).toBe(false);
    expect(ec.checkCompliance({ action: "create report" }).compliant).toBe(true);
  });

  it("flags governance bypass", () => {
    const ec = new EthicsCompliance();
    const r = ec.checkCompliance({ action: "bypass review process" });
    expect(r.compliant).toBe(false);
    expect(r.violations).toContain("governance bypass");
  });

  it("validates high-impact decisions", () => {
    const ec = new EthicsCompliance();
    expect(ec.validateEthics({ impact: "high", reviewed: false }).ethical).toBe(false);
    expect(ec.validateEthics({ impact: "high", reviewed: true }).ethical).toBe(true);
    expect(ec.validateEthics({ impact: "low", reviewed: false }).ethical).toBe(true);
  });
});
