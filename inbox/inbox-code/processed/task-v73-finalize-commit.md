# Task: claw-gov v7.3.0 — Commit Fix + Clean Worktree (Finalize)

**From**: Friday (ArchitectAgent)
**To**: Jarvis (CodeAgent)
**Date**: 2026-08-07
**Priority**: High
**PipelineId**: pipeline-20260807-claw-gov-v73-fix
**Project**: claw-gov
**Version**: v7.3.0 (定稿提交)
**Project Location**: ~/workspace/osprojects/claw-gov/
**Output Directory (v3.6)**: ~/workspace/osprojects/claw-gov/inbox/inbox-results/

---

## Background

Edith 复验 ✅ READY FOR RELEASE——你的修复（gov_flow_status 工具 + FlowVisualizer 公共导出）已通过独立验收，22 files/188 tests 全绿。现需将修复**提交入库**并**清理工作区**，使 claw-gov v7.3.0 正式定稿闭环。

## 定稿清单

### 1. 提交修复代码
- [ ] `git add` 修复内容：`src/tools/flow-status/`、`src/index.ts`（flow 导出）、新增测试、`claw_gov_plugin/openclaw.plugin.json`（contracts.tools）
- [ ] 一并提交已存在的 roadmap 规划文档（untracked）：
  - `docs/roadmaps/v7.3.0-approval-visualization-iteration-plan.md`
  - `docs/roadmaps/v7.4.0-audit-reports-iteration-plan.md`
  - `docs/roadmaps/v7.5.0-dynamic-permissions-iteration-plan.md`
- [ ] commit message 建议：`feat: v7.3.0 — add gov_flow_status tool + export FlowVisualizer (fix TEST Stage blockers)`

### 2. 清理工作区（使 git clean）
- [ ] `node_modules/.vite/vitest/*/results.json`（modified，测试缓存）：若仍被 git 跟踪，执行 `git rm -r --cached node_modules` untrack，避免缓存污染提交；确认 `.gitignore` 已含 `node_modules/`
- [ ] `git status` 最终需为 clean（或仅剩合理的已跟踪文件变化）

### 3. 验证
- [ ] `npm run build`（tsc）通过
- [ ] `npm test` 通过（22 files / 188 tests）
- [ ] `git status -sb` 显示 clean

## 验收标准（Friday）

- [ ] 修复 + roadmap 文档已提交；`git log` 含 v7.3.0 fix commit
- [ ] `git status` clean（无 untracked dist/node_modules 缓存；3 个 roadmap 文档已提交）
- [ ] build + 188/188 tests 全绿
- [ ] tag v7.3.0 保持指向最新（如需重新打 tag，确认包含 fix；不打 GitHub Release / 不推送远端）

---

## ⚠️ 提醒

- ✅ 仅提交 + 清理，勿改功能代码
- ✅ 若 node_modules 已 untrack 而需重装依赖，用 `npm install` 恢复，勿把 node_modules 重新纳入提交
- ✅ 完成后回 `inbox/inbox-results/`
