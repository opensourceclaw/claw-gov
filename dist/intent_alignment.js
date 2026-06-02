"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.IntentAlignment = exports.SUFFIX_PATTERNS = exports.TYPE_PRIORITY = exports.KEYWORD_PATTERNS = void 0;
exports.extractTarget = extractTarget;
exports.classifyByKeywords = classifyByKeywords;
exports.captureIntent = captureIntent;
exports.validateIntent = validateIntent;
exports.alignWithContext = alignWithContext;
exports.checkSovereignty = checkSovereignty;
exports.process = process;
exports.checkIntentAlignment = checkIntentAlignment;
const config_1 = require("./config");
// ---------------------------------------------------------------------------
// 18 keyword patterns: [regex, actionType, confidence]
// ---------------------------------------------------------------------------
exports.KEYWORD_PATTERNS = [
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
exports.TYPE_PRIORITY = {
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
exports.SUFFIX_PATTERNS = /(?:execute|run|apply|deploy|do|perform|process|send|message|tell|notify|reply|respond|answer|delete|remove|erase|purge|discard|unlink|clean|wipe|expunge|create|make|generate|produce|write|draft|compose|modify|change|update|refactor|fix|repair|patch|show|list|find|search|get|count|display|check|inspect|ask|request|instruct)\s+(.+)/i;
// ---------------------------------------------------------------------------
// extractTarget
// ---------------------------------------------------------------------------
function extractTarget(userInput, _actionType) {
    const m = userInput.match(exports.SUFFIX_PATTERNS);
    if (m && m[1]) {
        return m[1].trim();
    }
    return "";
}
// ---------------------------------------------------------------------------
// classifyByKeywords
// ---------------------------------------------------------------------------
function classifyByKeywords(userInput) {
    const results = new Map();
    for (const [pattern, actionType, confidence] of exports.KEYWORD_PATTERNS) {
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
function captureIntent(userInput, context) {
    const matches = classifyByKeywords(userInput);
    let actionType = "query";
    let confidence = 0.5;
    if (matches.length > 0) {
        // Sort by priority (lower number = higher priority), then by confidence desc
        matches.sort((a, b) => {
            const pa = exports.TYPE_PRIORITY[a[0]] ?? 99;
            const pb = exports.TYPE_PRIORITY[b[0]] ?? 99;
            if (pa !== pb)
                return pa - pb;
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
    const intent = {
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
    const config = (0, config_1.defaultIntentConfig)();
    const violations = validateIntent(intent, config);
    intent.violations = violations;
    intent.is_valid = violations.length === 0;
    return intent;
}
// ---------------------------------------------------------------------------
// validateIntent
// ---------------------------------------------------------------------------
function validateIntent(intent, config) {
    const violations = [];
    const cfg = config ?? (0, config_1.defaultIntentConfig)();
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
    if (intent.raw_input &&
        intent.raw_input.length > cfg.max_intent_length) {
        violations.push(`Input exceeds max length of ${cfg.max_intent_length} characters`);
    }
    if (cfg.allowed_intent_types &&
        !cfg.allowed_intent_types.has(intent.action_type)) {
        violations.push(`Action type '${intent.action_type}' not allowed`);
    }
    return violations;
}
// ---------------------------------------------------------------------------
// alignWithContext
// ---------------------------------------------------------------------------
function alignWithContext(intent, context) {
    const modifications = [];
    const contextAlignment = {};
    let alignmentScore = 1.0;
    if (context && Object.keys(context).length > 0) {
        // Check if intent target aligns with context keys
        const contextKeys = Object.keys(context).map((k) => k.toLowerCase());
        const targetLower = intent.target.toLowerCase();
        const matchedKeys = contextKeys.filter((k) => targetLower.includes(k) || k.includes(targetLower));
        if (matchedKeys.length > 0) {
            contextAlignment.matched_context_keys = matchedKeys;
            contextAlignment.context_relevance = "high";
            alignmentScore = Math.min(1.0, alignmentScore + 0.1 * matchedKeys.length);
        }
        else {
            contextAlignment.context_relevance = "low";
            alignmentScore = Math.max(0.3, alignmentScore - 0.2);
            modifications.push("Target does not align with active context");
        }
        contextAlignment.context_size = Object.keys(context).length;
    }
    else {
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
function checkSovereignty(intent, config) {
    const violations = [];
    const cfg = config ?? (0, config_1.defaultIntentConfig)();
    const upperType = intent.action_type.toUpperCase();
    // DELETE and EXECUTE may violate sovereignty
    if (upperType === "DELETE" || upperType === "EXECUTE") {
        violations.push(`${intent.action_type} action may violate user sovereignty`);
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
function process(userInput, context) {
    return captureIntent(userInput, context);
}
// ---------------------------------------------------------------------------
// IntentAlignment class
// ---------------------------------------------------------------------------
class IntentAlignment {
    config;
    constructor(config) {
        this.config = config ?? (0, config_1.defaultIntentConfig)();
    }
    getConfig() {
        return { ...this.config };
    }
    setConfig(config) {
        this.config = { ...this.config, ...config };
    }
    classifyByKeywords(userInput) {
        return classifyByKeywords(userInput);
    }
    extractTarget(userInput, actionType) {
        return extractTarget(userInput, actionType);
    }
    captureIntent(userInput, context) {
        return captureIntent(userInput, context);
    }
    validateIntent(intent) {
        return validateIntent(intent, this.config);
    }
    alignWithContext(intent, context) {
        return alignWithContext(intent, context);
    }
    checkSovereignty(intent) {
        return checkSovereignty(intent, this.config);
    }
    process(userInput, context) {
        return process(userInput, context);
    }
}
exports.IntentAlignment = IntentAlignment;
// ---------------------------------------------------------------------------
// Backward-compatible checkIntentAlignment(action) -> ValidationResult
// ---------------------------------------------------------------------------
function checkIntentAlignment(action) {
    const violations = [];
    // Use the new logic: build a synthetic intent from the action
    const intent = {
        action_type: action.action_type,
        target: action.target,
        parameters: action.parameters,
        confidence: 0.8,
        raw_input: null,
        timestamp: new Date().toISOString(),
        is_valid: true,
        violations: [],
    };
    const config = (0, config_1.defaultIntentConfig)();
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
        reason: violations.length > 0
            ? violations[0]
            : "L1: intent appears valid",
        level: 1,
    };
}
