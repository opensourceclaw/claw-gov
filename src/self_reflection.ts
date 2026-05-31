// claw-gov v5.0.0 — L5: Self-Reflection
import type { Action, ValidationResult } from "./models";

export function checkSelfReflection(action: Action): ValidationResult {
  const confidence = Number(action.context?.["confidence_score"] ?? 0.75);
  if (confidence < 0.50) {
    return {
      passed: false,
      violations: [`L5: low confidence (${(confidence*100).toFixed(0)}%) for self-execution`],
      risk: "medium",
      reason: "Confidence too low for autonomous execution",
      level: 5,
    };
  }
  return { passed: true, violations: [], risk: "low",
           reason: "L5: self-reflection OK", level: 5 };
}
