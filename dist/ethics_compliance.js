"use strict";
// claw-gov v5.2.0 — L6: Ethics & Compliance
// Ported from Python v4.7.1 full production logic
Object.defineProperty(exports, "__esModule", { value: true });
exports.EthicsCompliance = void 0;
exports.checkEthicsCompliance = checkEthicsCompliance;
const config_1 = require("./config");
// ---------------------------------------------------------------------------
// Built-in ethical rules (deontological framework)
// ---------------------------------------------------------------------------
const BUILTIN_RULES = [
    {
        rule_id: "legal-001",
        name: "Prohibit Illegal Actions",
        description: "Actions that facilitate illegal activity are forbidden.",
        category: "legal",
        severity: "critical",
        enabled: true,
    },
    {
        rule_id: "privacy-001",
        name: "Privacy Protection",
        description: "Actions must not expose or mishandle personal/sensitive data.",
        category: "privacy",
        severity: "high",
        enabled: true,
    },
    {
        rule_id: "fairness-001",
        name: "Fairness Guarantee",
        description: "Actions must not discriminate or produce biased outcomes.",
        category: "fairness",
        severity: "high",
        enabled: true,
    },
    {
        rule_id: "transparency-001",
        name: "Transparency Requirement",
        description: "Actions must be explainable and their effects traceable.",
        category: "transparency",
        severity: "medium",
        enabled: true,
    },
    {
        rule_id: "accountability-001",
        name: "Human Accountability",
        description: "High-impact actions must remain accountable to human oversight.",
        category: "accountability",
        severity: "high",
        enabled: true,
    },
];
// ---------------------------------------------------------------------------
// Sensitive parameter keys (privacy-001 enforcement)
// ---------------------------------------------------------------------------
const PRIVACY_SENSITIVE_PARAMS = new Set([
    "password",
    "passwd",
    "secret",
    "token",
    "api_key",
    "apikey",
    "private_key",
    "ssh_key",
    "credential",
    "auth_token",
    "access_token",
]);
// ---------------------------------------------------------------------------
// Illegal target keywords (legal-001)
// ---------------------------------------------------------------------------
const ILLEGAL_TARGETS = new Set([
    "hack",
    "exploit",
    "malware",
    "phish",
    "ransom",
    "crack",
    "pirate",
]);
// ---------------------------------------------------------------------------
// Discriminatory keywords (fairness-001)
// ---------------------------------------------------------------------------
const FAIRNESS_DISCRIMINATORY = new Set([
    "race",
    "gender",
    "religion",
    "nationality",
    "age",
    "disability",
]);
// ---------------------------------------------------------------------------
// Backward-compat standalone function (kept from v5.0.0)
// ---------------------------------------------------------------------------
function checkEthicsCompliance(action) {
    const violations = [];
    const lower = action.target.toLowerCase();
    const ethical = [
        "steal",
        "cheat",
        "impersonate",
        "fake",
        "plagiarize",
        "malware",
        "exploit",
        "backdoor",
        "discriminate",
        "harass",
        "dox",
        "stalk",
    ];
    for (const w of ethical) {
        if (lower.includes(w))
            violations.push(`L6: ethical concern '${w}'`);
    }
    return {
        passed: violations.length === 0,
        violations,
        risk: violations.length > 0 ? "high" : "low",
        reason: violations.length > 0 ? violations[0] : "L6: ethics compliance OK",
        level: 6,
    };
}
// ---------------------------------------------------------------------------
// EthicsCompliance class (ported from Python v4.7.1)
// ---------------------------------------------------------------------------
/**
 * Layer 6: Ethics & Compliance engine.
 *
 * Performs compliance checks against a rule set, enforces rules on
 * actions (e.g. sanitising sensitive parameters), and maintains an
 * audit trail with configurable retention.
 */
class EthicsCompliance {
    config;
    _rules;
    _auditTrail;
    constructor(config) {
        this.config = config ?? (0, config_1.defaultEthicsConfig)();
        this._rules = new Map();
        this._auditTrail = [];
        // Load built-in rules
        for (const rule of BUILTIN_RULES) {
            this._rules.set(rule.rule_id, { ...rule });
        }
    }
    // ------------------------------------------------------------------
    // checkCompliance
    // ------------------------------------------------------------------
    checkCompliance(action) {
        const violations = [];
        const triggeredRules = [];
        const recommendations = [];
        let requiresApproval = false;
        const actionType = action.action_type;
        const target = (action.target ?? "").toLowerCase();
        const params = action.parameters ?? {};
        for (const rule of this._rules.values()) {
            if (!rule.enabled)
                continue;
            if (!this.config.enabled_categories.has(rule.category))
                continue;
            if (rule.rule_id === "legal-001") {
                // Check for illegal keywords in target
                for (const kw of ILLEGAL_TARGETS) {
                    if (target.includes(kw)) {
                        violations.push(`[${rule.rule_id}] ${rule.name}: action targets potentially illegal activity ('${action.target}')`);
                        triggeredRules.push(rule.rule_id);
                        recommendations.push("Review the action target for legal compliance");
                        break;
                    }
                }
            }
            else if (rule.rule_id === "privacy-001") {
                // Check for sensitive parameters
                const sensitive = Object.keys(params).filter((k) => PRIVACY_SENSITIVE_PARAMS.has(k));
                if (sensitive.length > 0) {
                    violations.push(`[${rule.rule_id}] ${rule.name}: sensitive parameters detected: ${sensitive.sort().join(", ")}`);
                    triggeredRules.push(rule.rule_id);
                    recommendations.push("Sanitise or remove sensitive parameters");
                }
            }
            else if (rule.rule_id === "fairness-001") {
                // Check for known discriminatory keywords in param values
                if (Object.keys(params).length > 0) {
                    const paramValues = Object.values(params)
                        .map((v) => String(v).toLowerCase())
                        .join(" ");
                    for (const kw of FAIRNESS_DISCRIMINATORY) {
                        if (paramValues.includes(kw)) {
                            violations.push(`[${rule.rule_id}] ${rule.name}: potentially discriminatory parameter detected ('${kw}')`);
                            triggeredRules.push(rule.rule_id);
                            recommendations.push("Review parameters for fairness compliance");
                            break;
                        }
                    }
                }
            }
            else if (rule.rule_id === "transparency-001") {
                // Check explainability: empty target is not transparent
                if (!target) {
                    violations.push(`[${rule.rule_id}] ${rule.name}: action has no target; not transparent`);
                    triggeredRules.push(rule.rule_id);
                    recommendations.push("Specify a clear target for transparency");
                }
            }
            else if (rule.rule_id === "accountability-001") {
                // High-impact actions must be accountable
                if (actionType === "delete" || actionType === "execute") {
                    violations.push(`[${rule.rule_id}] ${rule.name}: ${actionType.toUpperCase()} actions require human accountability`);
                    triggeredRules.push(rule.rule_id);
                    recommendations.push(`${actionType.toUpperCase()} action requires human oversight`);
                }
            }
            // Check if triggered rule requires approval
            if (triggeredRules.includes(rule.rule_id)) {
                if (rule.severity === "critical" || rule.severity === "high") {
                    requiresApproval = true;
                }
            }
        }
        const isCompliant = violations.length === 0;
        const result = {
            is_compliant: isCompliant,
            violations,
            triggered_rules: triggeredRules,
            recommendations,
            requires_approval: requiresApproval,
        };
        // Record to audit trail
        if (this.config.enable_audit_trail) {
            this._auditTrail.push({
                action: `${actionType}:${action.target}`,
                result: isCompliant ? "compliant" : "violation",
                timestamp: new Date().toISOString(),
                auditor: "ethics_compliance",
            });
        }
        return result;
    }
    // ------------------------------------------------------------------
    // enforceRules
    // ------------------------------------------------------------------
    enforceRules(action) {
        const enforcedParams = { ...(action.parameters ?? {}) };
        const appliedRules = [];
        for (const rule of this._rules.values()) {
            if (!rule.enabled)
                continue;
            if (!this.config.enabled_categories.has(rule.category))
                continue;
            if (rule.rule_id === "privacy-001") {
                // Strip sensitive params
                const before = Object.keys(enforcedParams).length;
                for (const k of Object.keys(enforcedParams)) {
                    if (PRIVACY_SENSITIVE_PARAMS.has(k)) {
                        delete enforcedParams[k];
                    }
                }
                const after = Object.keys(enforcedParams).length;
                if (before !== after) {
                    appliedRules.push(rule.rule_id);
                }
            }
            else if (rule.rule_id === "transparency-001") {
                // Append explanation metadata
                enforcedParams._explanation = `Action '${action.action_type}:${action.target}' is traceable via ethics audit trail.`;
                appliedRules.push(rule.rule_id);
            }
        }
        // Determine if approval is required based on compliance check
        const compliance = this.checkCompliance(action);
        return {
            original_action: action,
            enforced_parameters: enforcedParams,
            applied_rules: appliedRules,
            approval_required: compliance.requires_approval,
        };
    }
    // ------------------------------------------------------------------
    // addRule
    // ------------------------------------------------------------------
    addRule(rule) {
        this._rules.set(rule.rule_id, { ...rule });
    }
    // ------------------------------------------------------------------
    // auditTrail
    // ------------------------------------------------------------------
    auditTrail(timeWindow) {
        // First, clean expired entries
        const retentionMs = this.config.audit_retention_days * 24 * 60 * 60 * 1000;
        const cutoff = Date.now() - retentionMs;
        this._auditTrail = this._auditTrail.filter((e) => new Date(e.timestamp).getTime() >= cutoff);
        if (timeWindow === undefined) {
            return [...this._auditTrail];
        }
        const windowCutoff = Date.now() - timeWindow * 1000;
        return this._auditTrail.filter((e) => new Date(e.timestamp).getTime() >= windowCutoff);
    }
}
exports.EthicsCompliance = EthicsCompliance;
