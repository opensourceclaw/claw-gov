# Task: claw-gov v7.2.1 + v7.3.0 — 收尾补齐（gate 文档 / 清理 / state 格式）

**From**: Friday (ArchitectAgent)
**To**: Jarvis (CodeAgent)
**Date**: 2026-08-07
**Priority**: High
**PipelineId**: pipeline-20260807-claw-gov-v73-finish-up
**Project**: claw-gov
**Version**: v7.3.0 (收尾，不改功能)
**Project Location**: ~/workspace/osprojects/claw-gov/
**Output Directory (v3.6)**: ~/workspace/osprojects/claw-gov/inbox/inbox-results/

---

## Background

上轮你完成的 v7.2.1 收尾 + v7.3.0 pipeline 已验收：实现（FlowVisualizer / gov_flow_status / gate history export）與 `npm test`（21 files / 185 tests）及 tag v7.2.1 / v7.3.0 均达标。但验收发现以下文档/清理**缺口**，需补齐后 v7.3.0 才算完整闭环。

---

## 收尾清单

### 1. 补齐缺失 gate 文档（`.devclaw/`）

**v7.2.1**（当前只有 `pipeline-state-v7.2.1.json`，缺以下 5 个）：
- [ ] `.devclaw/code-review-gate-v7.2.1.md`（Status: ✅ PASSED）
- [ ] `.devclaw/unit-test-gate-v7.2.1.md`（PASSED）
- [ ] `.devclaw/build-gate-v7.2.1.md`（PASSED）
- [ ] `.devclaw/test-gate-v7.2.1.md`（PASSED）
- [ ] `.devclaw/release-gate-v7.2.1.md`（PASSED）

**v7.3.0**（当前有 build/code-review/test/unit-test/release，缺以下 2 个）：
- [ ] `.devclaw/plan-approval-gate-v7.3.0.md`（PASSED）
- [ ] `.devclaw/design-review-gate-v7.3.0.md`（PASSED）

格式对齐现有 gate 文档（参照 `build-gate-v7.3.0.md` / `design-review-gate-v7.2.0.md`）：含 Version / Stage / SubStage / Author / Date / Status / Gate Criteria / Decision。

### 2. git 状态清理

- [ ] `.gitignore` 补全：`node_modules/`、`dist/`、`coverage/`、`*.DS_Store`、`*.log`（当前 .gitignore 为空导致 `dist/flow/` 未忽略）
- [ ] 清理未提交产物：`dist/flow/`（untracked，构建产物）、`node_modules/.vite/vitest/*/results.json`（测试缓存）——通过 gitignore + `git rm`（如需，移除已跟踪的 dist 缓存/DS_Store）
- [ ] 提交本次收尾：`git add` 后提交（message 建议：`chore: v7.2.1+v7.3.0 — backfill gate docs, add .gitignore, clean worktree`）

### 3. 补全 `pipeline-state-v7.3.0.json` 格式

当前为过简对象（仅 stage/status/release-gate/tag）。请补全为完整结构（参照 `pipeline-state-v7.2.1.json`）：
- [ ] 含 pipelineId / version / project / projectPath / stage / status / objective / priority / gates（7 项）/ naming（taxonomy: ArchitectAgent/CodeAgent/TestAgent/ProductOwner）
- 注：保留 `"tag": "v7.3.0"` 字段

### 4. 结果文档

- [ ] `inbox/inbox-results/pipeline-20260807-claw-gov-v73-finish-up-complete.md`（列出补齐项 + 复测结果）

---

## 验收标准（Friday 验收）

- [ ] `.devclaw/` 中 v7.2.1 有 6 个文档（5 gate + pipeline-state），v7.3.0 有 8 个文档（7 gate + pipeline-state）
- [ ] `git status` clean（无 untracked dist/node_modules 缓存）
- [ ] `.gitignore` 非空且覆盖 node_modules/dist 等
- [ ] `pipeline-state-v7.3.0.json` 为完整 JSON（含 7 gates + naming）
- [ ] `npm test` 仍全绿（21 files / 185 tests）
- [ ] `npm run build` 通过
- [ ] tag v7.2.1 / v7.3.0 不变

---

## ⚠️ 重要提醒

- ✅ **仅文档补齐 + 清理，勿改任何 src/ 功能代码**（功能已验证通过）
- ✅ 不打新 tag、不做 GitHub Release、不推送远端
- ✅ 动手前先 `git status` / `ls .devclaw/` 核对，勿重复创建已存在文档
- ✅ 结果写入 `inbox/inbox-results/`
