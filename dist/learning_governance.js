"use strict";
// claw-gov v5.2.0 — L4: Learning Governance
// Ported from Python v4.7.1 full production logic
Object.defineProperty(exports, "__esModule", { value: true });
exports.LearningGovernance = void 0;
exports.checkLearningGovernance = checkLearningGovernance;
const config_1 = require("./config");
// ---------------------------------------------------------------------------
// Backward-compat standalone function (kept from v5.0.0)
// ---------------------------------------------------------------------------
function checkLearningGovernance(action) {
    const meta = action.context ?? {};
    const repeatOps = Number(meta.repeat_ops ?? 0);
    if (repeatOps > 50) {
        return {
            passed: false,
            violations: [`L4: excessive repeat ops (${repeatOps} > 50)`],
            risk: "medium",
            reason: "Too many repeated operations \u2014 possible loop",
            level: 4,
        };
    }
    return {
        passed: true,
        violations: [],
        risk: "low",
        reason: "L4: learning governance OK",
        level: 4,
    };
}
// ---------------------------------------------------------------------------
// LearningGovernance class (ported from Python v4.7.1)
// ---------------------------------------------------------------------------
/**
 * Layer 4: Learning Governance engine.
 *
 * Controls learning metadata -- rate, direction, convergence -- and
 * validates learning state.
 */
class LearningGovernance {
    config;
    _state;
    _feedbackHistory;
    constructor(config) {
        this.config = config ?? (0, config_1.defaultLearningConfig)();
        this._state = {
            current_rate: this.config.base_learning_rate,
            total_updates: 0,
            convergence_score: 0.0,
            momentum: 0.0,
            last_update: new Date().toISOString(),
        };
        this._feedbackHistory = [];
    }
    // ------------------------------------------------------------------
    // setLearningRate
    // ------------------------------------------------------------------
    setLearningRate(rate) {
        const clamped = Math.max(this.config.min_learning_rate, Math.min(this.config.max_learning_rate, rate));
        this._state.current_rate = clamped;
    }
    // ------------------------------------------------------------------
    // guideDirection
    // ------------------------------------------------------------------
    guideDirection(feedback) {
        const reward = feedback.reward;
        // Record into history (max 10 entries)
        this._feedbackHistory.push(reward);
        if (this._feedbackHistory.length > 10) {
            this._feedbackHistory = this._feedbackHistory.slice(-10);
        }
        let delta;
        let direction;
        let reason;
        if (reward > 0.5) {
            delta = 0.0;
            direction = "maintain";
            reason = `Strong positive feedback (reward=${reward.toFixed(2)})`;
        }
        else if (reward > 0) {
            delta = this.config.base_learning_rate * 0.1;
            direction = "increase";
            reason = `Positive feedback (reward=${reward.toFixed(2)})`;
        }
        else if (reward > -0.5) {
            delta = -this.config.base_learning_rate * 0.2;
            direction = "decrease";
            reason = `Slightly negative feedback (reward=${reward.toFixed(2)})`;
        }
        else {
            delta = -this.config.base_learning_rate * 0.5;
            direction = "decrease";
            reason = `Strong negative feedback (reward=${reward.toFixed(2)})`;
        }
        // Apply rate adjustment
        const newRate = this._state.current_rate + delta;
        this.setLearningRate(newRate);
        // Update convergence from history
        if (this._feedbackHistory.length > 0) {
            const avgReward = this._feedbackHistory.reduce((a, b) => a + b, 0) /
                this._feedbackHistory.length;
            this._state.convergence_score = Math.max(0.0, Math.min(1.0, avgReward));
        }
        this._state.total_updates += 1;
        this._state.momentum = Math.max(-1.0, Math.min(1.0, delta / this.config.base_learning_rate));
        this._state.last_update = new Date().toISOString();
        return {
            rate_adjustment: Math.round(delta * 1e6) / 1e6,
            direction,
            confidence: Math.round(Math.abs(reward) * 100) / 100,
            reason,
        };
    }
    // ------------------------------------------------------------------
    // validateLearning
    // ------------------------------------------------------------------
    validateLearning(_update) {
        const update = _update ?? this._state;
        if (update.current_rate < this.config.min_learning_rate) {
            return false;
        }
        if (update.current_rate > this.config.max_learning_rate) {
            return false;
        }
        if (update.convergence_score < 0.0 || update.convergence_score > 1.0) {
            return false;
        }
        if (update.momentum < -1.0 || update.momentum > 1.0) {
            return false;
        }
        return true;
    }
    // ------------------------------------------------------------------
    // guideFromConsciousness
    // ------------------------------------------------------------------
    guideFromConsciousness(signal) {
        const threshold = this.config.consciousness_learning_threshold;
        const adjustment = this.config.consciousness_learning_adjustment;
        if (signal < -threshold) {
            const newRate = this._state.current_rate - adjustment;
            this.setLearningRate(newRate);
        }
        else if (signal > threshold) {
            const newRate = this._state.current_rate + adjustment;
            this.setLearningRate(newRate);
        }
    }
    // ------------------------------------------------------------------
    // getLearningMetrics
    // ------------------------------------------------------------------
    getLearningMetrics() {
        return { ...this._state };
    }
}
exports.LearningGovernance = LearningGovernance;
