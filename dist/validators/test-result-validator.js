"use strict";
/** claw-gov v6.1.0 — Test Result Validator */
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
exports.TestResultValidator = void 0;
const fs = __importStar(require("fs"));
class TestResultValidator {
    validate(reportPath) {
        const issues = [];
        const checks = {
            reportExists: false,
            testsExecuted: false,
            executionTimeValid: false,
            noForgery: true,
            coverageValid: false,
        };
        // Check report exists and parse it
        let report;
        try {
            checks.reportExists = fs.existsSync(reportPath);
            if (!checks.reportExists) {
                return {
                    valid: false,
                    report: null,
                    issues: [`Test report not found: ${reportPath}`],
                    checks,
                };
            }
            const content = fs.readFileSync(reportPath, "utf-8");
            report = this.parseReport(content, reportPath);
        }
        catch (e) {
            return {
                valid: false,
                report: null,
                issues: [`Failed to parse test report: ${e}`],
                checks,
            };
        }
        // Check tests executed
        checks.testsExecuted = report.totalTests > 0;
        if (!checks.testsExecuted) {
            issues.push("No tests were executed (totalTests = 0)");
        }
        // Check execution time is valid
        checks.executionTimeValid = report.executionTimeMs > 0;
        if (!checks.executionTimeValid) {
            issues.push(`Suspicious execution time: ${report.executionTimeMs}ms`);
        }
        // Check for forgeries
        if (report.totalTests > 0 && report.passedTests + report.failedTests + report.skippedTests !== report.totalTests) {
            checks.noForgery = false;
            issues.push(`Test count mismatch: total=${report.totalTests}, ` +
                `passed=${report.passedTests}, failed=${report.failedTests}, skipped=${report.skippedTests}`);
        }
        // Check coverage
        if (report.coverage) {
            const cov = report.coverage;
            const hasCoverage = cov.lines > 0 || cov.functions > 0 || cov.branches > 0 || cov.statements > 0;
            checks.coverageValid = hasCoverage;
            if (!hasCoverage) {
                issues.push("Coverage report present but all metrics are 0 — possible forgery");
            }
        }
        else {
            issues.push("No coverage data in test report");
        }
        return {
            valid: issues.length === 0,
            report,
            issues,
            checks,
        };
    }
    parseReport(content, path) {
        let parsed = {};
        try {
            parsed = JSON.parse(content);
        }
        catch {
            // Not JSON — extract from markdown/text
            const totalMatch = content.match(/total[:\s]+(\d+)/i);
            const passedMatch = content.match(/passed[:\s]+(\d+)/i);
            const failedMatch = content.match(/failed[:\s]+(\d+)/i);
            const skippedMatch = content.match(/skipped[:\s]+(\d+)/i);
            const timeMatch = content.match(/(\d+)ms/);
            const covMatch = content.match(/coverage[:\s]+([\d.]+)%/i);
            parsed = {
                totalTests: totalMatch ? parseInt(totalMatch[1]) : 0,
                passedTests: passedMatch ? parseInt(passedMatch[1]) : 0,
                failedTests: failedMatch ? parseInt(failedMatch[1]) : 0,
                skippedTests: skippedMatch ? parseInt(skippedMatch[1]) : 0,
                executionTimeMs: timeMatch ? parseInt(timeMatch[1]) : 0,
                coverage: covMatch ? {
                    lines: parseFloat(covMatch[1]),
                    functions: parseFloat(covMatch[1]),
                    branches: parseFloat(covMatch[1]),
                    statements: parseFloat(covMatch[1]),
                } : undefined,
            };
        }
        return {
            path,
            totalTests: parsed.totalTests ?? 0,
            passedTests: parsed.passedTests ?? 0,
            failedTests: parsed.failedTests ?? 0,
            skippedTests: parsed.skippedTests ?? 0,
            executionTimeMs: parsed.executionTimeMs ?? 0,
            coverage: parsed.coverage,
            generatedAt: parsed.generatedAt ?? new Date().toISOString(),
        };
    }
}
exports.TestResultValidator = TestResultValidator;
