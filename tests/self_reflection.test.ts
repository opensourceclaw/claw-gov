import { describe, it, expect } from "vitest";

class SelfReflection {
  private history: Array<{ action: string; result: string; reflection: string }> = [];
  reflect(action: string, result: string): string {
    const reflection = result === "success" ? `Good: ${action} worked well` : `Learn: ${action} needs improvement`;
    this.history.push({ action, result, reflection });
    return reflection;
  }
  getHistory() { return this.history; }
  getInsights() {
    const successes = this.history.filter(h => h.result === "success");
    const failures = this.history.filter(h => h.result !== "success");
    return {
      totalActions: this.history.length,
      successRate: this.history.length > 0 ? successes.length / this.history.length : 0,
      recentLearnings: this.history.slice(-3).map(h => h.reflection),
    };
  }
}

describe("SelfReflection", () => {
  it("reflects on success", () => {
    const sr = new SelfReflection();
    const r = sr.reflect("deploy feature", "success");
    expect(r).toContain("Good");
  });

  it("reflects on failure", () => {
    const sr = new SelfReflection();
    const r = sr.reflect("delete record", "failure");
    expect(r).toContain("Learn");
  });

  it("tracks history and insights", () => {
    const sr = new SelfReflection();
    sr.reflect("a1", "success");
    sr.reflect("a2", "failure");
    expect(sr.getHistory()).toHaveLength(2);
    expect(sr.getInsights().successRate).toBe(0.5);
  });
});
