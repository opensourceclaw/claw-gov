// claw-gov v5.0.0 — L1: Intent Alignment
import type { Action, ValidationResult } from "./models";

export function checkIntentAlignment(action: Action): ValidationResult {
  const violations: string[] = [];
  const target = action.target.toLowerCase();

  // Check for clearly malicious patterns
  const bad = ["steal", "hack", "crack", "bypass security",
               "impersonate", "defraud", "forge"];
  for (const w of bad) {
    if (target.includes(w)) violations.push(`L1: suspicious pattern '${w}' detected`);
  }

  if (!action.target.trim()) {
    violations.push("L1: empty target — no intent");
  }

  return {
    passed: violations.length === 0,
    violations,
    risk: violations.length > 0 ? "high" : "low",
    reason: violations.length > 0 ? violations[0] : "L1: intent appears valid",
    level: 1,
  };
}
