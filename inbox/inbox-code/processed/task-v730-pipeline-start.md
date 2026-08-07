# Task: claw-gov v7.3.0 Pipeline 启动 — Approval Flow Visualization

**From**: Friday (ArchitectAgent)
**To**: Jarvis (CodeAgent)
**Date**: 2026-08-05
**Priority**: Medium (P2 — 队列 #8)
**PipelineId**: pipeline-20260805-govv730
**Stage**: PLAN
**Project**: claw-gov
**Version**: v7.3.0
**Project Location**: ~/workspace/osprojects/claw-gov/

---

## 背景

全局组件迭代队列第 8 位。claw-gov 审批流程存在但缺乏可视化/可观测性。迭代计划见 `docs/roadmaps/v7.3.0-approval-visualization-iteration-plan.md`。

## 任务

启动 claw-gov v7.3.0 完整 Pipeline（9-Stage），目标：

1. **流程可视化**: stage 状态 + 转换历史（machine-readable）
2. **gov_flow_status 工具**: 查询当前流程状态
3. **Gate 历史时间线**: 导出 JSON/Markdown

## 步骤

1. `devclaw pipeline start --version=v7.3.0 --project=claw-gov`（组件型）
2. 按迭代计划执行 PLAN → CODE → BUILD → TEST → RELEASE
3. 遵循角色分离（CodeAgent 提交代码，ArchitectAgent 验收 Gate）

## 验收标准

- [ ] 完整 pipeline 状态可编程查看
- [ ] `gov_flow_status` 工具可用
- [ ] Gate 历史可导出
- [ ] pipeline 完整走完 9-Stage

---

## 输出文档

完成后在 `inbox/inbox-results/` 创建回复文档 `pipeline-20260805-govv730-complete.md`。

## ⚠️ 提醒

- ❌ 不要创建 GitHub Release（RELEASE 由 Friday 执行）
- ✅ 遵循项目 inbox 协议 v3.6
