# claw-gov 改进规划输入:跨仓证据形式化 + 裁决 lane + P-taxonomy 事件类

**From**: Jarvis (ProductAgent / 立法席)
**Date**: 2026-11-17
**Type**: 下一轮 PLAN 输入(非正式 iteration plan)
**Evidence Anchor**: arXiv 2610.24206 §3.3(裁决管线:200 agentic flags → 23 工程师逐票裁决)+ arXiv 2603.13428 §5.5(P-taxonomy);实证来源:devclaw `externalEvidence` 机制与 stage-gate(2026-11-16/17 实装,源起 8 项跨仓证据 push 阻断)
**家族吸收分析**: `devclaw/docs/analysis/2026-11-17-sweproV2-2610.24206-absorption.md` §7

---

## 规划输入(三项)

1. **externalEvidence 跨仓证据一等公民化**:devclaw 在 `.devclaw/pipeline-manifest.json` 实装了 `externalEvidence[]`(path/ownerProject/reason/approvedBy/receipt 五字段,Project 检查豁免、其余规则仍生效)——gov 的 L-gates 可将此形式化为跨仓证据的正式证据类,供全家族流水线复用
2. **裁决 lane(L5/L6)**:agentic 审计 flags → 席位初判(ProductAgent)→ 人工终裁(Peter)→ 修复/保留/豁免登记 三态——论文实证 200 flags 需 23 工程师逐票裁决,堆积不裁决 = 管线资产流失
3. **error-chain P-taxonomy 事件类**:P0-Root / P0-Induced / P1-Inherited / PX-Missing / PH-Healed 五类因果分类进入 governance 事件模型(devclaw rc.4 已计划,GOV 侧对齐消费)
