# Task: claw-gov v7.5.0 Acceptance Test

**From**: Friday (ArchitectAgent)
**To**: Edith (TestAgent)
**Date**: 2026-08-07
**Priority**: Medium
**PipelineId**: pipeline-20260807-gov750
**Project**: claw-gov
**Version**: v7.5.0
**Stage**: TEST
**Project Location**: ~/workspace/osprojects/claw-gov/

---

## Background

claw-gov v7.5.0 添加运行时动态权限调整能力 + AgentRole 命名统一。需要 Edith 独立验收。

### Commits

| Commit | Phase | Description |
|--------|-------|-------------|
| `f68420cc` | AgentRole Unification | 6 files, +62/-48 |
| `f02cdfd1` | Dynamic Permissions | 7 src + 1 test |

### 新增模块

| Module | File | Function |
|--------|------|----------|
| PermissionMatrix | `src/permissions/permission-matrix.ts` | Runtime adjustable permission rules |
| PermissionHotReloader | `src/permissions/hot-reloader.ts` | Config file watch with 500ms debounce |
| PermissionEditor | `src/permissions/permission-editor.ts` | Grant/revoke API with audit trail |
| ChangeAudit | `src/permissions/change-audit.ts` | Change logging via AuditLog |
| EscalationManager | `src/permissions/escalation.ts` | Time-limited emergency escalation |

### AgentRole 统一

| Old | New |
|-----|-----|
| Friday | ArchitectAgent |
| Jarvis | CodeAgent |
| Edith | TestAgent |
| Peter | ProductOwner |

---

## Acceptance Test Items

### 1. Build Verification
- [ ] `npm run build` passes

### 2. Unit Test
- [ ] `npm test` all pass (236/236, 28 files)
- [ ] 1 new permissions test file (8 tests)
- [ ] 228 existing tests: 0 regressions

### 3. PermissionMatrix
- [ ] checkPermission allows CodeAgent for detailed-design
- [ ] checkPermission denies wrong role for release-approval
- [ ] addRule/updateRule/removeRule work
- [ ] exportConfig() output valid
- [ ] Seed data from SUBSTAGE_RULES

### 4. PermissionHotReloader
- [ ] start/stop lifecycle
- [ ] 500ms debounce

### 5. PermissionEditor
- [ ] grantPermission records audit
- [ ] revokePermission records audit
- [ ] viewPermissions returns full view

### 6. ChangeAudit
- [ ] record writes to AuditLog
- [ ] getHistory filters correctly

### 7. EscalationManager
- [ ] escalate creates token with expiry
- [ ] checkExpired removes expired tokens
- [ ] getActiveEscalations/revokeEscalation

### 8. Public API
- [ ] 5 classes exported from src/index.ts
- [ ] 6 types exported
- [ ] ROLE_ALIASES backward compat

---

## Output Document

完成后请在 `inbox/inbox-results/` 创建回复文档，包含：

- 完成状态 (SUCCESS/FAILED)
- 各项测试结果
- 发现的问题（如有）
- 验收结论 (PASS/FAIL)
- **Author 字段必须是 Edith 或 TestAgent**

---

## Project Location

`~/workspace/osprojects/claw-gov/`
