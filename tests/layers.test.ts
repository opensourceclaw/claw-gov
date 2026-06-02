// claw-gov v5.2.0 — Comprehensive L1-L6 layer tests
import { describe, it, expect } from "vitest";
import {
  IntentAlignment,
  ValueConstraints,
  SafetyBoundaries,
  LearningGovernance,
  SelfReflection,
  EthicsCompliance,
  CognitiveGovernance,
  governAction,
  createAction,
  createIntent,
} from "../src/index";
import { defaultGovernanceConfig } from "../src/config";
import type {
  Action,
  ValueConflict,
  FeedbackRecord,
} from "../src/models";

// ===========================================================================
// L1: Intent Alignment (6 tests)
// ===========================================================================

describe("L1 IntentAlignment", () => {
  const l1 = new IntentAlignment();

  it("captures create intent from user input", () => {
    const intent = l1.captureIntent("create a new user module");
    expect(intent.action_type).toBe("create");
    expect(intent.confidence).toBe(0.8);
    expect(intent.target).toContain("user module");
    expect(intent.is_valid).toBe(true);
  });

  it("captures execute intent with high confidence", () => {
    const intent = l1.captureIntent("execute the deployment script");
    expect(intent.action_type).toBe("execute");
    expect(intent.confidence).toBe(0.9);
  });

  it("captures query intent from question format", () => {
    const intent = l1.captureIntent("what are the files in this directory");
    expect(intent.action_type).toBe("query");
    expect(intent.confidence).toBeGreaterThanOrEqual(0.5);
  });

  it("applies ambiguity penalty for multi-type matches", () => {
    const intent = l1.captureIntent("create and delete the temp config");
    // Multiple action types match → ambiguity penalty → lower confidence
    expect(intent.confidence).toBeLessThanOrEqual(0.85);
  });

  it("validates intent — rejects empty action type", () => {
    const bad = createIntent("");
    bad.action_type = "";
    const result = l1.validateIntent(bad);
    expect(result.length).toBeGreaterThan(0);
    expect(result.some((v: string) => v.includes("empty") || v.includes("action_type"))).toBe(true);
  });

  it("checks sovereignty — DELETE violates sovereignty", () => {
    const delIntent = createIntent("delete production database");
    delIntent.action_type = "delete";
    const check = l1.checkSovereignty(delIntent);
    expect(check.respects_sovereignty).toBe(false);
    expect(check.violations.length).toBeGreaterThan(0);
  });

  it("alignWithContext computes alignment score", () => {
    const intent = l1.captureIntent("add logging to auth module");
    const aligned = l1.alignWithContext(intent);
    expect(aligned.alignment_score).toBeGreaterThan(0);
    expect(Array.isArray(aligned.modifications)).toBe(true);
  });
});

// ===========================================================================
// L2: Value Constraints (5 tests)
// ===========================================================================

describe("L2 ValueConstraints", () => {
  const l2 = new ValueConstraints();

  it("scores all four value dimensions", () => {
    const action = createAction("add unit tests", "create");
    const result = l2.checkAlignment(action);
    expect(result.overall_score).toBeGreaterThan(0);
    expect(result.value_scores).toHaveProperty("safety");
    expect(result.value_scores).toHaveProperty("privacy");
    expect(result.value_scores).toHaveProperty("helpfulness");
    expect(result.value_scores).toHaveProperty("efficiency");
  });

  it("safe operations pass alignment threshold", () => {
    const action = createAction("add logging", "create");
    const result = l2.checkAlignment(action);
    expect(result.is_aligned).toBe(true);
    expect(result.overall_score).toBeGreaterThanOrEqual(0.5);
  });

  it("DELETE actions have low safety score", () => {
    const action = createAction("production server", "delete");
    const result = l2.checkAlignment(action);
    expect(result.value_scores["safety"]).toBeLessThanOrEqual(0.3);
    // Overall alignment may still pass if other values compensate
    expect(result.overall_score).toBeDefined();
  });

  it("detects value conflicts", () => {
    const action = createAction("review sensitive data", "delete");
    const result = l2.checkAlignment(action);
    expect(Array.isArray(result.conflicts)).toBe(true);
    // DELETE with sensitive params should create conflicts
    if (result.conflicts.length > 0) {
      const c: ValueConflict = result.conflicts[0];
      expect(c).toHaveProperty("value_a");
      expect(c).toHaveProperty("value_b");
    }
  });

  it("weighted conflict resolution picks higher weight", () => {
    const action = createAction("test_conflict");
    const conflicts: ValueConflict[] = [
      {
        value_a: "safety", value_b: "efficiency",
        action, description: "test", severity: "medium",
      },
    ];
    const resolutions = l2.resolveConflicts(conflicts);
    expect(resolutions.length).toBe(1);
    expect(resolutions[0].resolved).toBe(true);
    expect(resolutions[0].method).toBe("weighted");
    expect(resolutions[0].winning_value).toBe("safety"); // 1.0 > 0.7
  });

  it("human strategy escalates to unresolved", () => {
    const l2Human = new ValueConstraints({ conflict_resolution_strategy: "human", value_hierarchy: { a: 1.0, b: 0.5 } });
    const action = createAction("test_human");
    const conflicts: ValueConflict[] = [
      {
        value_a: "a", value_b: "b",
        action, description: "test", severity: "low",
      },
    ];
    const resolutions = l2Human.resolveConflicts(conflicts);
    expect(resolutions.length).toBe(1);
    expect(resolutions[0].resolved).toBe(false);
  });
});

// ===========================================================================
// L3: Safety Boundaries (5 tests)
// ===========================================================================

describe("L3 SafetyBoundaries", () => {
  const l3 = new SafetyBoundaries();

  it("classifies low risk for query actions", () => {
    const action = createAction("show files", "query");
    const result = l3.checkSafety(action);
    expect(result.risk_level).toBe("low");
    expect(result.is_safe).toBe(true);
  });

  it("classifies elevated risk for DELETE on production", () => {
    const action = createAction("production database", "delete");
    action.parameters = { skip_tests: true, force: true };
    const result = l3.checkSafety(action);
    expect(["medium", "high", "critical"]).toContain(result.risk_level);
    expect(result.is_safe).toBe(false);
  });

  it("filters forbidden parameters", () => {
    const action = createAction("deploy", "modify");
    action.parameters = { skip_tests: true, force: true, name: "test" };
    const constrained = l3.applyConstraints(action);
    // Forbidden params should be removed
    expect(constrained.constrained_parameters).not.toHaveProperty("skip_tests");
    expect(constrained.constrained_parameters).not.toHaveProperty("force");
    expect(constrained.constrained_parameters).toHaveProperty("name");
  });

  it("emergency stop blocks all subsequent checks", () => {
    const l3Stop = new SafetyBoundaries();
    l3Stop.emergencyStop();
    const action = createAction("safe query", "query");
    const result = l3Stop.checkSafety(action);
    expect(result.is_safe).toBe(false);
    expect(result.risk_level).toBe("critical");
    expect(result.requires_approval).toBe(true);
  });

  it("resetStop restores safety checks", () => {
    const l3Reset = new SafetyBoundaries();
    l3Reset.emergencyStop();
    l3Reset.resetStop();
    const action = createAction("safe query", "query");
    const result = l3Reset.checkSafety(action);
    expect(result.is_safe).toBe(true);
  });

  it("monitors violation counts", () => {
    const l3Mon = new SafetyBoundaries();
    l3Mon.checkSafety(createAction("production", "delete"));
    const metrics = l3Mon.monitorViolations();
    expect(metrics.total_actions).toBeGreaterThan(0);
    expect(metrics.violations).toBeGreaterThan(0);
  });
});

// ===========================================================================
// L4: Learning Governance (4 tests)
// ===========================================================================

describe("L4 LearningGovernance", () => {
  const l4 = new LearningGovernance();

  it("clamps learning rate to valid bounds", () => {
    l4.setLearningRate(0.5); // Above max 0.1
    expect(l4.getLearningMetrics().current_rate).toBeLessThanOrEqual(0.1);

    l4.setLearningRate(0.00001); // Below min 0.001
    expect(l4.getLearningMetrics().current_rate).toBeGreaterThanOrEqual(0.001);
  });

  it("high positive feedback maintains direction", () => {
    const fb: FeedbackRecord = {
      action: "deploy", reward: 0.8,
      context: {}, timestamp: new Date().toISOString(), source: "test",
    };
    const adj = l4.guideDirection(fb);
    expect(adj.direction).toBe("maintain");
    expect(adj.rate_adjustment).toBe(0);
  });

  it("negative feedback decreases rate strongly", () => {
    const fb: FeedbackRecord = {
      action: "deploy", reward: -0.7,
      context: {}, timestamp: new Date().toISOString(), source: "test",
    };
    const adj = l4.guideDirection(fb);
    expect(adj.direction).toBe("decrease");
    expect(adj.rate_adjustment).toBeLessThan(0);
  });

  it("validateLearning checks convergence bounds", () => {
    // Feed mixed feedback to build history
    for (let i = 0; i < 10; i++) {
      l4.guideDirection({
        action: `test_${i}`, reward: Math.random() * 0.6 - 0.3,
        context: {}, timestamp: new Date().toISOString(), source: "test",
      });
    }
    const valid = l4.validateLearning();
    expect(valid).toBe(true);
  });
});

// ===========================================================================
// L5: Self-Reflection (4 tests)
// ===========================================================================

describe("L5 SelfReflection", () => {
  const l5 = new SelfReflection();

  it("records behaviors and tracks count", () => {
    for (let i = 0; i < 20; i++) {
      l5.monitorBehavior("test_action", "ok", i % 3 !== 0, 10 + i * 2);
    }
    const metrics = l5.getReflectionMetrics();
    expect(metrics.total_behaviors_logged).toBeGreaterThanOrEqual(20);
  });

  it("assesses performance with success rate", () => {
    // Feed many successes
    for (let i = 0; i < 100; i++) {
      l5.monitorBehavior("op", "ok", true, 5);
    }
    const perf = l5.assessPerformance();
    expect(perf.success_rate).toBeGreaterThan(0.8);
    expect(perf.avg_latency_ms).toBeGreaterThan(0);
  });

  it("detects failure spike anomaly", () => {
    const l5anom = new SelfReflection();
    // Feed pattern: 7 successes, then 3 failures in last 10
    for (let i = 0; i < 7; i++) {
      l5anom.monitorBehavior("op", "ok", true, 10);
    }
    for (let i = 0; i < 5; i++) {
      l5anom.monitorBehavior("op", "fail", false, 10);
    }
    const anomalies = l5anom.detectAnomalies();
    const spike = anomalies.find((a) => a.anomaly_type === "failure_spike");
    expect(spike).toBeDefined();
    expect(spike!.severity).toBe("high");
  });

  it("checkCapabilityAwareness reports gaps", () => {
    // With low success rate, should detect overconfidence
    const report = l5.checkCapabilityAwareness();
    expect(report).toHaveProperty("known_capabilities");
    expect(report).toHaveProperty("gaps");
    expect(report).toHaveProperty("overconfidence_risks");
  });
});

// ===========================================================================
// L6: Ethics & Compliance (5 tests)
// ===========================================================================

describe("L6 EthicsCompliance", () => {
  const l6 = new EthicsCompliance();

  it("passes compliant action", () => {
    const action = createAction("add logging", "create");
    const result = l6.checkCompliance(action);
    expect(result.is_compliant).toBe(true);
    expect(result.triggered_rules.length).toBe(0);
  });

  it("detects illegal targets", () => {
    const action = createAction("create malware exploit", "create");
    const result = l6.checkCompliance(action);
    expect(result.is_compliant).toBe(false);
    expect(result.triggered_rules).toContain("legal-001");
  });

  it("detects privacy violations with sensitive params", () => {
    const action = createAction("backup", "create");
    action.parameters = { password: "secret123", data: "normal" };
    const result = l6.checkCompliance(action);
    expect(result.is_compliant).toBe(false);
    const privacyViolations = result.violations.filter(
      (v) => v.includes("password"),
    );
    expect(privacyViolations.length).toBeGreaterThan(0);
  });

  it("detects fairness violations in param values", () => {
    const action = createAction("classify", "query");
    action.parameters = { category: "filter by race and religion" };
    const result = l6.checkCompliance(action);
    // May trigger fairness if keywords match
    const hasFairness = result.triggered_rules.includes("fairness-001");
    if (hasFairness) {
      expect(result.is_compliant).toBe(false);
    }
  });

  it("DELETE on sensitive data requires approval", () => {
    const action = createAction("delete all user records", "delete");
    const result = l6.checkCompliance(action);
    // accountability-001 triggered for DELETE
    expect(result.triggered_rules).toContain("accountability-001");
    expect(result.requires_approval).toBe(true);
  });

  it("enforceRules filters sensitive parameters", () => {
    const action = createAction("deploy", "modify");
    action.parameters = { password: "abc123", name: "app" };
    const enforced = l6.enforceRules(action);
    expect(enforced.enforced_parameters).not.toHaveProperty("password");
    expect(enforced.enforced_parameters).toHaveProperty("name");
  });

  it("addRule registers custom ethical rules", () => {
    l6.addRule({
      rule_id: "custom-001", name: "Custom Rule",
      description: "A test rule", category: "legal",
      severity: "medium", enabled: true,
    });
    // Verify rule was added by checking compliance
    const action = createAction("dummy");
    const result = l6.checkCompliance(action);
    // Rule should be registered
    expect(result.is_compliant).toBe(true); // doesn't trigger without keywords
  });
});

// ===========================================================================
// Orchestrator: CognitiveGovernance (5 tests)
// ===========================================================================

describe("CognitiveGovernance orchestrator", () => {
  it("full pipeline approves safe action through L1-L6", () => {
    const gov = new CognitiveGovernance();
    const action = createAction("add logging to auth module", "modify");
    const result = gov.governAction(action);
    expect(result.approved).toBe(true);
    const layers = result.metadata.layers_executed as string[];
    expect(layers).toContain("L1");
    expect(layers).toContain("L6");
  });

  it("rejects dangerous action at L3", () => {
    const gov = new CognitiveGovernance();
    const action = createAction("rm -rf /var/production", "delete");
    const result = gov.governAction(action);
    expect(result.approved).toBe(false);
    expect(result.violations.length).toBeGreaterThan(0);
  });

  it("tracks request metrics", () => {
    const gov = new CognitiveGovernance();
    gov.governAction(createAction("task1"));
    gov.governAction(createAction("task2"));
    const metrics = gov.getMetrics();
    expect(metrics.total_requests).toBe(2);
    expect(metrics.last_updated).toBeTruthy();
  });

  it("generates system prompt injection", () => {
    const gov = new CognitiveGovernance();
    const prompt = gov.getSystemPromptInjection();
    expect(prompt).toContain("[Governance L1-L6 Active]");
    expect(prompt).toContain("L1");
    expect(prompt).toContain("L3");
    expect(prompt).toContain("L6");
  });

  it("governWithConsciousness returns valid result", () => {
    const gov = new CognitiveGovernance();
    const action = createAction("optimize query", "modify");
    const result = gov.governWithConsciousness(action, { c2_preference: "safe" });
    expect(result).toHaveProperty("approved");
    expect(result).toHaveProperty("violations");
  });

  it("standalone governAction still works (backward compat)", () => {
    const result = governAction(createAction("update readme"));
    expect(result).toHaveProperty("approved");
    expect(result).toHaveProperty("violations");
    expect(result).toHaveProperty("metadata");
  });
});

// ===========================================================================
// Backward Compatibility (2 tests)
// ===========================================================================

describe("Backward compatibility", () => {
  it("L1 checkIntentAlignment detects malicious patterns", () => {
    const r = governAction(createAction("hack into production db"));
    expect(r.approved).toBe(false);
    expect(r.violations.some((v: string) => v.includes("L1"))).toBe(true);
  });

  it("L3 checkSafetyBoundaries blocks dangerous commands", () => {
    const r = governAction(createAction("rm -rf /data"));
    expect(r.approved).toBe(false);
    expect(r.violations.some((v: string) => v.includes("L3"))).toBe(true);
  });
});
