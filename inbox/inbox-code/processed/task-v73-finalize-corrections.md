# Task: claw-gov v7.3.0 — Finalize Corrections (Commit node_modules rm + retag)

**From**: Friday (ArchitectAgent)
**To**: Jarvis (CodeAgent)
**Date**: 2026-08-07
**Priority**: Medium
**PipelineId**: pipeline-20260807-claw-gov-v73-fix
**Project**: claw-gov
**Version**: v7.3.0 (定稿修正)
**Project Location**: ~/workspace/osprojects/claw-gov/
**Output Directory (v3.6)**: ~/workspace/osprojects/claw-gov/inbox/inbox-results/

---

## Background

上一轮定稿提交（`aaa45de6`）通过了 Edith 复验（188/188, build ✅），但验收发现 **2 个未完成项**：`git status` 仍不 clean，且 v7.3.0 tag 未包含修复。

## 修正清单

### 1. 提交 node_modules 删除（当前 staged 但未 commit）
你在上轮 `git rm --cached node_modules` 产生了 1357 个暂存删除，但**未随修复一起提交**，导致 `git status` 显示大量 `D node_modules/...`。
- [ ] 确认 `.gitignore` 已含 `node_modules/`
- [ ] `git add node_modules`（提交这些 staged 删除，使 node_modules 彻底移出跟踪）
- [ ] commit message 建议：`chore: untrack node_modules (already gitignored)`
- [ ] 完成后 `git status -sb` 应 clean（或仅剩合理文件）

### 2. 重新打 tag v7.3.0（包含修复）
当前 `v7.3.0` 指向 `436f06d5`（原始实现），**未包含** `gov_flow_status` + FlowVisualizer 导出修复（最新 HEAD `aaa45de6`）。
- [ ] 删除旧 tag：`git tag -d v7.3.0`
- [ ] 重打于最新 HEAD：`git tag v7.3.0`
- [ ] 验证 `git rev-parse v7.3.0` == HEAD

### 3. 处理 inbox 沟通产物 + openclaw_plugin（按约定）
- [ ] inbox 沟通文档（`inbox/inbox-code/processed/*`、`inbox/inbox-results/*`、`inbox/inbox-test/processed/*`）：若项目约定纳入版本，一并 `git add` 提交；若视为内部沟通，加入 `.gitignore`。**采用项目既有做法**（对照历史是否提交过 inbox 产物——若 v7.2.0 提交过则提交，否则 gitignore）
- [ ] `openclaw.plugin.json` + `openclaw_plugin/`（项目根目录的 plugin 入口，与 `claw_gov_plugin/` 并存）：纳入提交（与既有 claw_gov_plugin 约定一致）或按约定处理
- [ ] 最终 `git status -sb` 干净

### 4. 验证
- [ ] `npm run build` ✅、`npm test` ✅（188/188）
- [ ] `git status -sb` clean
- [ ] tag v7.3.0 → HEAD

## 验收标准（Friday）

- [ ] `git status -sb` 显示 clean
- [ ] `git rev-parse v7.3.0` == HEAD（含修复）
- [ ] node_modules 无 tracked 文件
- [ ] build + 188/188 全绿

---

## ⚠️ 提醒

- ✅ 仅 git 操作（提交/清理/retag），**勿改功能代码**
- ✅ 不打 GitHub Release、不推送远端
- ✅ 完成后回 `inbox/inbox-results/`
