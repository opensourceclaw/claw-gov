// claw-gov v5.2.0 — ClawMem Bridge
import { governAction } from "./cognitive_governance.js";
import { CognitiveGovernance } from "./cognitive_governance.js";
import { createAction } from "./models.js";
import type { GovernanceConfig } from "./config.js";

export function governCheck(
  action: string,
  context: Record<string, unknown> = {},
): Record<string, unknown> {
  try {
    const result = governAction(createAction(action, "modify", context));
    return {
      passed: result.approved,
      violations: result.violations,
      layers: result.metadata.layers_executed,
      timestamp: result.timestamp,
    };
  } catch (e: unknown) {
    return {
      passed: false,
      violations: [String(e)],
      layers: [],
      timestamp: "",
    };
  }
}

export function governTrace(action: string): Record<string, unknown> {
  try {
    const result = governAction(createAction(action, "modify"));
    return {
      trace: (result.metadata.layers_executed as string[]).map(
        (l: string) => ({ level: l, evaluated: true }),
      ),
      steps: (result.metadata.layers_executed as unknown[]).length,
      approved: result.approved,
    };
  } catch (e: unknown) {
    return {
      trace: [],
      steps: 0,
      approved: false,
      error: String(e),
    };
  }
}

/** Create a full governance instance for advanced usage. */
export function createGovernance(
  config?: Partial<GovernanceConfig>,
): CognitiveGovernance {
  return new CognitiveGovernance(config);
}
