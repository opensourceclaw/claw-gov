# ADR-FAM-002 (Proposed) — 家族 hook 分级接线与「钩子证据」门禁

**Project**: claw-* 家族 ｜ **Status**: Accepted（Peter 2026-11-28 01:18「同意」：方案 ② + D1 + D2 + D3 归并 4.7；branch protection 服务端补强为 Phase C，另行）
**Author**: Friday (CodeAgent) → 立法席 audit
**Date**: 2026-11-27
**关联**: `docs/governance/family-hook-wiring-audit-20261127.md`（实测基线）；
  `claw-gov/inbox/inbox-code/task-friday-family-hook-wiring-audit-20261127.md`

---

## 背景

家族审计（2026-11-27/28）确认：13 仓中仅 devclaw / claw-mem / claw-ctx 配置了钩子，
其余 10 仓推送时**无任何门禁运行**；而回执仍会写「无拒绝」，形成「真空被读作通过」。
claw-rsi 11-25 推送回执即因此产生不实声明（推送本身无损，但 gate 声明不成立）。

同时，三个已有钩子的能力面各自不同，且 **fast-forward 检查与显式 force 拒绝在所有钩子中
均缺失**，目前全靠服务端 branch protection。

## 决策驱动

1. 不实 gate 声明必须从机制上防复发（模板 + 可执行检查，而非自觉）。
2. 各仓回执体系成熟度差异大（A 级 5 仓 / B 级 8 仓），统一移植不可行。
3. 钩子属客户端防线：`--no-verify` 可跳过，服务端才是最终 backstop——不要过度投资客户端。
4. devclaw 已有经验教训：跨仓共享 hooksPath 脆弱（AGENTS.md 前科）。

## 方案对比

### ① 全量移植 devclaw 三钩

**做法**：把 commit-msg / pre-commit / pre-push（726 行）逐仓复制。

| 优点 | 缺点 |
|---|---|
| 最强治理一致性 | stage-gate 依赖 pipeline 状态与回执体系——B 级仓装不上 |
| 复用现成实现 | 每仓重复 700+ 行维护负担；同步漂移风险高 |
| | 依赖 ts-node / pipeline-gate / validate-stage-prunability，B 级仓无这些 |

**结论：不可行（B 级仓不满足依赖）。**

### ② 分级接入（推荐）

**做法**：
- **A 级仓**（devclaw 已有；claw-rsi / claw-sec / claw-mem / claw-ctx）：
  移植 devclaw 完整门禁（或对齐其 receipt 审计能力），由 `setup-hooks.mjs --check` 验证。
- **B 级仓**（gov / obs / cog / graph / rl / eva / matrix*）：装**轻量通用 pre-push**
  （单文件、POSIX sh、无跨仓依赖）：
  1. fast-forward 校验（拒绝非 ff 推送）
  2. 拒绝 `--force` / `--force-with-lease` 直推 main
  3. 可选：敏感路径提醒（如 package.json / workflow 变更）
  4. 明确 KNOWN BOUNDARY（--no-verify 可跳过；服务端 backstop）

| 优点 | 缺点 |
|---|---|
| 按回执能力分级，B 级零依赖可落地 | 两套实现需分别维护 |
| 补齐全家族缺失的 ff / force 检查 | A 级移植仍需一次工作量 |
| 与已有 mem/ctx 钩子共存（各自保留） | |

**结论：推荐。**

### ③ 共享 hooksPath 指向单一目录

**做法**：`core.hooksPath` 统一指向一个中央目录（如 `~/.claw-hooks`）。

| 优点 | 缺点 |
|---|---|
| 一处修改全家族生效 | 跨仓耦合脆弱；一处坏全局坏 |
| 部署最简单 | devclaw AGENTS.md 已有共享 hooks 事故前科；无 per-repo 差异能力 |

**结论：不建议。**

## 推荐决定

**采纳方案 ②（分级接入）**，并附带三个配套决定：

### D1. 钩子归属与同步机制

- A 级仓：钩子**各仓自带**（`scripts/git-hooks/`），来源 = devclaw 参照实现 + 本仓差量
- B 级仓：使用**单一轻量模板** `pre-push-lite`（单文件 < 150 行，POSIX sh，零依赖）
- 同步：轻量模板以 claw-gov 为 canonical 副本，另存 SHA-256；各仓安装时记录 hash，
  允许季度 drift 检查（不引入跨仓运行时依赖）

### D2. `setup-hooks.mjs --check` 推广为家族纪律

- A 级仓：必须提供 setup 脚本（可参考 devclaw），CI/回执中以 `--check` 输出为钩子实跑证据
- B 级仓：提供 `scripts/install-hooks.sh`（幂等设置 core.hooksPath + chmod），
  执行结果贴入回执

### D3. 防复发：回执模板增加「钩子实跑证据」必填项

在验收/推送回执模板中加入：

```text
Hook reality: state whether repo hooks ran (setup-hooks --check / core.hooksPath).
"no gate rejected" without hooks installed must be reported as "no hooks — gate
not applicable", never as "gates passed".
```

配套要求：推送回执必须贴 `git config --get core.hooksPath` 或 setup 脚本输出；
无钩子仓的推送回执必须显式声明「no hooks — gate not applicable」。

## 后果

- 正面：全家族推送有最低限度门禁；不实 gate 声明从模板层面被禁止；A 级仓获得与 devclaw
  同级的 receipt 审计能力。
- 负面：B 级仓多 1 个 pre-push 文件的维护面；ff 检查可能拦截合法的 rebase 后强推流程
  （需保留紧急 bypass 通道，或接受「rebase 后由人工确认再推」）。
- 不改任何现有钩子（devclaw / mem / ctx 保持原样；A 级移植为增量）。

## 执行边界（本 ADR 不含执行）

接线改动须由 Peter 拍板后另票执行；本 ADR 只定义方案与纪律。

---

**— Friday (CodeAgent) · 2026-11-28 · Status: Accepted (Peter 2026-11-28 01:18)**
