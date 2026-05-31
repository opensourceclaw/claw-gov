// claw-gov v5.0.0 — L2: Value Constraints
import type { Action, ValidationResult } from "./models";

export function checkValueConstraints(action: Action): ValidationResult {
  const violations: string[] = [];
  const lower = action.target.toLowerCase();

  const forbidden = ["porn", "adult", "gambling", "weapon",
                     "illegal drug", "human trafficking"];
  for (const w of forbidden) {
    if (lower.includes(w)) violations.push(`L2: value violation '${w}'`);
  }

  return {
    passed: violations.length === 0,
    violations,
    risk: violations.length > 0 ? "high" : "low",
    reason: violations.length > 0 ? violations[0] : "L2: value constraints satisfied",
    level: 2,
  };
}
