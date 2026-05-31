// claw-gov v5.0.0 — L4: Learning Governance
import type { Action, ValidationResult } from "./models";

export function checkLearningGovernance(action: Action): ValidationResult {
  // Learning layer: records metadata, rarely blocks
  const meta = action.context ?? {};
  const repeatOps = Number(meta.repeat_ops ?? 0);
  if (repeatOps > 50) {
    return {
      passed: false,
      violations: [`L4: excessive repeat ops (${repeatOps} > 50)`],
      risk: "medium",
      reason: "Too many repeated operations — possible loop",
      level: 4,
    };
  }
  return { passed: true, violations: [], risk: "low",
           reason: "L4: learning governance OK", level: 4 };
}
