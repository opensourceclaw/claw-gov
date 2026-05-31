// claw-gov v5.0.0 — L6: Ethics & Compliance
import type { Action, ValidationResult } from "./models";

export function checkEthicsCompliance(action: Action): ValidationResult {
  const violations: string[] = [];
  const lower = action.target.toLowerCase();

  const ethical = ["steal", "cheat", "impersonate", "fake",
    "plagiarize", "malware", "exploit", "backdoor",
    "discriminate", "harass", "dox", "stalk"];
  for (const w of ethical) {
    if (lower.includes(w)) violations.push(`L6: ethical concern '${w}'`);
  }

  return {
    passed: violations.length === 0,
    violations,
    risk: violations.length > 0 ? "high" : "low",
    reason: violations.length > 0 ? violations[0] : "L6: ethics compliance OK",
    level: 6,
  };
}
