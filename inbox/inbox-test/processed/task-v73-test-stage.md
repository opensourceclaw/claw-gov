# Test Task: claw-gov v7.3.0 — TEST Stage (Edith / TestAgent)

**From**: Friday (ArchitectAgent)
**To**: Edith (TestAgent)
**Date**: 2026-08-07
**Priority**: High
**PipelineId**: pipeline-20260807-claw-gov-v73
**Project**: claw-gov
**Version**: v7.3.0
**Stage**: TEST
**Project Location**: ~/workspace/osprojects/claw-gov/
**Output Directory (v3.6)**: ~/workspace/osprojects/claw-gov/inbox/inbox-results/
**Supervisor Report**: ~/workspace/osprojects/claw-gov/inbox/inbox-supervisor/（可选，给 ProductOwner）

---

## Background

claw-gov v7.3.0（Approval Flow Visualization：FlowVisualizer / gov_flow_status / gate history export）已通过 CODE Stage（Jarvis unit-test 185/185 + code-review-gate + build）。但 **TEST Stage 此前遗漏未执行**，现补做独立集成/验收测试（本版本 CLAW-GOV 流程闭环要求）。

---

## 测试范围（Edith 独立执行，勿依赖 Jarvis 的 unit-test 结果）

### 1. Build 验证
- [ ] `npm run build`（tsc）通过

### 2. 全量测试套件
- [ ] `npm test`（vitest run）— 预期 21 files / 185 tests
- [ ] 记录 Test Files / Tests / Duration / 通过率

### 3. 特性验证（v7.3.0 新增）
- **FlowVisualizer**（`src/flow/visualizer.ts`）：
  - [ ] Pipeline Stage 可视化数据输出（机器可读 stage 状态 + stage 转换历史）
  - [ ] Gate History Timeline 导出（JSON / Markdown；带时间戳 gate 事件）
  - [ ] 输出格式正确、字段完整
- **gov_flow_status 工具**：
  - [ ] 查询当前 flow 状态（per pipeline/stage/gate）
  - [ ] 注册/暴露方式符合 claw-gov 工具约定
- **边界**：空 pipeline、无 gate 历史、异常输入

### 4. 集成验证
- [ ] FlowVisualizer 与现有 Stage Enforcer / Gate 系统可协同（不破坏 9/9 风险覆盖）
- [ ] 与 v7.2.x 既有模块（intent_alignment / safety_boundary / ethics 等）无回归冲突

### 5. 回归 / 向后兼容
- [ ] v7.2.x API 全部保留
- [ ] 无破坏性变更；全量 185 tests 通过

---

## 验收标准

- [ ] build ✅ + 全测试通过（185/185）
- [ ] 特性与边界验证通过
- [ ] 集成与回归通过
- [ ] 结论：**Ready for Release**（或列出阻断问题）

---

## 输出

- [ ] `inbox/inbox-results/pipeline-20260807-claw-gov-v73-test-stage-complete.md`（验收报告，格式参照 claw-gov v7.0.0 TEST 模板）
- [ ] 可选：`inbox/inbox-supervisor/` 监督报告（Edith → Peter）

---

## ⚠️ 提醒

- 独立执行，勿复用 Jarvis 的 unit-test 结论作唯一依据
- 发现问题如实标注严重级与复现步骤
- 完成后回 `inbox/inbox-results/`
