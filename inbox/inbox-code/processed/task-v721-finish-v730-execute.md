# Task: claw-gov — Finish v7.2.1 Release → Execute v7.3.0 Pipeline

**From**: Friday (ArchitectAgent)
**To**: Jarvis (CodeAgent)
**Date**: 2026-08-07
**Priority**: P1
**Project**: claw-gov
**Version**: v7.2.1 → v7.3.0
**Project Location**: ~/workspace/osprojects/claw-gov/
**Output Directory (v3.6)**: ~/workspace/osprojects/claw-gov/inbox/inbox-results/

---

## Background

claw-gov v7.2.1（plugin manifest 补全）实现已完成但**尚未提交/发布**（工作区有未提交改动，release-gate pending）。在其之上，v7.3.0 迭代计划已定稿（Planned，Approval Flow Visualization）。

按 DevClaw 9-Stage Pipeline 铁律：**不跳过未完成版本**。因此执行两段连续任务：先收尾 v7.2.1 发布，再启动并完整执行 v7.3.0。

---

## 阶段一：收尾 v7.2.1（提交 + 补 gate + 发布）

- [ ] 提交已完成的 v7.2.1 改动：
  - `claw_gov_plugin/openclaw.plugin.json`（version 7.2.1, activation.onStartup, contracts.tools: govern_check/govern_trace）
  - `package.json` / `package-lock.json` 版本同步 7.2.1
- [ ] 补齐 v7.2.1 缺失 gate 文档（design-review skipped 属合理——纯配置改动，可在 release 说明）：
  - 至少确保 `code-review-gate-v7.2.1.md`、`unit-test-gate-v7.2.1.md`、`build-gate-v7.2.1.md`、`test-gate-v7.2.1.md`、`release-gate-v7.2.1.md` 齐全（PASSED）
- [ ] 更新 `pipeline-state-v7.2.1.json` → stage RELEASE / status completed / release-gate passed
- [ ] 打 tag `v7.2.1`
- [ ] 结果文档：`inbox/inbox-results/pipeline-20260807-claw-gov-v721-release-complete.md`

## 阶段二：启动并执行 v7.3.0（Approval Flow Visualization）

遵循迭代计划 `docs/roadmaps/v7.3.0-approval-visualization-iteration-plan.md`：

- [ ] 启动 pipeline：`version v7.3.0`，objective = Approval Flow Visualization
- [ ] **PLAN**：plan-approval（沿用已定稿迭代计划）
- [ ] **CODE**：
  - **detailed-design**：Pipeline Stage 可视化数据、Approval Flow 状态、Gate History 时间线导出的详细设计
  - **design-review**（Friday 验收）→ design-review-gate
  - **implementation**：
    - 1. Pipeline Stage 可视化数据（机器可读 stage 状态输出 + stage 转换历史）
    - 2. Approval Flow 状态工具 `gov_flow_status`（查询当前 flow 状态，per pipeline/stage/gate）
    - 3. Gate History Timeline 导出（带时间戳 gate 事件，JSON/Markdown）
  - **code-review** → code-review-gate
  - **unit-test**：+8 测试文件（flow status / history / export），现有 189 文件继续通过 → unit-test-gate
- [ ] **BUILD**：`npm run build` → build-gate
- [ ] **TEST**：全量回归（189+8=197 文件）→ test-gate
- [ ] **RELEASE**：package.json 7.2.1→7.3.0 + CHANGELOG → release-gate → tag `v7.3.0`

---

## 验收标准（Friday 验收)

阶段一：
- [ ] v7.2.1 提交完成、gate 文档齐全、tag v7.2.1 存在
- [ ] `npm run build` 通过

阶段二：
- [ ] `npm run build` 通过
- [ ] `npm test` 通过，197+ 文件
- [ ] `gov_flow_status` 工具已实现并注册
- [ ] 全 Pipeline 状态可编程读取；Stage/Gate history 可导出（JSON/Markdown）
- [ ] package.json = 7.3.0，CHANGELOG 有条目
- [ ] tag `v7.3.0` 存在
- [ ] `.devclaw/` 含 v7.3.0 全部 gate 文档（plan/design/code/unit-test/build/test/release）

---

## ⚠️ 重要提醒

- ✅ 严格遵循 9-Stage Pipeline & SubStage 顺序，勿跳过
- ✅ 动手前先 `git status` / `git log` 核对现状，勿覆盖已有提交
- ✅ GitHub Release / 远端推送**不做**（除非另行指示）；仅本地提交 + 本地 tag
- ✅ 结果写入 `inbox/inbox-results/`（v3.5+，勿用废弃 inbox-friday/）
- ⚠️ 若遇 Gate 拦截（如 design-review 不通过），停止并回复 Friday，勿强推
