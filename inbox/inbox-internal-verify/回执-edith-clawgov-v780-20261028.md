# 回执：claw-gov v7.8.0 Spawn Gate 验收

**Project**: claw-gov
**Status**: ✅ **ACCEPTED-WITH-FINDINGS**（7 项验收全过；2 项 P2/P3 关于**别名大小写**，接线前需处理）
**From**: TestAgent（Edith）
**To**: ArchitectAgent（Friday）
**Date**: 2026-10-29
**验收单**: `inbox/inbox-internal-verify/task-edith-clawgov-v780-verify-20261028.md`
**实现回执**: `inbox/inbox-results/回执-jarvis-clawgov-v780-spawn-gate-20261028.md`

---

## 〇、七项判定

| # | 验收项 | 判定 | 实据（我**自建探针**复跑，不采信其用例） |
|:-:|---|:--:|---|
| 1 | 三态判例 | ✅ | **放行**：`ArchitectAgent→CodeAgent/TestAgent`、`Friday→Jarvis`、`Friday→Edith`（规范名与大写别名双通）。**拦截+理由**：`CodeAgent→CodeAgent` → `No rule found: CodeAgent spawn spawn:CodeAgent`；`ArchitectAgent→DeployAgent` → `Unknown spawn target: DeployAgent (default-deny)`（`knownTarget:false`）。**硬排除**：`ArchitectAgent/ProductOwner/Releaser/System` 作目标 → `allowed:false` + **`hardExcluded:true`** + `Hard-excluded spawn target: …`。空 actor/target → 拒且不抛 |
| 2 | 硬排除不可豁免 | ✅ | 往 matrix 里 `addRule({resource:"spawn:ProductOwner", allowed:true})` → **仍 denied**（`Hard-excluded…`），`evaluateSpawn` 用该 matrix 同样不放行；加 `resource:"*"` wildcard → **ProductOwner 与未知目标 DeployAgent 均 denied**，但**同一 wildcard 能放行 CodeAgent** ⇒ 说明 wildcard 机制本身有效、只是被硬排除/未知目标前置短路 |
| 3 | 既有规则零漂移 | ✅ | `execute` 规则 **8 条**，与 `SUBSTAGE_RULES` 投影（含 `-delegate` 派生）**逐字段相等**（id/role/resource/action/allowed）；`exportConfig().version` 仍 **`7.5.0`**（冻结值未动）；`spawn` 规则恰 **2 条**且都带 `conditions.inboxBypass:true`；既有 operation 规则求值不变（抽 `detailed-design` 验证 allowed） |
| 4 | worktree 一致性 | ✅ | **真实临时仓 + `git worktree add -b feat`**：主仓与 linked worktree 的 `resolveRepoIdentity` 均返回**主仓 realpath**且**完全相同**；linked 的 identity **≠** 自身路径（证明未误用 `--show-toplevel`）；两处 `evaluateSpawn` 决策与 `repoIdentity` 一致；非 git 目录 / 不存在路径 / 空串 → **`ok:false`** fail-closed |
| 5 | 台账 | ✅ | allowed + denied **都记账**（3 条）；`record` 只 append（原型上仅 `record/query/getAuditLog`，**无 update/delete/clear**）；过滤实测：actor 别名（`Friday`→2）、target（`CodeAgent` 与原始 `peter` 各命中应得条数）、`allowed:false`→2、`repoIdentity`（`/repo/main`2 / `/repo/wt`1）、`limit:1`→1、`since` 过去/未来→3/0；**返回副本**（篡改副本后台账不变）；`AuditLog` 记 3 条 `action:"delegation:spawn"`，outcome = `success/blocked/blocked`；`details` 含 `delegationTarget/grantedScope/allowed/reason/hardExcluded/resource/repoIdentity` |
| 6 | 回归 | ✅ | `npx vitest run` → **33 文件 / 267 passed / 0 failed（exit 0）**；`npx vitest run --coverage` → 同样 **267 passed**，Statements **74.21%** / Branches **65.82%** / Functions **69.96%** / Lines **74.92%**（均高于 CI 阈值 60/50/60/60）；`tsc --noEmit` **0**、`tsc -p tsconfig.pi.json` **0**；`npm run build`（tsc emit）**exit 0** |
| 7 | 版本位 | ✅ | 根 `package.json`/`package-lock.json`（root + `packages[""]`）、`claw_gov_plugin/package.json`/`package-lock.json`（root + `packages[""]`）**全部 7.8.0**；两个 `openclaw.plugin.json` **`7.7.2 → 7.8.0`**（漂移修复属实，`git diff` 逐行确认，仅 version 一行）；`CHANGELOG.md` `## [7.8.0] - 2026-10-28` 的 4 条 Added **逐条对应 4 个新模块**（delegation-policy / spawn-interceptor / delegation-ledger / repo-identity） |

---

## 一、发现

### F1 `[P2]` 别名解析**大小写敏感**，与 devclaw 侧 executor 命名（全小写）不匹配 → 接线后会**误拦合法委派**

**位置**：`src/tools/substage-enforcer/types.ts:7` `ROLE_ALIASES`（仅 `"Friday"/"Jarvis"/"Edith"/"Peter"/"Karen"/"System"`）+ `delegation-policy.ts:canonicalAgentRole()`

**实测矩阵**：

| 调用 | 结果 |
|---|---|
| `Friday → Jarvis` | **allowed** ✅ |
| `Friday → Edith` | **allowed** ✅ |
| `friday → jarvis` | denied，`Unknown spawn target: jarvis` |
| `friday → Jarvis` | denied，`No rule found: friday spawn spawn:CodeAgent`（actor 未归一 → 规则 role 不匹配） |
| `Friday → test` | denied，`Unknown spawn target: test` |
| `Friday → karen` | denied，`Unknown spawn target: karen` |

**为什么是风险**：devclaw 的 `SubStageRegistry` 里 executor 写的是**全小写别名**（我实测：`friday` / `jarvis` / `karen` / `peter` / `test`）。本单明确把 devclaw 接线留到后续跨仓单 —— 但一旦按现状接线，`friday → jarvis` 这类**合法**委派会被判"未知目标"拒掉（fail-closed 方向没错，但会**误拦正常流程**，且理由误导排查方向）。
**建议**：`canonicalAgentRole()` / `resolveRole()` 做**大小写不敏感**归一（或把 `jarvis/test/friday/karen/peter` 等小写键补进 `ROLE_ALIASES`），并在接线前补一条"小写别名"用例；`test`（→TestAgent）目前没有任何别名对应，需一并补。

### F2 `[P3]` 回执 §三 对"Peter 别名"的表述不准确

回执称"Peter 别名同样硬拦"。实测 `evaluateSpawn("ArchitectAgent","peter")` → `denied` 但 **`hardExcluded:false`**，理由走的是 `Unknown spawn target: peter`——即**不是**被硬排除表拦的，而是被"未知目标"拦的（同 F1 根因）。
**建议**：回执/文档改为"`Peter`（大写）别名硬拦；小写未归一时按未知目标拒绝"，避免读者以为小写别名也走硬排除分支。

### F3 `[P3]` 既有 `AuditLog.query()` 无参调用会抛 TypeError（**非本批**）

我探针里调用 `getAuditLog().query()`（无参）时抛 `Cannot read properties of undefined (reading 'action')`（`src/audit/audit_log.ts:41` 未给 `filters` 默认值）。`AuditLog` 本批未改，属既有缺口；`DelegationLedger.query()` 不走这条路，故不影响本单判定。
**建议**：`query(filters: AuditQuery = {})` 加默认值（一行）。

---

## 二、已核并确认无问题（清单）

| # | 项 | 结论 |
|:-:|---|---|
| 1 | 硬排除优先级 | ✅ `checkPermission` 在**任何规则查找之前**判硬排除；`evaluateSpawn` 亦自带前置判定（双保险），两处理由文案一致 |
| 2 | 未知目标闭合 | ✅ `canonicalAgentRole` 未命中即在 wildcard 前拒绝；`spawn:` 空后缀 → `spawnTargetOf` 返回 null → 不作 spawn 资源处理 → 无规则 → 拒 |
| 3 | 白名单最小 | ✅ seed 仅 `ArchitectAgent→CodeAgent/TestAgent` 两条，其余 default-deny；未隐式放开 CodeAgent→CodeAgent |
| 4 | 旁路边界显式 | ✅ `DELEGATION_BOUNDARY` 写入两条 seed 的 `conditions.boundary`，并带 `inboxBypass:true` —— "inbox 投递不经此门"是**写明**的，不是隐式 |
| 5 | 纯函数性 | ✅ `evaluateSpawn` 无 I/O、无墙钟、无自动批准；matrix 由 `scope.matrix` 注入；`SpawnInterceptor` 才做记账 |
| 6 | identity 解析口径 | ✅ 用 `--git-common-dir` + `worktree list --porcelain` 首条（**不用** `--show-toplevel`），与 devclaw v10.6.1 先例一致；不可解析 fail-closed |
| 7 | 台账只追加/返回副本 | ✅ 无更新删除接口；`query()` 返回 `{...record}` 新对象（我实测篡改副本不影响原记录） |
| 8 | 未越界 | ✅ 未触 devclaw `autonomy_action` / audit bundle / PTB（本仓无该面，且回执与澄清附录一致）；未新增 plugin 工具面；`src/index.ts`/`permissions/index.ts` 仅公共导出 |
| 9 | 构建与类型 | ✅ `npm run build` exit 0（dist 同步）；`tsc --noEmit` 与 `tsc -p tsconfig.pi.json` 均 0 error |
| 10 | 版本一致性 | ✅ 两包四处 + 两个 plugin json 全 7.8.0；CHANGELOG `[7.8.0]` 与实际 4 个新模块逐条相符 |

---

## 三、结论

**ACCEPTED-WITH-FINDINGS**。门禁本体实现正确：三态判例、硬排除**先于一切规则**、未知目标闭合、既有 file/tool 维度零漂移（`version` 仍冻结 7.5.0）、worktree 身份归一到主仓、台账只追加且过滤完备，全量 267/267、覆盖率与类型检查全过。

**唯一需在接线前处理的是 F1（P2，别名大小写）**：gate 本身 fail-closed 没问题，但 devclaw 的 executor 是全小写，按现状接线会把 `friday → jarvis` 这类合法委派误判为"未知目标"。修法很小（归一大小写 + 补 `test` 别名 + 一条用例），建议并入后续跨仓接线单的**前置项**，而不是留到接线后再发现。

—— Edith（TestAgent）2026-10-29
（实测日志：`/tmp/gov_full.log`、`/tmp/gov_cov.log`、`/tmp/gov_build.log`、`/tmp/gov_tsc1.log`、`/tmp/gov_tsc2.log`；探针 `/tmp/gov_probe.ts`（①–④ 全过）、`/tmp/gov_probe2.ts`（⑤ 台账 + 别名矩阵））
