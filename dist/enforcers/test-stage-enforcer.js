"use strict";
/** claw-gov v7.2.0 — TEST Stage Enforcer */
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.TestStageEnforcer = void 0;
const fs = __importStar(require("fs"));
class TestStageEnforcer {
    violations = [];
    async enforceTestExecutor(input) {
        // 1. Verify executor is Edith
        if (input.claimedExecutor !== "Edith") {
            const msg = `TEST Stage test-acceptance requires Edith as executor, got ${input.claimedExecutor}`;
            this.violations.push(msg);
            return {
                enforced: true,
                allowed: false,
                actualExecutor: input.claimedExecutor,
                expectedExecutor: "Edith",
                reason: msg,
                blocked: true,
            };
        }
        // 2. Verify gate document exists and is authored by Edith
        try {
            if (!fs.existsSync(input.gateDocumentPath)) {
                return {
                    enforced: true,
                    allowed: false,
                    actualExecutor: input.claimedExecutor,
                    expectedExecutor: "Edith",
                    reason: `TEST gate document not found: ${input.gateDocumentPath}`,
                    blocked: true,
                };
            }
            const content = fs.readFileSync(input.gateDocumentPath, "utf-8");
            const authorMatch = content.match(/\*\*?Author\*\*?:\s*(\w+)/i) || content.match(/From:\s*(\w+)/i);
            const author = authorMatch?.[1];
            if (!author || author.toLowerCase() !== "edith") {
                const msg = `TEST gate document author is "${author ?? "unknown"}", expected "Edith"`;
                this.violations.push(msg);
                return {
                    enforced: true,
                    allowed: false,
                    actualExecutor: input.claimedExecutor,
                    expectedExecutor: "Edith",
                    reason: msg,
                    blocked: true,
                };
            }
        }
        catch (e) {
            return {
                enforced: true,
                allowed: false,
                reason: `Failed to read gate document: ${e}`,
                blocked: true,
            };
        }
        return {
            enforced: true,
            allowed: true,
            actualExecutor: "Edith",
            expectedExecutor: "Edith",
            reason: "Edith verified as TEST Stage executor",
            blocked: false,
        };
    }
    getViolations() {
        return [...this.violations];
    }
    reset() {
        this.violations = [];
    }
}
exports.TestStageEnforcer = TestStageEnforcer;
