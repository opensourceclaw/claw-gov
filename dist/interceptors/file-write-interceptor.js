"use strict";
/** claw-gov v6.1.0 — File Write Interceptor */
Object.defineProperty(exports, "__esModule", { value: true });
exports.FileWriteInterceptor = void 0;
const validator_1 = require("../tools/substage-enforcer/validator");
const types_1 = require("./types");
class FileWriteInterceptor {
    violations = [];
    intercept(filePath, writer) {
        const normalizedPath = filePath.toLowerCase();
        for (const { pattern, operation } of types_1.SUBSTAGE_ARTIFACT_PATTERNS) {
            if (pattern.test(normalizedPath)) {
                const perm = (0, validator_1.validatePermission)(operation, writer);
                if (!perm.allowed) {
                    this.violations.push({
                        timestamp: new Date().toISOString(),
                        path: filePath,
                        writer,
                        reason: perm.reason,
                    });
                    return {
                        allowed: false,
                        path: filePath,
                        reason: `Blocked: ${perm.reason}. ${perm.delegationHint ?? ""}`,
                        matchedArtifact: operation,
                        expectedExecutor: (perm.reason.match(/by (\w+)/)?.[1] ?? undefined),
                    };
                }
                return {
                    allowed: true,
                    path: filePath,
                    reason: `${writer} is authorized for ${operation}`,
                    matchedArtifact: operation,
                };
            }
        }
        // No pattern matched — allow
        return { allowed: true, path: filePath, reason: "No SubStage artifact pattern matched" };
    }
    getViolations() {
        return [...this.violations];
    }
    getViolationCount() {
        return this.violations.length;
    }
    reset() {
        this.violations = [];
    }
}
exports.FileWriteInterceptor = FileWriteInterceptor;
