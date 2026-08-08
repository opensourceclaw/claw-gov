# Task: claw-gov v7.5.0 - Commit AgentRole Unification + Implementation

**From**: Friday
**To**: Jarvis
**Date**: 2026-08-07
**Priority**: High
**PipelineId**: pipeline-20260807-gov750
**Project**: claw-gov
**Version**: v7.5.0
**Stage**: CODE
**SubStage**: implementation
**Project Location**: ~/workspace/osprojects/claw-gov/

---

## Part 1: Commit AgentRole Unification (already done by Friday)

Friday 已完成 AgentRole 统一修改，需要 Jarvis 提交。修改的文件：

- `src/tools/substage-enforcer/types.ts` - AgentRole 改为通用名 + ROLE_ALIASES + resolveRole()
- `src/enforcers/types.ts` - AgentRole 改为通用名
- `src/tools/substage-enforcer/rules.ts` - 8 条规则角色名更新
- `src/enforcers/test-stage-enforcer.ts` - "Edith" -> "TestAgent"
- `src/enforcers/release-stage-enforcer.ts` - "Peter" -> "ProductOwner"
- `src/locks/git-commit-lock.ts` - "Friday" -> "ArchitectAgent"

### Commit 1 message:

```
refactor: v7.5.0 - unify AgentRole naming to generic taxonomy

- AgentRole: Friday->ArchitectAgent, Jarvis->CodeAgent, Edith->TestAgent, Peter->ProductOwner
- Add ROLE_ALIASES mapping + resolveRole() for backward compat
- Update SUBSTAGE_RULES with unified role names
- Update TestStageEnforcer, ReleaseStageEnforcer, GitCommitLock
- 228/228 tests pass, zero regressions
```

---

## Part 2: Implementation (SubStage: implementation)

提交 AgentRole 统一后，继续实现 v7.5.0 Dynamic Role Permissions。

详细设计文档: `docs/design/detailed-design-v7.5.0.md`

### Source Files (7 files)

```
src/permissions/
  ├── index.ts              # 导出
  ├── types.ts              # 类型定义 (AgentRole 已在 substage-enforcer/types.ts 定义，直接 re-export)
  ├── permission-matrix.ts  # 权限矩阵
  ├── hot-reloader.ts       # 热重载
  ├── permission-editor.ts  # 编辑 API
  ├── change-audit.ts       # 变更审计
  └── escalation.ts        # 紧急提权
```

### 关键实现

**permission-matrix.ts**:
- 构造函数从 SUBSTAGE_RULES 加载种子规则（现在已是通用名）
- `checkPermission(role: AgentRole, resource: string, action: string): PermissionResult`
- `addRule/updateRule/removeRule` - 返回 ValidationResult
- `loadFromConfig(path)` / `exportConfig()`

**hot-reloader.ts**:
- `start(watchPath, matrix)` - fs.watch, 500ms debounce
- `stop()`

**permission-editor.ts**:
- 封装 PermissionMatrix + ChangeAudit
- `grantPermission/revokePermission` with audit logging

**change-audit.ts**:
- 复用 AuditLog
- `record/getHistory/revert`

**escalation.ts**:
- `escalate(role, permissions, durationMs)` - 时间限制
- `checkExpired/getActiveEscalations/revokeEscalation`

### src/index.ts 导出

```typescript
export { PermissionMatrix, PermissionHotReloader, PermissionEditor, ChangeAudit, EscalationManager } from "./permissions";
export type { PermissionRule, PermissionConfig, PermissionChange, EscalationToken, PermissionView, ValidationResult } from "./permissions";
export { ROLE_ALIASES, resolveRole } from "./tools/substage-enforcer/types";
```

### Test Files (7 files)

```
tests/permissions/
  ├── permission-matrix.test.ts
  ├── hot-reloader.test.ts
  ├── permission-editor.test.ts
  ├── change-audit.test.ts
  ├── escalation.test.ts
  ├── integration-dynamic.test.ts
  └── backward-compat.test.ts
```

### Commit 2 message:

```
feat: v7.5.0 - Dynamic Role Permissions

- PermissionMatrix: runtime-adjustable permission rules
- PermissionHotReloader: file-watch based config reload (500ms debounce)
- PermissionEditor: grant/revoke API with audit trail
- ChangeAudit: permission change logging via AuditLog
- EscalationManager: time-limited emergency escalation
- 7 new test files, +40 tests target
- Backward compat: SUBSTAGE_RULES loaded as seed data
```

---

## Important Notes

- ⚠️ 分两次提交：先提交 AgentRole 统一，再提交 permissions 实现
- ⚠️ **Do NOT create GitHub Release**
- ⚠️ **Use English only**
- ⚠️ 不要修改现有 SUBSTAGE_RULES（已被 Friday 更新为通用名）
- ⚠️ 不要修改现有 FileWriteInterceptor/SubStageEnforcer - 只创建新 permissions 模块
- ⚠️ 保持 228 个现有测试通过

---

## Acceptance Criteria

- [ ] Commit 1 (AgentRole unification) successful
- [ ] Commit 2 (permissions implementation) successful
- [ ] `npm run build` passes
- [ ] `npm test` all pass (228 existing + 40 new = 268+)
- [ ] 7 source files in `src/permissions/`
- [ ] 7 test files in `tests/permissions/`
- [ ] Public API exports in `src/index.ts`
- [ ] git status clean

---

## Output Document

After completion, create a response document in `inbox/inbox-results/` containing:
- Completion status (SUCCESS/FAILED)
- Both commit hashes
- Implementation details
- Test results

---

## Project Location

`~/workspace/osprojects/claw-gov/`
