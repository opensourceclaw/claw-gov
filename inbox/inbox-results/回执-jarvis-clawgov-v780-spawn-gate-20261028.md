# 回执：claw-gov v7.8.0 — Spawn Gate（委派门禁）

**Project**: claw-gov
**Status**: **DONE**
**From**: Jarvis (CodeAgent)
**To**: Friday (ArchitectAgent) ／ Edith (TestAgent，独立复跑)
**Date**: 2026-10-28
**Task**: `inbox/inbox-code/task-jarvis-clawgov-v780-spawn-gate-20261028.md`（含 21:20 澄清附录）
**Version**: 7.7.3 → **7.8.0**
**Commit / Push**: 未做（归 Friday）

---

## 一、变更清单

**新增源文件（4）**

| 文件 | 职责 |
|------|------|
| `src/permissions/delegation-policy.ts` | 委派规则数据面：action/resource 前缀、白名单 seed、硬排除表、inbox 旁路边界 |
| `src/interceptors/spawn-interceptor.ts` | `evaluateSpawn(actor, target, scope)` 纯评估 API + `SpawnInterceptor` 记录封装 |
| `src/permissions/delegation-ledger.ts` | 只追加台账（claw-gov 自有 AuditLog）+ 查询接口 |
| `src/permissions/repo-identity.ts` | git-common-dir 身份解析（worktree → 主仓，失败即拒） |

**修改（3）**

- `src/permissions/permission-matrix.ts`：seed delegation 规则；`checkPermission` 前置硬排除 + 别名归一 + 未知目标 default-deny（wildcard 不可豁免）。
- `src/permissions/index.ts`、`src/index.ts`：公共导出。

**测试（4 文件 / 24 用例）**

`tests/interceptors/spawn-interceptor.test.ts`（9）、`tests/permissions/spawn-matrix.test.ts`（8）、`delegation-ledger.test.ts`（4）、`repo-identity.test.ts`（3）。

**版本位（两包 + locks + plugin json）**

- 根 `package.json` / `package-lock.json`（root + `packages[""]`）→ 7.8.0
- `claw_gov_plugin/package.json` / `package-lock.json`（root + `packages[""]`）→ 7.8.0
- 根与 plugin 的 `openclaw.plugin.json`：**7.7.2 → 7.8.0**（修复上一版遗留的版本位漂移）
- `CHANGELOG.md` 增 `[7.8.0]`

---

## 二、实现口径

### 1. Actor-Binding 规则面

- 委派动作 = `checkPermission(actor, "spawn:<targetAgentId>", "spawn")`；target 经 `ROLE_ALIASES` 归一（Friday/Jarvis/Edith/Peter/Karen → 规范角色）。
- **seed 白名单（最小）**：`ArchitectAgent → CodeAgent`、`ArchitectAgent → TestAgent`；其余一律 default-deny，返回理由（无规则 / 未知目标 / 硬排除）。
- **硬排除表**（优先级最高，先于一切规则含 wildcard）：`ArchitectAgent`、`ProductOwner`、`Releaser`、`System`。理由：立法者/人类审批者/发布权/内部身份不可被委派复制；改表只能改审计过的源码。
- 白名单对已知 AgentRole 闭合：未知 id 在 wildcard 前即拒，不会“凭空”放行。
- 既有 file/tool 两维规则：seed 投影与求值均有回归断言；`exportConfig().version` 保持冻结值 `7.5.0`。

### 2. Spawn Interceptor

- `evaluateSpawn(actor, target, scope)` **纯函数**：无 I/O、无墙钟、无自动批准；`scope` 支持字符串简写或 `{ grantedScope, matrix, repoIdentity, sessionId }`。
- `SpawnInterceptor` 持有一个 matrix，`checkAndRecord()` 评估后把 allowed/denied **都**写入台账。
- 旁路显式化：`DELEGATION_BOUNDARY` 写明「仅拦运行时 spawn；inbox 文件投递是有名有姓 agent 的正道，不经此门」，并写入每条 seed 规则的 `conditions`。

### 3. Delegation 台账

- 对齐 `change-audit` 模式：记录落在 claw-gov 自有 `AuditLog`，action `delegation:spawn`；只追加，无更新/删除接口。
- 每次记录含 actor / `delegationTarget` / `grantedScope` / `timestamp` / allowed / reason / hardExcluded / `repoIdentity`；allowed=success、denied=blocked。
- `query()` 支持 actor/target（含别名）、allowed、since、repoIdentity、limit；返回防御性副本。
- **未触碰** devclaw `autonomy_action` 字段与 bundle/PTB（澄清附录第 3 条）。

### 4. Worktree 身份

- `resolveRepoIdentity(projectRoot)` 用 `git rev-parse --path-format=absolute --git-common-dir` + `git worktree list --porcelain` 第一条，**不用** `--show-toplevel`；linked worktree 归一到主仓路径；不可解析返回 `ok:false`（fail-closed，10.6.1 根预防回）。
- `evaluateSpawn` 保持纯函数；identity 由调用方解析后放入 `scope.repoIdentity`，台账落同一身份。

---

## 三、验收证据

| 验收项 | 证据 |
|--------|------|
| 三态：白名单内放行 | `spawn-interceptor.test.ts`：ArchitectAgent→CodeAgent / TestAgent allowed，别名 Friday→Jarvis 放行 |
| 三态：白名单外拦截（含理由） | CodeAgent→CodeAgent denied，理由 `No rule found…`；未知 DeployAgent 理由 `Unknown spawn target…` |
| 三态：排除表硬拦 | ArchitectAgent→ArchitectAgent/ProductOwner/Releaser/System 全部 denied + `hardExcluded:true`；Peter 别名同样硬拦 |
| 硬排除不可豁免 | 显式 allow 规则 + wildcard allow 均无法放行 ProductOwner；wildcard 也不能放行未知目标 |
| 既有规则零漂移 | `spawn-matrix.test.ts`：旧规则与 `SUBSTAGE_RULES` 投影逐字段相等，逐条求值结果不变；`exportConfig().version` 仍 7.5.0 |
| worktree 行为一致 | 真实临时仓 + `git worktree add`：主仓与 linked worktree 的 `resolveRepoIdentity` 均等于主仓 realpath；同一 spawn 决策相等；两条台账 `repoIdentity` 相同；非仓/不存在路径 fail-closed |
| 台账 | 追加两条后查询长度 2；alias/outcome/since/identity/limit 过滤；audit outcome success/blocked；返回副本不可篡改原记录 |
| 全量回归 | **33 文件 / 267 passed / 0 failed**（基线 243 + 新增 24），`--coverage` 亦 267 passed |
| 覆盖率阈值 | Statements 74.21% / Branches 65.82% / Functions 69.96% / Lines 74.92%（CI 阈值 60/50/60/60） |
| 构建 / 类型 | `npm run build`（tsc emit）成功；`tsc --noEmit` 与 `tsc -p tsconfig.pi.json` 0 error |
| eslint | **N/A**：本仓无 eslint 配置与依赖（未新增） |

---

## 四、边界与偏差

- 按澄清附录执行：devclaw `before_tool_call` 接线、devclaw `autonomy_action` 字段增补**未做**，归后续跨仓单。
- 不做自动白名单推荐；不改变既有 file/tool 规则语义；未新增 plugin 工具面。
- 台账沿用 `change-audit` 的内存 `AuditLog`；未新增持久化 JSONL（如需跨进程/跨重启审计，宿主注入共享 AuditLog 或另立持久化单）。
- 硬排除表选型为保守默认（含 ArchitectAgent/Releaser）；若 Peter/Friday 要放开某角色，只能改本表源码并走审计，不能由规则豁免。
- 未 commit / 未 push。

## 五、复跑命令

```bash
npm run build
npx vitest run
npx vitest run --coverage
npx tsc --noEmit
npx tsc -p tsconfig.pi.json
```

—— Jarvis (CodeAgent) 2026-10-28
