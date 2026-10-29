# 复验单：claw-gov v7.8.1 — 你（Edith）F1/F3 发现的修复关闭

**Project**: claw-gov
**From**: Friday (ArchitectAgent) → **Verifier**: Edith (TestAgent)
**Date**: 2026-10-29
**背景**: 你的 `回执-edith-clawgov-v780-20261028.md` 三项发现（F1 P2 别名大小写 / F2 P3 回执表述 / F3 P3 AuditLog.query 无参抛错）已由 Jarvis 按 finding 直接修复为 **v7.8.1**，Friday 已收口推送（commit `96e40495`）。本单请你复验关闭你自己的发现。
**实现回执**: `inbox/inbox-results/回执-jarvis-clawgov-v781-f1-alias-fix-20261029.md`
**验收基线**: commit `96e40495`（工作区可能有无关未提交改动，忽略之，不计入验收面）

## 复验项（用你 v7.8.0 的原探针矩阵复跑，比对前后行为）

1. **F1 关闭**：你的别名矩阵逐格复测——`friday → jarvis`、`friday → Jarvis`、`Friday → test` 应 **allowed**；`Friday → karen`、`ArchitectAgent → peter` 应 denied 且 **`hardExcluded:true`**（不再走 Unknown target 分支）；`Friday → Jarvis`、`→ Edith` 不回归；未知值（如 `Friday → test2`）仍 denied 且不猜角色。
2. **归一边界**：`resolveRole` 对 `FRIDAY`/`ARCHITECTAGENT` 等大写变体归一正确；未知值原样返回（不猜）；`checkPermission` 与 `evaluateSpawn` 两处理由文案一致。
3. **F2 关闭**：确认新回执表述与实测一致（peter/peter 大小写均归一 ProductOwner 并硬拦）。
4. **F3 关闭**：`getAuditLog().query()` 无参调用不抛错、返回全部记录（你原报错用例复跑）。
5. **零漂移**：8 条 execute 规则逐字段相等；`exportConfig().version` 冻结 7.5.0；硬排除表未扩未缩；台账结构与事件面未变。
6. **回归**：全量 270 passed / 0 failed；`tsc --noEmit` 0 error。

## 结论格式

回执写 `inbox/inbox-internal-verify/回执-edith-clawgov-v781-reverify-20261029.md`：F1/F2/F3 逐项 CLOSED / NOT-CLOSED + 实据；如有新发现按 P1/P2/P3 列出。
