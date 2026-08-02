# Detailed Design: claw-gov v7.1.0 — Core Enforcement Layer

**Version**: v7.1.0 · **Date**: 2026-08-03 · **Author**: Jarvis (CODE Stage) · **Reviewer**: TBD

---

## 1. Overview

### 1.1 Objective

实现 DevClaw Core Enforcement Layer 的 claw-gov 侧组件，提供 SubStage 角色强制、文件写入拦截和测试结果验证能力。

### 1.2 Scope

| Component | Location | Files |
|-----------|----------|-------|
| SubStage Enforcer | `src/tools/substage-enforcer/` | 4 |
| File Write Interceptor | `src/interceptors/` | 2 |
| Test Result Validator | `src/validators/` | 2 |

### 1.3 Integration

所有组件通过类型共享集成，SubStage Enforcer 被 File Write Interceptor 直接调用进行权限验证。

---

## 2. SubStage Enforcer Tool

### 2.1 Interface Design

```typescript
class SubStageEnforcer {
  checkPermission(params: { operation, executor, pipelineId }): Promise<PermissionResult>
  recordCompletion(params: { operation, executor, pipelineId, artifactPath }): Promise<void>
  isSubStageComplete(operation, pipelineId): boolean
  getRequiredGate(operation): string | undefined
  getCompletionHistory(): CompletionRecord[]
}
```

### 2.2 Execution Rules

`SUBSTAGE_RULES` 表定义了 8 条规则：

| SubStage | Allowed Executor | RequiresGate | Delegation Target |
|----------|:----------------:|--------------|-------------------|
| detailed-design | Jarvis | plan-approval-gate | — |
| design-review | Friday | — | Friday |
| implementation | Jarvis | — | — |
| code-review | Friday | — | Friday |
| unit-test | Jarvis | — | — |
| test-acceptance | Edith | build-gate | Edith |
| git-commit | Friday | — | Friday |
| release-approval | Peter | — | Peter |

### 2.3 Permission Validation

`validatePermission(operation, executor)` 查询规则表，若 executor 不匹配则返回 `{ allowed: false, delegationHint }`，提示委托人。

### 2.4 Completion Tracking

`recordCompletion()` 在验证 executor 权限后，将记录写入内存数组。`getCompletionHistory()` 返回所有记录。

---

## 3. File Write Interceptor

### 3.1 Interception Logic

`FileWriteInterceptor.intercept(filePath, writer)` 匹配文件路径到 SubStage artifact pattern，调用 SubStage Enforcer 的 `validatePermission` 进行权限检查。

### 3.2 Pattern Matching

`SUBSTAGE_ARTIFACT_PATTERNS` 表将文件路径正则匹配到 SubStage：

| Pattern | Operation |
|---------|-----------|
| `detailed-design` | detailed-design |
| `design-review` | design-review |
| `implementation` | implementation |
| `code-review` | code-review |
| `unit-test` | unit-test |
| `test-acceptance\|acceptance-test` | test-acceptance |
| `git-commit` | git-commit |
| `release-approval` | release-approval |

### 3.3 Permission Check

拦截器调用 `validatePermission(operation, writer)`，返回 `WriteInterceptResult`，包含 `allowed`、`reason`、`matchedArtifact`、`expectedExecutor` 字段。

### 3.4 Violation Logging

所有被拦截的违规写入记录到 `violations` 数组，可通过 `getViolations()` 查询。

---

## 4. Test Result Validator

### 4.1 Validation Strategy

`TestResultValidator.validate(reportPath)` 分 5 步验证：
1. 文件存在性
2. 测试执行检查 (totalTests > 0)
3. 执行时间验证 (executionTimeMs > 0)
4. 伪造检测 (passed + failed + skipped === total)
5. 覆盖率验证

### 4.2 Test Report Parsing

支持 JSON 格式和 Markdown/文本格式的自动检测，从文本中提取 `total/passed/failed/skipped/executionTimeMs/coverage` 值。

### 4.3 Coverage Validation

检查 coverage 的 lines/functions/branches/statements 是否有至少一项 > 0。

### 4.4 Build Log Cross-Check

结构预留 build log 交叉验证，通过 `checks` 字段暴露各检查项状态。

---

## 5. Integration

### 5.1 OpenClaw Tool Registry

SubStage Enforcer 设计为可通过 OpenClaw Tool Registry 注册。

### 5.2 Pipeline State Integration

所有组件读取 `.devclaw/pipeline-state.json` 进行 pipeline 上下文查询。

### 5.3 Gate System Integration

`getRequiredGate()` 查询规则表返回所需的 Gate ID，与 devclaw Gate Registry 集成。

---

## 6. Acceptance Criteria

- [x] SubStage Enforcer checkPermission + recordCompletion
- [x] File Write Interceptor pattern matching + violation logging
- [x] Test Result Validator parsing + forgery detection
- [x] `npm run build` passes
- [x] `npm test` — 121/121 pass
- [x] TypeScript strict mode passes

---

## Approval

**Design Review**: Pending
**Approved by**: TBD
**Date**: TBD
