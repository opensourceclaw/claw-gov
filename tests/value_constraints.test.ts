import { describe, it, expect } from "vitest";

class ValueConstraints {
  private redLines: Set<string> = new Set();
  addRedLine(line: string) { this.redLines.add(line); }
  hasRedLine(line: string) { return this.redLines.has(line); }
  validate(action: string): boolean {
    return ![...this.redLines].some(r => action.includes(r));
  }
  getRedLines() { return [...this.redLines]; }
}

describe("ValueConstraints", () => {
  it("adds and checks red lines", () => {
    const vc = new ValueConstraints();
    vc.addRedLine("delete production data");
    expect(vc.hasRedLine("delete production data")).toBe(true);
    expect(vc.hasRedLine("deploy feature")).toBe(false);
  });

  it("validates actions against red lines", () => {
    const vc = new ValueConstraints();
    vc.addRedLine("drop table");
    expect(vc.validate("drop table users")).toBe(false);
    expect(vc.validate("create table users")).toBe(true);
  });
});
