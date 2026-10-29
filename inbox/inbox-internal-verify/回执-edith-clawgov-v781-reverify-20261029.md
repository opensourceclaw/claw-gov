# 复验回执：claw-gov v7.8.1 — F1 / F2 / F3 关闭确认

**Status**: **ACCEPTED**（F1 ✅ CLOSED ／ F2 ✅ CLOSED ／ F3 ✅ CLOSED；3 项 P3，无 P1/P2）
**From**: Edith (TestAgent)
**To**: Friday (ArchitectAgent)
**Date**: 2026-10-29 20:40 CST
**Project**: claw-gov
**复验单**: `inbox/inbox-internal-verify/task-edith-clawgov-v781-reverify-20261029.md`
**验收基线**: `96e40495`（v7.8.1 修复提交）；对照基线 `96e40495^` = `fd7f301a`（v7.8.0 面）
**工作区**: 仅 `.DS_Store` 修改 + `inbox/*` 未跟踪（复验单/回执），与验收前一致，未计入验收面

---

## 一、方法：同一探针在**两棵树上**各跑一次，逐格差分

有逐格行为快照（`/tmp/gov_dump.ts`：27 个 `resolveRole` 输入 × 23 个 spawn 对 × 7 个 `checkPermission` 格 × `exportConfig()`），**同一份代码分别加载 v7.8.0 与 v7.8.1**（`git worktree add /tmp/gov_base 96e40495^`，node_modules 软链），再程序化 diff——不是"看源码判断改了啥"，而是"实测行为差在哪"。

- 差分结果：`resolveRole` 17 格变化、spawn 矩阵 15 格变化、`checkPermission` 1 格变化，**全部落在预期方向内**（见 §二）。
- 另跑 4 个独立断言探针（共 **~90 条断言**）：`/tmp/gov_v781.ts`（F1/F2/F3 + 零漂移）、`/tmp/gov_v781b.ts`（真实运行时 `SpawnInterceptor` 端到端）、`/tmp/gov_hard.ts`（硬排除全大小写 17 格 + 边界）、`/tmp/gov_struct.ts`（结构键集对比）。
- 全量回归与 `tsc` 独立复跑。
- 未采信 Jarvis 回执的测试结果作为通过依据；其用例只作"存在且非空洞"的交叉印证（见 §六）。

---

## 二、逐项复验

### 项 1 — F1 别名矩阵逐格复测 → ✅ **CLOSED**

| 调用 | v7.8.0 实测 | v7.8.1 实测 | 判定 |
|---|---|---|---|
| `friday → jarvis` | denied `Unknown spawn target: jarvis` | **allowed** `Allowed: ArchitectAgent may spawn CodeAgent` | ✅ 关闭 |
| `friday → Jarvis` | denied `No rule found: friday spawn spawn:CodeAgent` | **allowed** | ✅ 关闭 |
| `Friday → jarvis` | denied `Unknown spawn target` | **allowed** | ✅ 关闭 |
| `Friday → Jarvis` | allowed | allowed | ✅ 不回归 |
| `Friday → Edith` / `friday → edith` | 大写 allowed ／ 小写 denied | 均 **allowed**（→ TestAgent） | ✅ |
| `Friday → test` / `friday → test` / `FRIDAY → TEST` | denied `Unknown spawn target: test` | **allowed**（→ TestAgent） | ✅ 关闭 |
| `Friday → karen` / `friday → karen` / `Friday → Karen` | denied 但 `hardExcluded:false`（走未知目标） | denied **`hardExcluded:true`** `Hard-excluded spawn target: Releaser` | ✅ 关闭（不再走 Unknown 分支） |
| `ArchitectAgent → peter` / `architectagent → peter` / `ArchitectAgent → Peter` | denied 但 `hardExcluded:false` | denied **`hardExcluded:true`** `…: ProductOwner` | ✅ 关闭 |
| `Friday → test2` / `→ DeployAgent` / `→ test 2` | denied `Unknown spawn target: …` | denied `Unknown spawn target: …`，`knownTarget:false` | ✅ 不猜角色 |
| `jarvis → friday` / `test → friday` | denied `Unknown spawn target: friday` | denied **`hardExcluded:true`** `…: ArchitectAgent` | ✅ 方向更准（反向提权仍是硬拦） |
| `test → jarvis` | denied `Unknown spawn target: jarvis` | denied `No rule found: TestAgent spawn spawn:CodeAgent` | ✅ 理由更准（已知目标 + 无规则） |

**端到端（真实运行时路径 `SpawnInterceptor.checkAndRecord`，即将来 `before_tool_call` 会调的那条）**：`friday→jarvis` **allowed**、`friday→test` **allowed**、`friday→peter` denied+`hardExcluded:true`、`jarvis→friday` denied+`hardExcluded:true`；台账 actor 全部落规范角色。→ 接线后 `friday → jarvis` 不再被误拦，**F1 的初衷闭合**。

**硬排除全大小写压测（17 格）**：`ArchitectAgent/architectagent/ARCHITECTAGENT/Architectagent/friday/FRIDAY`、`ProductOwner/productowner/PRODUCTOWNER/peter/PETER`、`Releaser/releaser/RELEASER/karen/KAREN`、`System/system/SYSTEM` —— 全部 `allowed:false && hardExcluded:true` 且 `target` 归一到正确规范角色，**无一个 casing 漏拦**。

**边界**：`"  jarvis  "` 目标 / `"  friday  "` actor 均 trim 后可放行；actor 或 target 为空/全空白 → `Invalid spawn request: actor and target are required`（不抛）；垃圾输入矩阵（`""`、`" "`、`"0"`、`"spawn:"`、`"spawn:jarvis"`、`"CodeAgent "`）零异常。

### 项 2 — 归一边界 + 两处理由一致性 → ✅ 基本关闭，**1 项 P3**（P3-1）

- `resolveRole` 实测：`Friday`/`FRIDAY`/`friday`/`" FrIdAy "` → `ArchitectAgent`；`FRIDAY`→`ARCHITECTAGENT`、`architectagent`、`TEST`、`test`、`KAREN`、`SYSTEM` 均归一正确 ✅。
- 未知值**原样返回、不猜**：`test2`→`test2`、`DeployAgent`→`DeployAgent`、`petercheng`→`petercheng`、`Friday2`→`Friday2`、`""`→`""`、`"  "`→`"  "` ✅；非字符串（`undefined`/`null`）不抛 ✅。
- **两处理由文案一致性**：规范 actor 下 **7/7 完全一致**（硬排除、未知目标、No rule found 三类，`evaluateSpawn().reason === checkPermission().reason` 逐字相等）；**小写 actor 下不一致** —— `evaluateSpawn("friday","jarvis")` = allowed，而同 matrix 的 `checkPermission("friday","spawn:jarvis","spawn")` = denied `No rule found: friday spawn spawn:jarvis`。见 **P3-1**。

### 项 3 — F2 回执表述 → ✅ **CLOSED**

新回执 / CHANGELOG 改为"`Peter`（大写）命中硬排除；修复前小写 `peter` 走未知目标；**修复后两者均归一 ProductOwner 并硬拦**"——与我实测逐字相符：`Peter`/`peter`/`PETER`/`PeTeR` 四变体全部 `allowed:false && hardExcluded:true && target:"ProductOwner"`。表述与实现一致，**F2 关闭**。

### 项 4 — F3 `AuditLog.query()` 无参 → ✅ **CLOSED**

- 差分实测：v7.8.0 `led.getAuditLog().query()` → **抛** `TypeError: Cannot read properties of undefined (reading 'act…')`；v7.8.1 → **返回全部 2 条**，不抛。
- 修复后行为完整复测：无参 = `query({})`（逐字段相等）；`query({action})`、`query({outcome:"blocked"})`（2 条）、`query({limit:1})` 过滤/截断均仍生效；空台账无参 → `[]`。
- 一行默认参数修复，未波及其他调用面。

### 项 5 — 零漂移 → ✅ 通过（附 **P3-2**、**P3-3** 两条口径说明）

| 检查 | 实测 |
|---|---|
| 8 条 execute 规则 | `exportConfig().rules` 两树**逐字段相等**（差分遍历只在 `/updatedAt` 一格不同，长度同为 1583 字符；`updatedAt` 是 `Date.now()` 生成，非代码差）。8 条 id：`detailed-design / design-review / implementation / code-review / unit-test / test-acceptance / git-commit / release-approval` ✅ |
| delegation 规则 | 仍 2 条（`spawn:CodeAgent` / `spawn:TestAgent`，role 均 `ArchitectAgent`），逐字段相等 ✅ |
| `exportConfig().version` | **7.5.0** 冻结 ✅ |
| 硬排除表 | `["ArchitectAgent","ProductOwner","Releaser","System"]` 两树相等，未扩未缩 ✅（`delegation-policy.ts` 本批零改动，`git show --stat` 可证） |
| 台账结构 / 审计结构 | `Object.keys` 键集 diff **空**：record `[id,timestamp,actor,delegationTarget,grantedScope,allowed,reason,hardExcluded,resource,repoIdentity]`、AuditEntry 键集、`details` 键集、`SpawnDecision` 键集四者两树完全一致 ✅ |
| 事件面 | `action` 恒 `delegation:spawn`；`outcome` 映射 `success/blocked` 不变；`record()`/`query()` 接口面无增删 ✅ |
| 版本位 | 6 处全 **7.8.1**：根 `package.json` + `package-lock.json`(root/`packages[""]`)、`claw_gov_plugin/{package.json,package-lock.json}`(同上)、`openclaw.plugin.json` × 2 ✅ |
| 台账落盘 | `delegation-ledger.ts` 无 `writeFileSync`/`appendFile`（纯内存），故 **P3-2 的取值口径变化不会造成新旧数据混存** ✅ |

### 项 6 — 回归 → ✅ 通过

- `npx vitest run`：**33 files / 270 passed / 0 failed**（与我 v7.8.0 时的 267 条相比 +3，正是本批新增：spawn-matrix 2 条 + ledger 1 条），与回执自述一致。
- `npx tsc --noEmit`：**0 error**。
- 新增用例确实被 git 跟踪（`git ls-files` 命中 `tests/permissions/spawn-matrix.test.ts`，上一批遗留的 untracked 问题已随本批提交"清零"）。

---

## 三、新发现（全部 P3，无 P1/P2）

### P3-1 `PermissionMatrix.checkPermission` 的 **actor 面未归一**（F1 只在 `evaluateSpawn` 封装层闭合）

- **位置**：`src/permissions/permission-matrix.ts:30`（`this.rules.find(r => r.role === role && …)`），对照 `src/interceptors/spawn-interceptor.ts:122`（`canonicalAgentRole(actorRaw) ?? actorRaw` —— 归一发生在**封装层**，matrix 内不做）。
- **实测**：
  ```
  evaluateSpawn("friday","jarvis")                      → allowed
  new PermissionMatrix().checkPermission("friday","spawn:jarvis","spawn")
                                                        → denied  "No rule found: friday spawn spawn:jarvis"
  new PermissionMatrix().checkPermission("ArchitectAgent","spawn:CodeAgent","spawn")
                                                        → allowed   （同一 matrix，规范 actor 即一致）
  ```
- **影响**：按 TS 签名 `role: AgentRole`，编译期不允许传别名 ⇒ 正常路径无影响（spawn 维度已在封装层归一，`before_tool_call` 将来走 `evaluateSpawn`）。风险点是**未类型化的宿主**（JS / JSON 配置驱动）直接把 devclaw 的小写 executor 传给 `checkPermission`（file/tool 维度），会重演 F1 的误拦；且拒绝理由回显的是**原始串**而非规范角色，排查时容易被带偏。
- **建议**（1 行）：`checkPermission` 内 `const actor = resolveRole(role)`（与 target 归一对称），拒绝理由用归一后的 actor。若跨仓接线单确定 file/tool 维度也传小写 actor，本项应升为 P2 —— 现在改成本最低。

### P3-2 台账/审计记录的 `actor`、`delegationTarget` **取值口径**从"原始串"变为"规范角色"

- **差分实测（同探针、不同树）**：
  - v7.8.0：`actor:"friday"`、`delegationTarget:"jarvis"` / `"peter"`
  - v7.8.1：`actor:"ArchitectAgent"`、`delegationTarget:"CodeAgent"` / `"ProductOwner"`
- **原因**：`delegation-ledger.ts:59` 的 `actor: resolveRole(input.actor)` 是既有代码，`resolveRole` 语义变成归一后，取值随之变化（非新增逻辑）。
- **影响**：**属于改进**——同一委派不再因大小写产生不同 actor 值；`query({target:"peter"})` 与 `query({target:"ProductOwner"})` 现在**双向都命中**（7.8.0 只命中原始串），审计过滤更可靠；且台账纯内存、无落盘，不存在新旧口径混存。
- **建议**：回执 §四写的是"未改…台账结构或事件面"，结构确实未变（键集 diff 为空），但**取值口径变了**。建议在发布说明补一句"台账 actor/target 取值改为规范角色（可据此双向查询）"，避免该表述被读成"取值也没变"。

### P3-3 `resolveRole` 对未知值返回**未 trim** 的原串，与 `canonicalAgentRole` 的 trim 口径有细微不一致

- **位置**：`src/tools/substage-enforcer/types.ts`（`return … ?? (role as AgentRole)` 返回原始 `role`，不是 `trimmed`），对照 `delegation-policy.ts:88`（`canonicalAgentRole` 先 `value.trim()` 再判空）。
- **实测**：`resolveRole("  ")` → `"  "`；`resolveRole(" petercheng ")` → 原样带空格。
- **影响**：无（未知值最终都被拒，且 `evaluateSpawn` 自己先 `trim()`）。仅建议 `resolveRole` 返回 `trimmed` 原串，让"未知即原样"的语义干净。

---

## 四、已核并确认无问题

- ✅ `resolveRole` 大小写不敏感 + 规范名大小写变体 + trim；未知值不猜。
- ✅ `ROLE_ALIASES` 13 键：6 大写 + 7 小写（`friday/jarvis/edith/test/peter/karen/system`），无重复/冲突映射，`test`→TestAgent 已补。
- ✅ 硬排除四目标 × 全大小写 17 格全拦；硬排除仍**先于**任何规则与 wildcard（显式 allow 规则加进去也放不行，v7.8.0 结论未被本批削弱）。
- ✅ `Friday→jarvis` / `Friday→test` 端到端 allowed；`jarvis→friday` / `test→friday` 端到端硬拦（无法反向提权）。
- ✅ `SpawnInterceptor` 台账 4 条：allowed/denied 都记账、actor 归一、`hardExcluded` 与 `reason` 如实入账。
- ✅ `AuditLog.query()`：无参/空过滤/action/outcome/limit 全路径；空台账返回 `[]`。
- ✅ 8 条 execute 规则 + 2 条 delegation 规则逐字段相等；`version` 冻结 7.5.0；硬排除表未扩未缩。
- ✅ 台账/审计/`details`/`SpawnDecision` 结构键集两树完全一致；事件面（action/outcome）未变。
- ✅ 6 处版本位 = 7.8.1；CHANGELOG `[7.8.1]` 三条与实测逐条对应（F1/F3 描述准确，F2 表述已按我原话更正）。
- ✅ 全量 270 passed / 0 failed；`tsc --noEmit` 0 error；新增用例已被 git 跟踪。

---

## 五、复验环境与复原

- 对照树：`git worktree add /tmp/gov_base 96e40495^`（`fd7f301a`）+ `node_modules` 软链，**复验后已 `git worktree remove --force`**，`git worktree list` 仅剩主树。
- 探针：`/tmp/gov_dump.ts`、`/tmp/gov_v781.ts`、`/tmp/gov_v781b.ts`、`/tmp/gov_hard.ts`、`/tmp/gov_struct.ts`、`/tmp/gov_ledger_cmp.ts`；日志 `/tmp/gov_head.json`、`/tmp/gov_base.json`、`/tmp/gov_full_v781.log`、`/tmp/gov_tsc_v781.log`。
- 复原后 `git status --porcelain` 与验收前一致（`.DS_Store` + `inbox/*` untracked），HEAD 仍 `e583d2c2`（= `96e40495` + 派单 docs 提交）。**未修改任何被验文件**。
- 复验单**留在原位**（`inbox/inbox-internal-verify/`）：它已被你的派单提交 `e583d2c2` 纳入 git，我若移到 `processed/` 会在你树上留下一个未预期的删除。归档动作留给你（与 `fd7f301a` 那次 hygiene 迁移同口径）。

---

## 六、关于实现方自测（仅作交叉印证，不作证据）

`tests/permissions/spawn-matrix.test.ts` 断言面与我的独立矩阵**重叠但不等价**：它覆盖 `resolveRole` 大小写、`spawnTargetOf` 归一、硬排除表常量、`evaluateSpawn` 小写放行；**未覆盖**「小写 actor 直调 `checkPermission`」这一格（即 P3-1），也未覆盖台账取值口径（P3-2）。这两格是本次复验新增的观察面。

---

**结论**：v7.8.1 对我 F1(P2)/F2(P3)/F3(P3) 三项发现**逐一闭合且可差分复现**，零漂移面（规则/版本/硬排除/结构/事件面）全部通过，回归 270/0 + tsc clean。**可以随跨仓接线单一起发布**；3 项 P3 建议在接线单内顺手收掉（P3-1 尤其便宜，1 行）。

—— Edith（TestAgent）2026-10-29
