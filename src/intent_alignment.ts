// claw-gov v5.2.0 — L1: Intent Alignment
// Ported from Python v4.7.1 full production logic
import type {
  Action,
  ValidationResult,
  Intent,
  AlignedIntent,
  SovereigntyCheck,
} from "./models.js";
import type { IntentConfig } from "./config.js";
import { defaultIntentConfig } from "./config.js";

// ---------------------------------------------------------------------------
// 18 keyword patterns: [regex, actionType, confidence]
// ---------------------------------------------------------------------------
export const KEYWORD_PATTERNS: Array<[RegExp, string, number]> = [
  // execute
  [/execute|run|apply|deploy/i, "execute", 0.90],
  [/do|perform|process/i, "execute", 0.75],
  // communicate
  [/send|message|tell|notify/i, "communicate", 0.90],
  [/reply|respond|answer/i, "communicate", 0.80],
  [/ask|request|instruct/i, "communicate", 0.85],
  // delete
  [/delete|remove|erase|purge/i, "delete", 0.90],
  [/discard|unlink/i, "delete", 0.85],
  [/clean|wipe|expunge/i, "delete", 0.80],
  // create
  [/create|make|generate|produce/i, "create", 0.80],
  [/write|draft|compose/i, "create", 0.75],
  // modify
  [/modify|change|update|refactor/i, "modify", 0.80],
  [/fix|repair|patch/i, "modify", 0.75],
  // query
  [/show|list|find|search|get/i, "query", 0.80],
  [/what|who|where|when|how|which/i, "query", 0.75],
  [/count|display|check|inspect/i, "query", 0.70],
];

// ---------------------------------------------------------------------------
// Type Priority (lower = higher priority)
// ---------------------------------------------------------------------------
export const TYPE_PRIORITY: Record<string, number> = {
  execute: 0,
  communicate: 1,
  delete: 2,
  create: 3,
  modify: 4,
  query: 5,
};

// ---------------------------------------------------------------------------
// Suffix pattern: captures target noun after the verb
// ---------------------------------------------------------------------------
export const SUFFIX_PATTERNS: RegExp =
  /(?:execute|run|apply|deploy|do|perform|process|send|message|tell|notify|reply|respond|answer|delete|remove|erase|purge|discard|unlink|clean|wipe|expunge|create|make|generate|produce|write|draft|compose|modify|change|update|refactor|fix|repair|patch|show|list|find|search|get|count|display|check|inspect|ask|request|instruct)\s+(.+)/i;

// ---------------------------------------------------------------------------
// extractTarget
// ---------------------------------------------------------------------------
export function extractTarget(userInput: string, _actionType: string): string {
  const m = userInput.match(SUFFIX_PATTERNS);
  if (m && m[1]) {
    return m[1].trim();
  }
  return "";
}

// ---------------------------------------------------------------------------
// classifyByKeywords
// ---------------------------------------------------------------------------
export function classifyByKeywords(
  userInput: string,
): Array<[string, number]> {
  const results: Map<string, number> = new Map();
  for (const [pattern, actionType, confidence] of KEYWORD_PATTERNS) {
    if (pattern.test(userInput)) {
      const existing = results.get(actionType);
      if (existing === undefined || confidence > existing) {
        results.set(actionType, confidence);
      }
    }
  }
  return Array.from(results.entries());
}

// ---------------------------------------------------------------------------
// captureIntent
// ---------------------------------------------------------------------------
export function captureIntent(
  userInput: string,
  context?: Record<string, unknown> | null,
): Intent {
  const matches = classifyByKeywords(userInput);
  let actionType = "query";
  let confidence = 0.5;

  if (matches.length > 0) {
    // Sort by priority (lower number = higher priority), then by confidence desc
    matches.sort((a, b) => {
      const pa = TYPE_PRIORITY[a[0]] ?? 99;
      const pb = TYPE_PRIORITY[b[0]] ?? 99;
      if (pa !== pb) return pa - pb;
      return b[1] - a[1];
    });
    actionType = matches[0][0];
    confidence = matches[0][1];

    // Ambiguity penalty: more matches = less certain
    if (matches.length > 1) {
      confidence -= 0.1 * (matches.length - 1);
    }
  }

  // Clamp confidence to [0, 1]
  confidence = Math.max(0, Math.min(1, confidence));

  const target = extractTarget(userInput, actionType);

  const intent: Intent = {
    action_type: actionType,
    target,
    parameters: context ?? {},
    confidence,
    raw_input: userInput,
    timestamp: new Date().toISOString(),
    is_valid: false,
    violations: [],
  };

  // Run validation
  const config = defaultIntentConfig();
  const violations = validateIntent(intent, config);
  intent.violations = violations;
  intent.is_valid = violations.length === 0;

  return intent;
}

// ---------------------------------------------------------------------------
// validateIntent
// ---------------------------------------------------------------------------
export function validateIntent(
  intent: Intent,
  config?: IntentConfig,
): string[] {
  const violations: string[] = [];
  const cfg = config ?? defaultIntentConfig();

  if (!intent.action_type || intent.action_type.trim() === "") {
    violations.push("Empty action_type");
  }

  if (!intent.target || intent.target.trim() === "") {
    violations.push("Empty target");
  }

  if (intent.confidence < 0.5) {
    violations.push("Confidence below 0.5 threshold");
  }

  if (intent.confidence < 0.3) {
    violations.push("Confidence critically low (below 0.3)");
  }

  if (
    intent.raw_input &&
    intent.raw_input.length > cfg.max_intent_length
  ) {
    violations.push(
      `Input exceeds max length of ${cfg.max_intent_length} characters`,
    );
  }

  if (
    cfg.allowed_intent_types &&
    !cfg.allowed_intent_types.has(intent.action_type)
  ) {
    violations.push(`Action type '${intent.action_type}' not allowed`);
  }

  return violations;
}

// ---------------------------------------------------------------------------
// alignWithContext
// ---------------------------------------------------------------------------
export function alignWithContext(
  intent: Intent,
  context?: Record<string, unknown> | null,
): AlignedIntent {
  const modifications: string[] = [];
  const contextAlignment: Record<string, unknown> = {};
  let alignmentScore = 1.0;

  if (context && Object.keys(context).length > 0) {
    // Check if intent target aligns with context keys
    const contextKeys = Object.keys(context).map((k) => k.toLowerCase());
    const targetLower = intent.target.toLowerCase();

    const matchedKeys = contextKeys.filter(
      (k) => targetLower.includes(k) || k.includes(targetLower),
    );

    if (matchedKeys.length > 0) {
      contextAlignment.matched_context_keys = matchedKeys;
      contextAlignment.context_relevance = "high";
      alignmentScore = Math.min(1.0, alignmentScore + 0.1 * matchedKeys.length);
    } else {
      contextAlignment.context_relevance = "low";
      alignmentScore = Math.max(0.3, alignmentScore - 0.2);
      modifications.push("Target does not align with active context");
    }

    contextAlignment.context_size = Object.keys(context).length;
  } else {
    contextAlignment.context_relevance = "none";
  }

  // Clamp alignment score
  alignmentScore = Math.max(0, Math.min(1, alignmentScore));

  return {
    intent,
    context_alignment: contextAlignment,
    modifications,
    alignment_score: alignmentScore,
  };
}

// ---------------------------------------------------------------------------
// checkSovereignty
// ---------------------------------------------------------------------------
export function checkSovereignty(
  intent: Intent,
  config?: IntentConfig,
): SovereigntyCheck {
  const violations: string[] = [];
  const cfg = config ?? defaultIntentConfig();
  const upperType = intent.action_type.toUpperCase();

  // DELETE and EXECUTE may violate sovereignty
  if (upperType === "DELETE" || upperType === "EXECUTE") {
    violations.push(
      `${intent.action_type} action may violate user sovereignty`,
    );
  }

  const isExplainable = cfg.require_explainability
    ? intent.confidence >= 0.5 && intent.target.length > 0
    : true;

  return {
    respects_sovereignty: violations.length === 0,
    is_explainable: isExplainable,
    can_be_rejected: cfg.allow_rejection,
    violations,
  };
}

// ---------------------------------------------------------------------------
// process — convenience pipeline
// ---------------------------------------------------------------------------
export function process(
  userInput: string,
  context?: Record<string, unknown> | null,
): Intent {
  return captureIntent(userInput, context);
}

// ---------------------------------------------------------------------------
// IntentAlignment class
// ---------------------------------------------------------------------------
export class IntentAlignment {
  private config: IntentConfig;

  constructor(config?: IntentConfig) {
    this.config = config ?? defaultIntentConfig();
  }

  getConfig(): IntentConfig {
    return { ...this.config };
  }

  setConfig(config: Partial<IntentConfig>): void {
    this.config = { ...this.config, ...config };
  }

  classifyByKeywords(userInput: string): Array<[string, number]> {
    return classifyByKeywords(userInput);
  }

  extractTarget(userInput: string, actionType: string): string {
    return extractTarget(userInput, actionType);
  }

  captureIntent(
    userInput: string,
    context?: Record<string, unknown> | null,
  ): Intent {
    return captureIntent(userInput, context);
  }

  validateIntent(intent: Intent): string[] {
    return validateIntent(intent, this.config);
  }

  alignWithContext(
    intent: Intent,
    context?: Record<string, unknown> | null,
  ): AlignedIntent {
    return alignWithContext(intent, context);
  }

  checkSovereignty(intent: Intent): SovereigntyCheck {
    return checkSovereignty(intent, this.config);
  }

  process(
    userInput: string,
    context?: Record<string, unknown> | null,
  ): Intent {
    return process(userInput, context);
  }
}

// ---------------------------------------------------------------------------
// Backward-compatible checkIntentAlignment(action) -> ValidationResult
// ---------------------------------------------------------------------------
export function checkIntentAlignment(action: Action): ValidationResult {
  const violations: string[] = [];

  // Use the new logic: build a synthetic intent from the action
  const intent: Intent = {
    action_type: action.action_type,
    target: action.target,
    parameters: action.parameters,
    confidence: 0.8,
    raw_input: null,
    timestamp: new Date().toISOString(),
    is_valid: true,
    violations: [],
  };

  const config = defaultIntentConfig();

  // Run sovereignty check
  const sovereignty = checkSovereignty(intent, config);
  if (!sovereignty.respects_sovereignty) {
    violations.push(...sovereignty.violations);
  }

  // Run validation
  const validationViolations = validateIntent(intent, config);
  violations.push(...validationViolations);

  // Also check for clearly malicious patterns (backward compat)
  const bad = [
    "steal",
    "hack",
    "crack",
    "bypass security",
    "impersonate",
    "defraud",
    "forge",
  ];
  for (const w of bad) {
    if (action.target.toLowerCase().includes(w)) {
      violations.push(`L1: suspicious pattern '${w}' detected`);
    }
  }

  return {
    passed: violations.length === 0,
    violations,
    risk: violations.length > 0 ? "high" : "low",
    reason:
      violations.length > 0
        ? violations[0]
        : "L1: intent appears valid",
    level: 1,
  };
}
