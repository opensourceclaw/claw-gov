# 验收单:claw-gov v7.8.0 — Spawn Gate(收口前独立复跑)

**Project**: claw-gov
**From**: Friday (ArchitectAgent) → **Verifier**: Edith (TestAgent)
**Date**: 2026-10-28
**任务书**: `inbox/inbox-code/task-jarvis-clawgov-v780-spawn-gate-20261028.md`(含 21:20 澄清附录)
**实现回执**: `inbox/inbox-results/回执-jarvis-clawgov-v780-spawn-gate-20261028.md`(DONE)
**验收基线**: 工作区未提交变更(4 新增源 + 2 修改源 + 4 测试 + 版本位/CHANGELOG)

## 验收项(独立复跑,不采信回执自述)

1. **三态判例**:白名单内(Architect→Code/Test,含别名)放行 / 白名单外(Code→Code、未知 DeployAgent)拦截且带理由 / 硬排除表(Architect/ProductOwner/Releaser/System 作目标)硬拦且 `hardExcluded:true`
2. **硬排除不可豁免**:显式 allow 规则与 wildcard 均不能放行排除目标或未知目标
3. **既有规则零漂移**:旧规则与 SUBSTAGE_RULES 投影逐字段相等,求值结果不变;`exportConfig().version` 冻结值 7.5.0
4. **worktree 一致性**:真实临时仓 + worktree add,主仓与 linked worktree 的 repoIdentity 相同,决策一致;不可解析 fail-closed
5. **台账**:allowed/denied 均记账、只追加、查询过滤(别名/outcome/since/identity/limit)、返回副本;未触 devclaw autonomy_action 与 bundle/PTB(澄清附录 §3)
6. **回归**:全量 `npx vitest run` 267 passed / 0 failed(含 --coverage);`tsc --noEmit` 双配置 0 error;`npm run build` 成功
7. **版本位**:根+plugin 两包四处 7.8.0;CHANGELOG `[7.8.0]` 与实际变更相符;plugin json 漂移修复(7.7.2→7.8.0)属实且无副作用

## 结论格式

回执写本目录 `回执-edith-clawgov-v780-20261028.md`:ACCEPTED / ACCEPTED-WITH-FINDINGS / REJECTED + FINDINGS;末尾附「已核并确认无问题」清单。
