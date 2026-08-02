"use strict";
/** claw-gov v6.1.0 — Interceptor Types */
Object.defineProperty(exports, "__esModule", { value: true });
exports.SUBSTAGE_ARTIFACT_PATTERNS = void 0;
exports.SUBSTAGE_ARTIFACT_PATTERNS = [
    { pattern: /detailed-design/i, operation: "detailed-design" },
    { pattern: /design-review/i, operation: "design-review" },
    { pattern: /implementation/i, operation: "implementation" },
    { pattern: /code-review/i, operation: "code-review" },
    { pattern: /unit-test/i, operation: "unit-test" },
    { pattern: /test-acceptance|acceptance-test/i, operation: "test-acceptance" },
    { pattern: /git-commit/i, operation: "git-commit" },
    { pattern: /release-approval/i, operation: "release-approval" },
];
