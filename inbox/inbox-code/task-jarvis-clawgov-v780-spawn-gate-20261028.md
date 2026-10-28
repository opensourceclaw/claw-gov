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
