"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InfoFlowControl = void 0;
/** Labels: lower index = lower security. Flow only allowed downward. */
const LABEL_ORDER = ["public", "internal", "confidential", "restricted"];
class InfoFlowControl {
    check(source, destination) {
        const srcIdx = LABEL_ORDER.indexOf(source);
        const dstIdx = LABEL_ORDER.indexOf(destination);
        if (srcIdx < 0 || dstIdx < 0) {
            return { allowed: false, sourceLabel: source, destLabel: destination, reason: "Unknown classification" };
        }
        // Can only flow to same or lower security (higher index)
        if (srcIdx > dstIdx) {
            return {
                allowed: false,
                sourceLabel: source,
                destLabel: destination,
                reason: `Cannot flow from ${source} to ${destination} (upward flow blocked)`,
            };
        }
        return { allowed: true, sourceLabel: source, destLabel: destination };
    }
    classify(data) {
        const lower = data.toLowerCase();
        if (lower.includes("password") || lower.includes("secret") || lower.includes("token") || lower.includes("api_key")) {
            return "restricted";
        }
        if (lower.includes("internal") || lower.includes("private")) {
            return "confidential";
        }
        return "internal";
    }
}
exports.InfoFlowControl = InfoFlowControl;
