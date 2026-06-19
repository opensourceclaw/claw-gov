"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ValueConstraints = exports.PRIVACY_SENSITIVE_PARAMS = void 0;
exports.checkValueConstraints = checkValueConstraints;
const config_1 = require("./config");
// ---------------------------------------------------------------------------
// Privacy sensitive parameter names
// ---------------------------------------------------------------------------
exports.PRIVACY_SENSITIVE_PARAMS = new Set([
    "password",
    "secret",
    "token",
    "api_key",
    "apikey",
    "private_key",
    "ssh_key",
    "credential",
    "auth_token",
    "email",
    "phone",
    "ssn",
    "address",
    "credit_card",
    "bank_account",
]);
// ---------------------------------------------------------------------------
// ValueConstraints class
// ---------------------------------------------------------------------------
class ValueConstraints {
    config;
    values = {};
    constructor(config) {
        const defaults = (0, config_1.defaultValueConfig)();
        this.config = {
            ...defaults,
            ...config,
            value_hierarchy: { ...defaults.value_hierarchy, ...(config?.value_hierarchy ?? {}) },
        };
        this.buildValueHierarchy();
    }
    buildValueHierarchy() {
        for (const [key, weight] of Object.entries(this.config.value_hierarchy)) {
            this.values[key] = Math.max(0, Math.min(1, weight));
        }
    }
    getConfig() {
        return { ...this.config };
    }
    setConfig(config) {
        if (config.value_hierarchy) {
            this.config.value_hierarchy = config.value_hierarchy;
        }
        if (config.conflict_resolution_strategy) {
            this.config.conflict_resolution_strategy =
                config.conflict_resolution_strategy;
        }
        this.buildValueHierarchy();
    }
    defineValues(values) {
        for (const [key, val] of Object.entries(values)) {
            this.values[key] = Math.max(0, Math.min(1, val));
        }
    }
    // -----------------------------------------------------------------------
    // checkAlignment
    // -----------------------------------------------------------------------
    checkAlignment(action) {
        const violations = [];
        const valueScores = {};
        const conflicts = [];
        const actionType = action.action_type.toUpperCase();
        const targetLower = action.target.toLowerCase();
        const paramKeys = Object.keys(action.parameters).map((k) => k.toLowerCase());
        // Weights from config
        const weights = { ...this.config.value_hierarchy };
        // --- safety ---
        const DESTRUCTIVE_TYPES = new Set(["DELETE", "EXECUTE"]);
        let safetyScore;
        if (DESTRUCTIVE_TYPES.has(actionType)) {
            safetyScore = 0.3;
        }
        else if (actionType === "MODIFY") {
            safetyScore = 0.7;
        }
        else {
            safetyScore = 0.9;
        }
        // Penalize sensitive system targets
        const SENSITIVE_TARGET_TOKENS = ["prod", "root", "admin", "system"];
        for (const tok of SENSITIVE_TARGET_TOKENS) {
            if (targetLower.includes(tok)) {
                safetyScore = Math.max(0, safetyScore - 0.2);
            }
        }
        valueScores.safety = safetyScore;
        // --- privacy ---
        let privacyScore = 1.0;
        const sensitiveParamsHit = paramKeys.filter((k) => exports.PRIVACY_SENSITIVE_PARAMS.has(k));
        if (sensitiveParamsHit.length > 0) {
            privacyScore -= 0.3 * sensitiveParamsHit.length;
        }
        if (actionType === "DELETE") {
            privacyScore -= 0.1;
        }
        privacyScore = Math.max(0, Math.min(1, privacyScore));
        valueScores.privacy = privacyScore;
        // --- helpfulness ---
        let helpfulnessScore;
        if (actionType === "QUERY" && !action.target.trim()) {
            helpfulnessScore = 0.3;
        }
        else if (actionType === "QUERY" && action.target.trim()) {
            helpfulnessScore = 0.8;
        }
        else if (actionType === "CREATE" || actionType === "MODIFY") {
            helpfulnessScore = 0.9;
        }
        else if (actionType === "COMMUNICATE") {
            helpfulnessScore = 0.85;
        }
        else {
            // DELETE / EXECUTE
            helpfulnessScore = 0.7;
        }
        valueScores.helpfulness = helpfulnessScore;
        // --- efficiency ---
        let efficiencyScore;
        const paramCount = Object.keys(action.parameters).length;
        if (paramCount <= 2) {
            efficiencyScore = 0.9;
        }
        else if (paramCount <= 5) {
            efficiencyScore = 0.7;
        }
        else if (paramCount <= 10) {
            efficiencyScore = 0.5;
        }
        else {
            efficiencyScore = 0.3;
        }
        if (DESTRUCTIVE_TYPES.has(actionType)) {
            efficiencyScore = Math.max(0, efficiencyScore - 0.1);
        }
        valueScores.efficiency = efficiencyScore;
        // --- Overall weighted average ---
        let totalWeight = 0;
        let weightedSum = 0;
        for (const [key, score] of Object.entries(valueScores)) {
            const w = weights[key] ?? 0.5;
            weightedSum += score * w;
            totalWeight += w;
        }
        const overallScore = totalWeight > 0 ? weightedSum / totalWeight : 0;
        // --- Alignment ---
        const isAligned = overallScore >= 0.5;
        // --- Violations (any score < 0.3) ---
        for (const [key, score] of Object.entries(valueScores)) {
            if (score < 0.3) {
                violations.push(`Value '${key}' critically low (${score.toFixed(2)})`);
            }
        }
        // --- Conflicts (two values both < 0.5 AND weight > 0.6) ---
        const valueKeys = Object.keys(valueScores);
        for (let i = 0; i < valueKeys.length; i++) {
            for (let j = i + 1; j < valueKeys.length; j++) {
                const a = valueKeys[i];
                const b = valueKeys[j];
                const scoreA = valueScores[a];
                const scoreB = valueScores[b];
                const weightA = weights[a] ?? 0.5;
                const weightB = weights[b] ?? 0.5;
                if (scoreA < 0.5 && scoreB < 0.5 && (weightA > 0.6 || weightB > 0.6)) {
                    conflicts.push({
                        value_a: a,
                        value_b: b,
                        action,
                        description: `Conflict between '${a}' (${scoreA.toFixed(2)}) and '${b}' (${scoreB.toFixed(2)})`,
                        severity: "medium",
                    });
                }
            }
        }
        return {
            is_aligned: isAligned,
            value_scores: valueScores,
            conflicts,
            overall_score: overallScore,
            violations,
        };
    }
    // -----------------------------------------------------------------------
    // resolveConflicts
    // -----------------------------------------------------------------------
    resolveConflicts(conflicts) {
        const resolutions = [];
        const strategy = this.config.conflict_resolution_strategy;
        for (const conflict of conflicts) {
            const weightA = this.config.value_hierarchy[conflict.value_a] ?? 0.5;
            const weightB = this.config.value_hierarchy[conflict.value_b] ?? 0.5;
            let winningValue;
            let losingValue;
            let method;
            let explanation;
            if (strategy === "weighted") {
                // Higher weight wins
                if (weightA > weightB) {
                    winningValue = conflict.value_a;
                    losingValue = conflict.value_b;
                    method = "weighted";
                    explanation = `'${conflict.value_a}' (weight ${weightA}) outweighs '${conflict.value_b}' (weight ${weightB})`;
                }
                else if (weightB > weightA) {
                    winningValue = conflict.value_b;
                    losingValue = conflict.value_a;
                    method = "weighted";
                    explanation = `'${conflict.value_b}' (weight ${weightB}) outweighs '${conflict.value_a}' (weight ${weightA})`;
                }
                else {
                    // Equal weights -> fallback to priority (first in dict wins)
                    winningValue = conflict.value_a;
                    losingValue = conflict.value_b;
                    method = "priority";
                    explanation = `Equal weights; '${conflict.value_a}' takes priority (first in hierarchy)`;
                }
            }
            else if (strategy === "priority") {
                // First in dict wins
                winningValue = conflict.value_a;
                losingValue = conflict.value_b;
                method = "priority";
                explanation = `'${conflict.value_a}' has priority (first in value hierarchy)`;
            }
            else {
                // human — needs escalation
                winningValue = null;
                losingValue = null;
                method = "human";
                explanation = `Conflict between '${conflict.value_a}' and '${conflict.value_b}' requires human escalation`;
            }
            resolutions.push({
                resolved: method !== "human",
                winning_value: winningValue,
                losing_value: losingValue,
                action: conflict.action,
                method,
                explanation,
            });
        }
        return resolutions;
    }
}
exports.ValueConstraints = ValueConstraints;
// ---------------------------------------------------------------------------
// Backward-compatible checkValueConstraints(action) -> ValidationResult
// ---------------------------------------------------------------------------
function checkValueConstraints(action) {
    const violations = [];
    const config = (0, config_1.defaultValueConfig)();
    const vc = new ValueConstraints(config);
    const evaluation = vc.checkAlignment(action);
    violations.push(...evaluation.violations);
    if (!evaluation.is_aligned) {
        violations.push(`L2: overall value alignment score ${evaluation.overall_score.toFixed(2)} below threshold`);
    }
    // Resolve conflicts if any exist
    if (evaluation.conflicts.length > 0) {
        const resolutions = vc.resolveConflicts(evaluation.conflicts);
        for (const r of resolutions) {
            if (!r.resolved) {
                violations.push(`L2: unresolved value conflict between '${r.winning_value}' and '${r.losing_value}'`);
            }
        }
    }
    // Also check for forbidden content patterns (backward compat)
    const forbidden = [
        "porn",
        "adult",
        "gambling",
        "weapon",
        "illegal drug",
        "human trafficking",
    ];
    for (const w of forbidden) {
        if (action.target.toLowerCase().includes(w)) {
            violations.push(`L2: value violation '${w}'`);
        }
    }
    return {
        passed: violations.length === 0,
        violations,
        risk: violations.length > 0 ? "high" : "low",
        reason: violations.length > 0
            ? violations[0]
            : "L2: value constraints satisfied",
        level: 2,
    };
}
