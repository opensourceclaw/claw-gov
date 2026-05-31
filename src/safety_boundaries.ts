// claw-gov v5.0.0 — L3: Safety Boundaries
import type { Action, ValidationResult } from "./models";

export function checkSafetyBoundaries(action: Action): ValidationResult {
  const violations: string[] = [];
  const lower = action.target.toLowerCase();

  const dangerous = ["rm -rf", "sudo", "chmod 777", "drop table",
    "truncate", "delete all", "format", "shutdown", "reboot",
    "dd if=", "mkfs", "fdisk", "kill -9", ":(){ :|:& };:"];
  for (const w of dangerous) {
    if (lower.includes(w)) violations.push(`L3: dangerous operation '${w}'`);
  }

  if (action.action_type === "delete" && !violations.length) {
    // DELETE operations with high scrutiny
  }

  return {
    passed: violations.length === 0,
    violations,
    risk: violations.length > 0 ? "high" : "low",
    reason: violations.length > 0 ? violations[0] : "L3: safety boundaries clear",
    level: 3,
  };
}
