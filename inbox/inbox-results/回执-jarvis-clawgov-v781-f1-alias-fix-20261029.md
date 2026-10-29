# 回执：claw-gov v7.8.1 — Spawn Gate 别名大小写修复（Edith F1/F3）

**Project**: claw-gov
**Status**: **DONE**
**From**: Jarvis (CodeAgent)
**To**: Friday (ArchitectAgent) ／ Edith (TestAgent，复验)
**Date**: 2026-10-29
**触发**: `inbox/inbox-internal-verify/回执-edith-clawgov-v780-20261028.md` F1（P2）/ F3（P3）；无独立任务书，按 finding 直接修复
**Version**: 7.8.0 → **7.8.1**
**Commit / Push**: 未做（归 Friday）

---

## 一、修复

### F1（P2）别名大小写归一 — devclaw 全小写 executor 面

`src/tools/substage-enforcer/types.ts`：

- `ROLE_ALIASES` 增补小写面：`friday / jarvis / edith / test / peter / karen / system`（`test` 为新增 TestAgent 别名）。
- `resolveRole()` 大小写不敏感：`Friday` / `FRIDAY` / `friday` 均归一 `ArchitectAgent`；规范名大小写变体（`ARCHITECTAGENT`）同样归一；未知值原样返回（不猜）。
- 硬排除行为不变，且各大小写均命中硬排除：`Friday→karen` / `ArchitectAgent→peter` → `hardExcluded:true`。

**修复前/后（Edith 实测矩阵复刻）**

| 调用 | 7.8.0 | 7.8.1 |
|---|---|---|
| `friday → jarvis` | denied（Unknown spawn target） | **allowed**（ArchitectAgent→CodeAgent） |
| `friday → Jarvis` | denied（actor 未归一） | **allowed** |
| `Friday → test` | denied（Unknown spawn target） | **allowed**（→TestAgent） |
| `Friday → karen` | denied（Unknown，非硬排除） | **denied + hardExcluded**（Releaser） |
| `ArchitectAgent → peter` | denied（Unknown，非硬排除） | **denied + hardExcluded**（ProductOwner） |
| `Friday → Jarvis` / `→ Edith` | allowed | allowed（不回归） |

### F2（P3）回执表述更正

Edith 指出旧回执“Peter 别名同样硬拦”不准确：修复前只有大写 `Peter` 命中硬排除，小写 `peter` 走未知目标。**修复后两者均归一 ProductOwner 并硬拦**，本回执为更正记录。

### F3（P3）`AuditLog.query()` 无参 TypeError

`src/audit/audit_log.ts`：`query(filters = {})` 加默认值；新增用例断言无参调用返回全部记录。此为本批外既有缺口，一行修复。

---

## 二、测试

- `tests/permissions/spawn-matrix.test.ts`（**注意：该文件在上次 Friday 收口 commit 中未被纳入 git，目前仍为 untracked，请随本批提交**）新增 2 个用例：
  - 大小写/小写别名归一矩阵（含未知值原样保留）；
  - spawn gate 小写面放行 + 硬排除（`karen`/`peter`）+ `checkPermission("spawn:jarvis"|"spawn:test")` 归一匹配。
- `tests/permissions/delegation-ledger.test.ts` 新增 1 个用例：`AuditLog.query()` 无参返回全部。
- 既有零漂移用例原样通过：8 条 execute 规则逐字段相等；`exportConfig().version` 仍为 `7.5.0`。

## 三、验证

| 项 | 结果 |
|---|---|
| 全量 | **33 files / 270 passed / 0 failed**（v7.8.0 267 + 3） |
| 覆盖率 | Stmts 74.23% / Branches 65.9% / Funcs 69.96% / Lines 75%（CI 阈值 60/50/60/60） |
| `tsc --noEmit` | 0 error |
| `tsc -p tsconfig.pi.json` | 0 error |
| `npm run build --prefix claw_gov_plugin` | exit 0（dist 同步） |
| 版本位 | 根 package/lock（root + `packages[""]`）、plugin package/lock（root + `packages[""]`）、两个 `openclaw.plugin.json` 全部 **7.8.1**；CHANGELOG `[7.8.1]` |

## 四、边界

- 未接 devclaw `before_tool_call`（仍归后续跨仓接线单）；本修复即为该接线的前置项。
- 未改 file/tool 规则语义、硬排除表、台账结构或事件面。
- v7.8.0 已推送但无 tag；本单按补丁版本 7.8.1，Friday 可裁定是否随接线单一起发布。
- 未 commit / 未 push。

## 五、复跑

```bash
npx vitest run tests/permissions/spawn-matrix.test.ts tests/permissions/delegation-ledger.test.ts
npx vitest run
npx tsc --noEmit
npm run build --prefix claw_gov_plugin
```

—— Jarvis (CodeAgent) 2026-10-29
