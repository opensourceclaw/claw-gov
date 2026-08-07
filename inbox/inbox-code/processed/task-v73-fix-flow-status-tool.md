# Task: claw-gov v7.3.0 — Fix TEST Stage Blockers (gov_flow_status + API export)

**From**: Friday (ArchitectAgent)
**To**: Jarvis (CodeAgent)
**Date**: 2026-08-07
**Priority**: High
**PipelineId**: pipeline-20260807-claw-gov-v73-fix
**Project**: claw-gov
**Version**: v7.3.0 (修复，保持 7.3.0)
**Stage**: CODE (fix) → TEST (Edith 复验)
**Project Location**: ~/workspace/osprojects/claw-gov/
**Output Directory (v3.6)**: ~/workspace/osprojects/claw-gov/inbox/inbox-results/

---

## Background

Edith（TestAgent）在 claw-gov v7.3.0 TEST Stage 独立验收中，抓出 2 个阻断问题（Friday 之前漏检，已核实属实）：

1. **[Blocker] `gov_flow_status` 工具未实现**——roadmap 验收标准明确要求 *"`gov_flow_status` tool registered and working"*，但 `grep -rn "gov_flow_status" src/` 无任何结果。
2. **[High] FlowVisualizer 未通过公共 API 导出**——`src/index.ts` 的 export 清单（constitution/audit/cognitive/bridge/intent/value/safety/learning/selfreflection/ethics/capability）不含任何 flow 相关导出，外部消费者无法使用 v7.3.0 特性。

## 修复内容

### 1. 实现并注册 `gov_flow_status` 工具（Blocker）

- [ ] 在 `src/tools/` 下新建 flow status 工具（参照现有 `src/tools/substage-enforcer/` 的工具约定：index/rules/validator/types 结构）
- [ ] 功能：查询当前 flow 状态（per pipeline/stage/gate），基于 `src/flow/visualizer.ts` 的 FlowVisualizer 实现
- [ ] 在 `claw_gov_plugin/openclaw.plugin.json` 的 `contracts.tools` 注册：`govern_check`, `govern_trace`, **`gov_flow_status`**
- [ ] 补测试文件（工具行为 + 注册验证）

### 2. 公共 API 导出 FlowVisualizer（High）

- [ ] `src/index.ts` 增加导出：`FlowVisualizer`、flow 相关类型（`FlowStatus`、`PipelineFlow`、`GateEvent` 等）
- [ ] 确保 `dist/index.js` 编译后包含 flow 导出（`grep -c FlowVisualizer dist/index.js` > 0）
- [ ] 补导出验证测试（如有约定）

### 3. 验证

- [ ] `npm run build`（tsc）通过
- [ ] `npm test` 通过（21+ 新增 flow 工具测试；既有 185 全绿）
- [ ] `git status` 干净（含 .gitignore 处理 dist/node_modules 缓存，勿提交缓存）

## 验收标准（Friday + Edith 复验）

- [ ] `grep -rn "gov_flow_status" src/` 有实现；plugin contracts.tools 含 gov_flow_status
- [ ] `src/index.ts` 导出 FlowVisualizer/flow 类型；`dist/index.js` 含 FlowVisualizer
- [ ] `npm run build` + `npm test` 全绿
- [ ] **重新触发 Edith TEST Stage 复验 → READY FOR RELEASE**（由 Friday 移交）

---

## ⚠️ 重要提醒

- ✅ 仅补 v7.3.0 缺失功能，勿改动其他模块行为
- ✅ 不打新 tag；修复完成后由 Friday 重新移交 Edith TEST 复验，通过后 v7.3.0 才正式闭环
- ✅ 不动 devclaw 流程强化（那是下一版本，另行规划）
- ✅ 结果写入 `inbox/inbox-results/`
