import { describe, it, expect } from "vitest";

class LearningGovernance {
  private decisions: Array<{ action: string; outcome: string; reward: number }> = [];
  record(action: string, outcome: string, reward: number) {
    this.decisions.push({ action, outcome, reward });
  }
  getStats() {
    const total = this.decisions.length;
    const successes = this.decisions.filter(d => d.outcome === "success").length;
    return { total, successes, successRate: total > 0 ? successes / total : 0 };
  }
}

describe("LearningGovernance", () => {
  it("records decisions", () => {
    const lg = new LearningGovernance();
    lg.record("deploy", "success", 0.9);
    lg.record("delete", "failure", 0.1);
    expect(lg.getStats().total).toBe(2);
    expect(lg.getStats().successRate).toBe(0.5);
  });

  it("tracks empty stats", () => {
    expect(new LearningGovernance().getStats().total).toBe(0);
  });
});
