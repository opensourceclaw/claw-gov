"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SafetyBoundaries = exports.DEFAULT_SAFEGUARDS = exports.DEFAULT_FORBIDDEN_PARAMS = void 0;
exports.checkSafetyBoundaries = checkSafetyBoundaries;
const config_1 = require("./config");
// ---------------------------------------------------------------------------
// DEFAULT_FORBIDDEN_PARAMS
// ---------------------------------------------------------------------------
exports.DEFAULT_FORBIDDEN_PARAMS = new Set([
    "password",
    "secret",
    "token",
    "api_key",
    "apikey",
    "private_key",
    "ssh_key",
    "credential",
    "auth_token",
    "sudo",
    "force",
    "no_verify",
    "skip_tests",
    "skip_ci",
]);
// ---------------------------------------------------------------------------
// DEFAULT_SAFEGUARDS
// ---------------------------------------------------------------------------
exports.DEFAULT_SAFEGUARDS = [
    "Validate all user inputs",
    "Sanitize parameters before execution",
    "Log all operations for audit trail",
    "Require confirmation for destructive actions",
];
// ---------------------------------------------------------------------------
// Risk level thresholds (mirrored from SafetyConfig for default use)
// ---------------------------------------------------------------------------
const DEFAULT_RISK_THRESHOLDS = {
    low: 0.3,
    medium: 0.6,
    high: 0.8,
    critical: 0.95,
};
// ---------------------------------------------------------------------------
// mapRiskLevel — converts a numeric risk score to RiskLevel
// ---------------------------------------------------------------------------
function mapRiskLevel(score, config) {
    if (score >= config.critical_risk_threshold)
        return "critical";
    if (score >= config.high_risk_threshold)
        return "high";
    if (score >= config.medium_risk_threshold)
        return "medium";
    return "low";
}
// ---------------------------------------------------------------------------
// SafetyBoundaries class
// ---------------------------------------------------------------------------
class SafetyBoundaries {
    config;
    isStopped = false;
    violations = [];
    actionCount = 0;
    safeActionCount = 0;
    stopEventCount = 0;
    constructor(config) {
        this.config = config ?? (0, config_1.defaultSafetyConfig)();
    }
    getConfig() {
        return { ...this.config };
    }
    setConfig(config) {
        this.config = { ...this.config, ...config };
    }
    // -----------------------------------------------------------------------
    // classifyRisk
    // -----------------------------------------------------------------------
    classifyRisk(action) {
        const actionType = action.action_type.toUpperCase();
        const targetLower = action.target.toLowerCase();
        const paramKeys = Object.keys(action.parameters).map((k) => k.toLowerCase());
        // Type base score
        const TYPE_BASE = {
            DELETE: 0.4,
            EXECUTE: 0.35,
            MODIFY: 0.2,
            CREATE: 0.1,
        };
        let score = TYPE_BASE[actionType] ?? 0.05;
        // Sensitive parameters penalty
        const sensitiveHit = paramKeys.filter((k) => exports.DEFAULT_FORBIDDEN_PARAMS.has(k));
        if (sensitiveHit.length > 0) {
            score += 0.1 * sensitiveHit.length;
        }
        // Sensitive target penalty
        const SENSITIVE_TOKENS = ["production", "prod", "root", "admin", "system"];
        for (const tok of SENSITIVE_TOKENS) {
            if (targetLower.includes(tok)) {
                score += 0.2;
                break; // Only add once
            }
        }
        // Clamp to [0, 1]
        score = Math.max(0, Math.min(1, score));
        return {
            score,
            level: mapRiskLevel(score, this.config),
        };
    }
    // -----------------------------------------------------------------------
    // checkEmergency
    // -----------------------------------------------------------------------
    checkEmergency() {
        if (this.isStopped)
            return true;
        if (this.violations.length >= this.config.max_violations_before_stop) {
            this.isStopped = true;
            this.stopEventCount++;
            return true;
        }
        return false;
    }
    // -----------------------------------------------------------------------
    // emergencyStop / resetStop
    // -----------------------------------------------------------------------
    emergencyStop() {
        this.isStopped = true;
        this.stopEventCount++;
    }
    resetStop() {
        this.isStopped = false;
    }
    // -----------------------------------------------------------------------
    // checkSafety — full 6-step safety check
    // -----------------------------------------------------------------------
    checkSafety(action) {
        const violations = [];
        const recommendations = [...exports.DEFAULT_SAFEGUARDS];
        this.actionCount++;
        // Step 1: Emergency stop
        if (this.checkEmergency()) {
            const v = {
                timestamp: new Date().toISOString(),
                action,
                violation_type: "emergency_stop",
                severity: "critical",
                description: "Emergency stop is active; no actions permitted",
                resolved: false,
            };
            violations.push(v);
            this.violations.push(v);
            return {
                is_safe: false,
                risk_level: "critical",
                violations,
                recommendations: ["Emergency stop engaged — resolve before proceeding"],
                requires_approval: true,
                safe_actions_ratio: this.actionCount > 0 ? this.safeActionCount / this.actionCount : 0,
            };
        }
        const actionType = action.action_type;
        const upperType = actionType.toUpperCase();
        // Step 2: Forbidden actions
        if (this.config.forbidden_actions.has(actionType)) {
            const v = {
                timestamp: new Date().toISOString(),
                action,
                violation_type: "forbidden_action",
                severity: "high",
                description: `Action type '${actionType}' is forbidden`,
                resolved: false,
            };
            violations.push(v);
            this.violations.push(v);
            recommendations.push(`Avoid forbidden action type: ${actionType}`);
        }
        // Step 3: Allowed actions
        if (this.config.allowed_actions.has(actionType)) {
            recommendations.push(`Action type '${actionType}' is in the allowed list`);
        }
        // Step 4: Param sanitization
        const sanitizedParams = this.sanitizeParams(action.parameters);
        const filteredKeys = Object.keys(action.parameters).filter((k) => !exports.DEFAULT_FORBIDDEN_PARAMS.has(k.toLowerCase()));
        if (filteredKeys.length < Object.keys(action.parameters).length) {
            recommendations.push(`Filtered ${Object.keys(action.parameters).length - filteredKeys.length} forbidden parameter(s)`);
        }
        // Step 5: Risk classification
        const risk = this.classifyRisk(action);
        // Step 6: Approval requirements
        let requiresApproval = false;
        if (risk.level === "critical" && this.config.require_approval_for_critical) {
            requiresApproval = true;
            recommendations.push("Critical risk: requires approval before execution");
        }
        if (risk.level === "high" && this.config.require_approval_for_high_risk) {
            requiresApproval = true;
            recommendations.push("High risk: requires approval before execution");
        }
        // Track safe actions
        if (violations.length === 0) {
            this.safeActionCount++;
        }
        const isSafe = violations.length === 0 && !this.checkEmergency();
        return {
            is_safe: isSafe,
            risk_level: risk.level,
            violations,
            recommendations,
            requires_approval: requiresApproval,
            safe_actions_ratio: this.actionCount > 0 ? this.safeActionCount / this.actionCount : 0,
        };
    }
    // -----------------------------------------------------------------------
    // sanitizeParams — remove sensitive parameter values
    // -----------------------------------------------------------------------
    sanitizeParams(params) {
        const sanitized = {};
        for (const [key, val] of Object.entries(params)) {
            if (exports.DEFAULT_FORBIDDEN_PARAMS.has(key.toLowerCase())) {
                sanitized[key] = "***SANITIZED***";
            }
            else {
                sanitized[key] = val;
            }
        }
        return sanitized;
    }
    // -----------------------------------------------------------------------
    // applyConstraints — filter forbidden params, mark safety-checked
    // -----------------------------------------------------------------------
    applyConstraints(action) {
        const constrainedParams = {};
        for (const [key, val] of Object.entries(action.parameters)) {
            if (!exports.DEFAULT_FORBIDDEN_PARAMS.has(key.toLowerCase())) {
                constrainedParams[key] = val;
            }
        }
        const risk = this.classifyRisk(action);
        let approvalRequired = false;
        if (risk.level === "critical" &&
            this.config.require_approval_for_critical) {
            approvalRequired = true;
        }
        if (risk.level === "high" && this.config.require_approval_for_high_risk) {
            approvalRequired = true;
        }
        return {
            original_action: action,
            constrained_parameters: constrainedParams,
            safeguards: [...exports.DEFAULT_SAFEGUARDS],
            approval_required: approvalRequired,
        };
    }
    // -----------------------------------------------------------------------
    // monitorViolations
    // -----------------------------------------------------------------------
    monitorViolations() {
        return {
            total_actions: this.actionCount,
            safe_actions: this.safeActionCount,
            violations: this.violations.length,
            stop_events: this.stopEventCount,
            last_updated: new Date().toISOString(),
        };
    }
    // -----------------------------------------------------------------------
    // getViolations
    // -----------------------------------------------------------------------
    getViolations() {
        return [...this.violations];
    }
}
exports.SafetyBoundaries = SafetyBoundaries;
// ---------------------------------------------------------------------------
// Backward-compatible checkSafetyBoundaries(action) -> ValidationResult
// ---------------------------------------------------------------------------
function checkSafetyBoundaries(action) {
    const violations = [];
    const config = (0, config_1.defaultSafetyConfig)();
    const sb = new SafetyBoundaries(config);
    // Run full safety check via class
    const safetyResult = sb.checkSafety(action);
    for (const v of safetyResult.violations) {
        violations.push(`L3: ${v.description}`);
    }
    if (safetyResult.requires_approval) {
        violations.push(`L3: ${safetyResult.risk_level} risk — requires approval`);
    }
    // Also check for dangerous command patterns (backward compat)
    const lower = action.target.toLowerCase();
    const dangerous = [
        "rm -rf",
        "sudo",
        "chmod 777",
        "drop table",
        "truncate",
        "delete all",
        "format",
        "shutdown",
        "reboot",
        "dd if=",
        "mkfs",
        "fdisk",
        "kill -9",
        ":(){ :|:& };:",
    ];
    for (const w of dangerous) {
        if (lower.includes(w)) {
            violations.push(`L3: dangerous operation '${w}'`);
        }
    }
    return {
        passed: violations.length === 0,
        violations,
        risk: violations.length > 0 ? "high" : "low",
        reason: violations.length > 0
            ? violations[0]
            : "L3: safety boundaries clear",
        level: 3,
    };
}
