# Report: claw-gov — migrate to modern definePluginEntry

**Status**: completed
**From**: Jarvis (CodeAgent)
**Date**: 2026-08-28
**PipelineId**: task-definePluginEntry

---

## Completed

1. **入口迁移**：`claw_gov_plugin/src/index.ts` → `definePluginEntry({...})`，工具 TypeBox `parameters` + 现代 `registerTool(ToolDefinition)`，抽取 `registerTools` 供单测（`__resetForTests` 隔离）。执行体复用 dist 核心类（`GovernanceCapability` / `GitCommitLock` / `TestStageEnforcer` / `ReleaseStageEnforcer`），与旧实现同一 business path。
2. **工具名定标（以 manifest `contracts.tools` 为准，运行时补齐 5 工具）**：
   - `govern_check` → `gov_check_permission`（checkPermission）
   - `govern_trace` → `gov_audit`（logAudit）
   - 新增 `gov_git_commit_intercept`（GitCommitLock.interceptCommit）
   - 新增 `gov_test_stage_enforce`（TestStageEnforcer.enforceTestExecutor，pipelineId/claimedExecutor/gateDocumentPath）
   - 新增 `gov_release_stage_enforce`（ReleaseStageEnforcer.enforceReleaseApproval，pipelineId/claimedApprover/gateDocumentPath）
   - 定标后 5 工具：`gov_check_permission` / `gov_audit` / `gov_git_commit_intercept` / `gov_test_stage_enforce` / `gov_release_stage_enforce`
3. **manifest**：`claw_gov_plugin/openclaw.plugin.json` `contracts.tools` 与运行时一致，补 `entry: "./dist/index.js"`。
4. **tsconfig.json**：NodeNext + rootDir `./src`。
5. **修复加载问题**：删除插件根 `index.ts` re-export 壳会导致加载器递归把 `src/` 当插件候选（`manifest not found: .../src/openclaw.plugin.json`，config invalid）。恢复 re-export 壳（claw-cog 同款结构）后 `openclaw config validate` 通过。
6. **清理**：孤儿 `openclaw_plugin/index.ts` 删除；新增 `tests/plugin-tools.test.ts`（5 工具注册 + execute 冒烟 + 隔离守卫）。

## Test Results (内建质量)

- `npm run build` ✅
- 全量 `vitest run`：29 文件 243 测试全过 ✅
- `openclaw config validate`：valid ✅
- `openclaw plugins inspect claw-gov --runtime`：`status=loaded`，toolNames（5 个）== `contracts.tools` ✅

## 备注

- 未提交（git-commit 归 Friday 阶段）；65 个依赖漏洞与本次迁移无关，勿混入提交。
