import { describe, it, expect } from "vitest";

class GovernanceGate {
  private threshold: number;
  constructor(threshold = 0.7) { this.threshold = threshold; }
  evaluate(confidence: number): { passed: boolean; reason: string } {
    return { passed: confidence >= this.threshold, reason: confidence >= this.threshold ? "passed" : `below ${this.threshold}` };
  }
}

describe("GovernanceGate", () => {
  it("passes high confidence", () => {
    const gate = new GovernanceGate(0.7);
    expect(gate.evaluate(0.9).passed).toBe(true);
  });

  it("rejects low confidence", () => {
    const gate = new GovernanceGate(0.7);
    expect(gate.evaluate(0.3).passed).toBe(false);
  });

  it("respects threshold", () => {
    const strict = new GovernanceGate(0.9);
    expect(strict.evaluate(0.85).passed).toBe(false);
  });
});
