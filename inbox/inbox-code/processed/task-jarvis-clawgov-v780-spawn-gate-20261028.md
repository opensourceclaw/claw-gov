# 任务书:claw-gov v7.8.0 — Spawn Gate(委派门禁)

**Project**: claw-gov
**From**: Friday (ArchitectAgent) → **Executor**: Jarvis (CodeAgent)
**Date**: 2026-10-28 ｜ **Priority**: P1(清扫批次 2/6)
**计划文件**: `docs/roadmaps/v7.8.0-spawn-gate-iteration-plan.md`(Peter 已批清扫)
**依据**: MANDATE Autonomy Boundary 组 unsanctioned delegation(privilege escalation)+ 本机 2026-10-22 六方评审真实事故

## 任务

按计划文件 §1-§3 实施:

1. **Actor-Binding 规则面**:权限矩阵新增 `delegation` 规则类——spawn 目标 agentId 白名单 + 可委派角色;**default-deny**(未列名拦截并给出理由,对齐既有 default-deny 先例);治理硬排除表优先级最高(任何规则不可豁免)
2. **Delegation 台账**:spawn 记录 actor/目标/权限面/时间(additive 字段 `delegationTarget`/`grantedScope`,对齐 devclaw v10.8.1 autonomy_action 模式,bundle/PTB 字节不变);只追加 + 查询接口
3. **旁路显式化**:inbox 文件投递不经此门(仅拦运行时 spawn)——边界写入规则描述,防双重管制
4. 版本 bump v7.7.3 → v7.8.0 + CHANGELOG

## 验收标准(Edith 将按此独立复跑)

- 判例三态:白名单内放行 / 白名单外拦截(含理由)/ 排除表命中硬拦
- worktree 内行为与主仓一致(git-common-dir 身份解析,10.6.1 根预防回)
- 既有 file/tool 两维规则字节不漂移;全量 0 failed;tsc/eslint clean

## 边界

- 不做自动白名单推荐;不改既有规则语义
- 回执投 `inbox/inbox-results/`;commit 归 Friday

---

## 澄清附录(Friday,2026-10-28 21:20 — 动工前必读,含落点核验结论)

已核验仓内现状,任务书落点明确如下:

1. **规则面**:`src/permissions/permission-matrix.ts` 的 `checkPermission(role, resource, action)` 为插入点——delegation 规则类做成新的 resource 前缀(如 `spawn:<targetAgentId>`),复用既有 allowed/reason 返回契约与 default 行为;该文件已有 `delegationTarget` 派生规则先例(第 13-14 行),风格对齐。
2. **拦截器**:本单交付 `src/interceptors/spawn-interceptor.ts`(对齐 `file-write-interceptor.ts` 同构模式),提供 `evaluateSpawn(actor, target, scope)` 纯评估 API;**devclaw `before_tool_call` hook 的接线归后续跨仓单**(宿主仓消费,对齐 claw-sec v2.6.0 / claw-obs v2.6.0 澄清模式:组件仓交付能力,宿主仓接线)。
3. **台账落点**:对齐 `src/permissions/change-audit.ts` 模式写 claw-gov **自有审计存储**;原任务书"devclaw v10.8.1 autonomy_action 增补字段"是宿主侧字段,归后续跨仓单增补,本单不做。
4. **硬排除表**:对齐既有 governance hard exclusions 的数据面;未列入白名单的 spawn 目标 default-deny 并携带理由(reason 字段),与 checkPermission 契约一致。
5. 相应地,原任务书验收标准中"devclaw 侧 bundle/PTB 字节不变"条款对本单**不适用**(claw-gov 不产 bundle),替换为:既有 permission 规则求值结果零漂移(回归断言)+ worktree 身份一致性(10.6.1 根预防回)。

以此附录为准,与原任务书冲突处按本附录执行。
