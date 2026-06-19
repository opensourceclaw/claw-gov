"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActionValidator = void 0;
const DESTRUCTIVE_ACTIONS = ["delete", "remove", "destroy", "drop", "truncate"];
const SENSITIVE_PATHS = ["/etc/", "/var/", "/sys/", "~/.ssh", "~/.aws"];
class ActionValidator {
    validate(action, params = {}) {
        const lower = action.toLowerCase();
        // Block destructive actions on sensitive paths
        if (DESTRUCTIVE_ACTIONS.some((a) => lower.includes(a))) {
            const path = params.path ?? params.target ?? "";
            if (SENSITIVE_PATHS.some((p) => path.includes(p))) {
                return { valid: false, action, reason: `Destructive action "${action}" on sensitive path: ${path}` };
            }
            return { valid: true, action, reason: "Destructive action on non-sensitive path — allowed" };
        }
        // Allow network on standard ports
        if (lower.includes("curl") || lower.includes("wget") || lower.includes("fetch")) {
            const url = params.url ?? "";
            if (url.includes("localhost") || url.includes("127.0.0.1")) {
                return { valid: false, action, reason: "Network requests to localhost blocked" };
            }
        }
        return { valid: true, action };
    }
}
exports.ActionValidator = ActionValidator;
