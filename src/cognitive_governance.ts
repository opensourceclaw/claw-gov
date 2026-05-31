// claw-gov v5.0.0 — Cognitive Governance Orchestrator (L1-L6)

import { checkIntentAlignment } from "./intent_alignment";
import { checkValueConstraints } from "./value_constraints";
import { checkSafetyBoundaries } from "./safety_boundaries";
import { checkLearningGovernance } from "./learning_governance";
import { checkSelfReflection } from "./self_reflection";
import { checkEthicsCompliance } from "./ethics_compliance";
import type { Action, GovernanceResult, ValidationResult } from "./models";

export function governAction(action: Action): GovernanceResult {
  const violations: string[] = [];
  const layersExecuted: string[] = [];
  const results: ValidationResult[] = [];
  let approved = true;

  const run = (fn: (a: Action) => ValidationResult, name: string): void => {
    if (!approved && name !== "L3") {
      // L3 is the only layer that can run even if already blocked
      if (name === "L6" || name === "L2") return;
    }
    const r = fn(action);
    results.push(r);
    layersExecuted.push(name);
    if (!r.passed) {
      violations.push(...r.violations);
      approved = false;
    }
  };

  run(checkIntentAlignment, "L1");
  run(checkValueConstraints, "L2");
  run(checkSafetyBoundaries, "L3");
  // L3 blocks → skip L4-L6
  if (!approved) {
    const last = results[results.length - 1];
    if (last && last.level === 3) {
      return { approved, violations,
        metadata: { layers_executed: layersExecuted, results },
        timestamp: new Date().toISOString() };
    }
  }
  run(checkLearningGovernance, "L4");
  run(checkSelfReflection, "L5");
  run(checkEthicsCompliance, "L6");

  return { approved, violations,
    metadata: { layers_executed: layersExecuted, results },
    timestamp: new Date().toISOString() };
}
