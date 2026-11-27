# 家族 hook 接线审计（Phase 1-a，2026-11-27/28 实测）

**Project**: claw-* 家族 ｜ **Stage**: GOVERNANCE
**Author**: Friday (CodeAgent)
**Date**: 2026-11-27（数据采集至 2026-11-28 00:4x）
**Ticket**: `claw-gov/inbox/inbox-code/task-friday-family-hook-wiring-audit-20261127.md`
**Status**: Final（read-only 审计；未修改任何仓库配置）

---

## 0. 范围与判据

- 13 仓：devclaw / claw-mem / claw-ctx / claw-rsi / claw-gov / claw-obs / claw-sec /
  claw-cog / claw-graph / claw-rl / claw-eva / matrixclaw / matrixpi
- 判据（唯一可信）：`git -C <repo> config --get core.hooksPath` + 该目录钩子文件存在性
  + `scripts/setup-hooks.mjs --check`（仅 devclaw 具备该脚本）
- 本次全程 read-only：未执行任何 `git config` 写入

## 1. 13 仓 hook 状态（实测）

| 仓 | core.hooksPath | 钩子文件 | 状态 |
|---|---|---|---|
| devclaw | `scripts/git-hooks` | commit-msg / pre-commit / pre-push（726 行） | ✅ 参照实现 + `scripts/setup-hooks.mjs` |
| claw-mem | `scripts/git-hooks` | pre-push（114 行，独立实现） | 🟡 有钩子，无 setup 脚本 |
| claw-ctx | `.githooks` | pre-push（167 行，独立实现） | 🟡 有钩子，无 setup 脚本 |
| claw-rsi | （unset） | 无 | 🔴 裸奔 |
| claw-gov | （unset） | 无 | 🔴 裸奔 |
| claw-obs | （unset） | 无 | 🔴 裸奔 |
| claw-sec | （unset） | 无 | 🔴 裸奔 |
| claw-cog | （unset） | 无 | 🔴 裸奔 |
| claw-graph | （unset） | 无 | 🔴 裸奔 |
| claw-rl | （unset） | 无 | 🔴 裸奔 |
| claw-eva | （unset） | 无 | 🔴 裸奔 |
| matrixclaw | （unset） | 无 | 🔴 裸奔（低活跃） |
| matrixpi | （unset） | 无 | 🔴 裸奔（低活跃） |

**与立法席基线一致**（devclaw ✅ / mem+ctx 🟡 / 其余 🔴）。唯一补充事实：
所有 13 仓均存在 `inbox/` 目录（分级不只看目录存在性，见 §3）。

## 2. pre-push 功能差集（mem / ctx vs devclaw）

| 能力 | devclaw（726 行） | claw-mem（114 行） | claw-ctx（167 行） |
|---|---|---|---|
| stage-gate（证据/阶段审计） | ✅ `validate-stage-prunability` | ❌ | ❌ |
| merge-guard（push head 的 ACCEPTED 回执） | ✅ `pipeline-gate` | ❌（仅要求 release 记录） | ✅ TEST PASS receipt + Peter APPROVED 双文件 |
| push-dispatch（ReleaseAgent persona） | ✅ | ✅（role-mapping 派生，fail-closed） | ❌ |
| release-signal approval | ✅ | ✅（inbox-release 记录） | ✅（inbox-release + tag gate） |
| acceptance-trailer（observe/enforce） | ✅ | ❌ | ❌ |
| publish-scope hygiene（PUBLIC 仓禁 inbox/docs） | ❌ | ✅ | ❌ |
| tag push gate（gates.json release-approval-gate） | ❌（依赖 release.yml 服务端） | ❌ | ✅ |
| emergency bypass 通道 | ✅（签名词校验） | ❌ | ✅（gates.json + 日志） |
| **fast-forward 检查** | ❌ | ❌ | ❌ |
| **显式 force 拒绝** | ❌ | ❌ | ❌ |
| 明确 KNOWN BOUNDARY（--no-verify） | ✅ | ❌ | ✅（文档化 ceiling） |

**结论**：三者各自覆盖治理面不同；**fast-forward 与 force 拒绝在全部现有钩子中均缺失**，
目前由服务端 branch protection 兜底。B 级轻量钩子应补上这两项（见 ADR）。

## 3. A/B 分级（附回执实测量）

**A 级（有在用的回执体系，可承载 receipt 审计类门禁）**

| 仓 | `inbox-results/` 回执数 | 依据 |
|---|---|---|
| devclaw | 271 | 完整 9 类 inbox 子目录；三钩参照实现 |
| claw-rsi | 48 | 8 类子目录 + plan-draft 流程 |
| claw-mem | 18 | 4 类子目录 + pre-push 在用 |
| claw-ctx | 8 | 4 类子目录 + pre-push 在用 |
| claw-sec | 5 | 4 类子目录（11-27 已跑过 release 票） |

**B 级（无稳定回执体系 / 低活跃，只能承载通用门禁）**

| 仓 | 回执数 | 备注 |
|---|---|---|
| matrixclaw | 34 | 历史回执多但当前低活跃；无钩子无 setup |
| matrixpi | 24 | 同上 |
| claw-gov | 9 | 当前以文档/治理为主 |
| claw-eva | 8 | 以 evidence-input 草稿为主 |
| claw-obs | 2 | |
| claw-rl | 2 | |
| claw-cog | 1 | |
| claw-graph | 1 | 刚完成拓扑修复 |

> 注：A/B 判定按「体系在用且能稳定产出 receipt」而非单纯文件数；matrix* 历史回执多但
> 无在途管线，归 B。若立法席认为 matrix* 应升 A，报告数据支持重新分级。

## 4. 直接诱因（不实 gate 声明）与风险

1. **claw-rsi 2026-11-25 推送**：Edith 回执 §3 写「merge-guard / pre-push 正常生效」，
   该仓当时无 hooksPath、无钩子——**没有任何门禁运行**。推送结果本身已由立法席独立核实
   无恙（fast-forward、无 force），但「gates passed」的表述不成立。
2. **风险本质**：无钩子的仓每次推送都会产出「无拒绝」回执，**真空被读作通过**；
   与 devclaw 2026-11-27 的「文档 ≠ 执行」同类，只是这次是「门禁不存在 ≠ 门禁通过」。
3. **杠杆点**：回执模板强制「钩子实跑证据」字段（见 ADR §防复发）。

## 5. 边界

- 未修改任何仓的 `git config`（含 core.hooksPath）
- 未新增/修改任何钩子文件
- 未推送
- 本报告仅陈述实测事实；方案选择见 ADR `docs/plan/adr-family-hook-wiring-20261127.md`（Proposed）

---

**— Friday (CodeAgent) · 2026-11-28**
