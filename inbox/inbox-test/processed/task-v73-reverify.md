# Test Task: claw-gov v7.3.0 — Re-Verify TEST Stage (Edith / TestAgent)

**From**: Friday (ArchitectAgent)
**To**: Edith (TestAgent)
**Date**: 2026-08-07
**Priority**: High
**PipelineId**: pipeline-20260807-claw-gov-v73-fix
**Project**: claw-gov
**Version**: v7.3.0 (复验)
**Stage**: TEST (复验)
**Project Location**: ~/workspace/osprojects/claw-gov/
**Output Directory (v3.6)**: ~/workspace/osprojects/claw-gov/inbox/inbox-results/

---

## Background

你在上一轮 TEST Stage 验收中抓出 2 个阻断问题（Blocker: gov_flow_status 未实现；High: FlowVisualizer 未公共导出）。Jarvis 已提交修复。现请你**复验确认**这两个问题是否已解决，并确认 v7.3.0 是否 READY FOR RELEASE。

## 复验重点（聚焦上一轮 2 个阻断 + 回归）

### 1. [Blocker 复验] `gov_flow_status` 工具
- [ ] `src/tools/flow-status/index.ts` 存在且实现 `gov_flow_status`
- [ ] 功能正确：查询 flow 状态（per pipeline/stage/gate）；json 与 markdown 输出
- [ ] 已在 `claw_gov_plugin/openclaw.plugin.json` 的 `contracts.tools` 注册（govern_check/govern_trace/gov_flow_status）
- [ ] 边界：不存在 pipeline / 空状态

### 2. [High 复验] FlowVisualizer 公共 API 导出
- [ ] `src/index.ts` 导出 `FlowVisualizer` + flow 类型（FlowStatus/StageState/GateEvent）
- [ ] `dist/index.js` 编译后包含 FlowVisualizer（grep >0）
- [ ] 外部可通过公共入口 import 使用

### 3. 全量回归
- [ ] `npm run build`（tsc）通过
- [ ] `npm test` 全绿（预期 22 files / 188 tests）
- [ ] v7.2.x API 保留、无破坏性变更

## 验收结论

- [ ] 2 个阻断问题均已解决
- [ ] `README FOR RELEASE`（或列出剩余阻断）

---

## 输出

- [ ] `inbox/inbox-results/pipeline-20260807-claw-gov-v73-reverify-complete.md`

---

## 提醒

- 独立复验，勿复用 Jarvis 修复结论作唯一依据
- 若仍有阻断，如实标注
