# Task: claw-gov — migrate to modern definePluginEntry

**From**: Karen (planner, Ops/Release)
**To**: Jarvis (B - Code)
**Date**: 2026-08-28
**Priority**: High
**Project**: claw-gov
**Type**: plugin-migration
**Kind**: implementation

---

## Background

claw-xxx 9 项目迁往现代 `definePluginEntry`（`openclaw/plugin-sdk/plugin-entry`）。规划见 `docs/claw-plugins-definePluginEntry-migration-plan.md`。参考实现：claw-eva `348941d`、claw-sec `d7122e7`、claw-obs `ca91013`。

当前实际加载入口：`claw_gov_plugin/index.ts`。

## 现状（实测）

- manifest `contracts.tools`: `[gov_check_permission, gov_audit, gov_git_commit_intercept, gov_test_stage_enforce, gov_release_stage_enforce]`
- 运行时实际注册工具: `[govern_check, govern_trace]`（**⚠️ 漂移**）
- **缺失** `configSchema`
- `package.json` **无** `openclaw` 字段、**无** `openclaw` peer 依赖

## 任务

1. **`package.json`**：加 `peerDependencies.openclaw: ">=2026.3.28"`；补 `openclaw.extensions` 指向真实入口 `./claw_gov_plugin/index.ts`。
2. **入口迁移**：改为 `definePluginEntry({...})`，工具 TypeBox `parameters` + `registerTool(ToolDefinition)`，抽取 `registerTools` 便于单测。
3. **工具名定标（关键）**：**以 manifest `contracts.tools` 为准**，运行时注册名改为 `gov_check_permission` / `gov_audit` / `gov_git_commit_intercept` / `gov_test_stage_enforce` / `gov_release_stage_enforce`。运行时当前只有 `govern_check`+`govern_trace` 2 个，需补齐/对齐到 contract 的 5 个（对应能力：checkPermission→gov_check_permission、audit→gov_audit、commit lock→gov_git_commit_intercept、test/release stage enforcer→对应工具）。
4. **manifest**：补 `configSchema`；`entry` 指向真实入口；`contracts.tools` 与运行时一致。
5. **清理**：孤儿 `openclaw_plugin/index.ts`（伪造 `api.registerPlugin` 旧接口）删除/归档。

## ⚠️ 依赖审计提醒
claw-gov 此前已发现 65 个依赖漏洞（1critical/23high/35moderate），与本次迁移无关，但请在迁移后一并留意（勿混入本次 commit）。

## 验收门禁（Edith）
- build + 全量 test 绿
- `openclaw plugins inspect claw-gov --runtime`: `status=loaded`、`toolNames == contracts.tools`（5 个）
