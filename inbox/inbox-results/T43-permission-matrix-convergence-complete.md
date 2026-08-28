# Report: T43-permission-matrix-convergence — 阶段 2 T43a 角色名对齐完成

**Status**: completed
**From**: CodeAgent (Jarvis)
**Date**: 2026-08-21
**Priority**: P1

---

## 验收结果

- [x] claw-gov 的 AgentRole 类型包含 Releaser（与 devclaw ADR-008 对齐）
- [x] ROLE_ALIASES 包含 Karen→Releaser
- [x] 未改 src 逻辑（只改类型定义 + 别名，1 文件）
- [x] claw-gov npm test 236/236 全绿
- [x] CI 全绿（run 32437979344，commit d3f9212a）

## 改动

`claw-gov/src/tools/substage-enforcer/types.ts`（commit d3f9212a）：

```typescript
// AgentRole: + "Releaser"
export type AgentRole = "ArchitectAgent" | "CodeAgent" | "TestAgent" | "ProductOwner" | "Releaser" | "System";
// ROLE_ALIASES: + Karen
"Karen": "Releaser",
```

## 验证

- 对齐确认：devclaw `src/permissions/role.ts` ADR-008 canonical Role = Architect/Coder/Tester/Releaser/Owner，且 `karen: ["Releaser"]`（line 14）——claw-gov 侧别名 Karen→Releaser 与其精确一致
- 本地：build 通过、236/236 tests passed
- CI：claw-gov push 触发全绿

## 说明

- T43b（PermissionMatrix 委托 devclaw 矩阵）与 T43c（SubStageEnforcer 删独立实例）为架构设计后续任务，按约束本次未动
- 本次未发布 claw-gov 新版本：devclaw 依赖 registry `^7.6.0`，若 devclaw 侧需要使用 Releaser 类型/别名，需发布 v7.7.0（另开任务）
