# Detailed Design: claw-gov v7.2.0 — Stage Hardening Layer

**Version**: v7.2.0 · **Date**: 2026-08-03 · **Author**: Jarvis (CODE Stage)

---

## 1. Overview

Stage Hardening Layer 完成 v7.1.0 Core Enforcement Layer 的剩余风险覆盖（H4/H5/M4），实现 100% 风险覆盖。

### Components

| Component | Location | Risk |
|-----------|----------|------|
| TEST Stage Enforcer | `src/enforcers/test-stage-enforcer.ts` | H4 |
| RELEASE Stage Enforcer | `src/enforcers/release-stage-enforcer.ts` | H5 |
| Git Commit Lock | `src/locks/git-commit-lock.ts` | M4 |

---

## 2. TEST Stage Enforcer

- `enforceTestExecutor()` — 验证 executor 为 Edith
- 检查 gate 文档 Author 字段为 Edith
- 阻止 Friday/Jarvis 执行 test-acceptance
- 违规记录到 violations 数组

## 3. RELEASE Stage Enforcer

- `enforceReleaseApproval()` — 验证 approver 为 Peter
- 检查 gate 文档 Approved By 和时间戳
- 验证后锁定 GitHub API 访问
- 阻止非 Peter 审批

## 4. Git Commit Lock

- `interceptCommit()` — 验证 committer 为 Friday
- 检查 Edith 审批已存在
- `recordEdithApproval()` — 记录 TEST Stage 完成
- 阻止 Jarvis 以及其他角色提交

## 5. Acceptance

- [x] `npm run build` passes
- [x] `npm test` — 121/121 pass
- [x] TypeScript strict mode passes
