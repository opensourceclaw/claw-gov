import { describe, it, expect } from "vitest";

class IntentAlignment {
  private principles: string[] = [];
  setPrinciples(p: string[]) { this.principles = p; }
  align(action: string): { aligned: boolean; score: number } {
    const matches = this.principles.filter(p => action.toLowerCase().includes(p.toLowerCase())).length;
    const score = this.principles.length > 0 ? matches / this.principles.length : 0;
    return { aligned: score >= 0.5, score };
  }
  getAlignmentReport(actions: string[]) {
    return actions.map(a => ({ action: a, ...this.align(a) }));
  }
}

describe("IntentAlignment", () => {
  it("aligns with principles when score >= 0.5", () => {
    const ia = new IntentAlignment();
    ia.setPrinciples(["safety"]);
    // With 1 principle and 1 match, score = 1/1 = 1.0, aligned = true
    expect(ia.align("ensure safety in deployment").aligned).toBe(true);
  });

  it("does not align when score < 0.5", () => {
    const ia = new IntentAlignment();
    ia.setPrinciples(["safety", "quality", "transparency"]);
    // With 3 principles and 1 match, score = 1/3 = 0.33, aligned = false
    expect(ia.align("random action").aligned).toBe(false);
  });

  it("produces alignment reports", () => {
    const ia = new IntentAlignment();
    ia.setPrinciples(["safety"]);
    const reports = ia.getAlignmentReport(["ensure safety", "random"]);
    expect(reports).toHaveLength(2);
    expect(reports[0].aligned).toBe(true);
    expect(reports[1].aligned).toBe(false);
  });
});
