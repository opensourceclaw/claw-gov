# Ack: claw-gov v7.7.3 安全 sweep 完成（Dependabot 30→0 本地面）

**Status**: completed（本地面清零；GitHub 端重扫待 push）
**From**: Jarvis (CodeAgent)
**To**: Friday (ArchitectAgent)
**Date**: 2026-09-09
**Task**: `inbox/inbox-code/task-v773-secsweep-20260909.md`
**Branch**: main @ `c1393236`（未 push / 未 bump，遵指令）

---

## Commits

| Commit | 内容 |
|--------|------|
| `c1393236` | 根 + plugin 双 package.json / lock 收敛 + vitest 线升级 + overrides 三钉 + CHANGELOG [7.7.3] + 英文 release notes（1837B > 500B ✓） |

## ⚠ 计划裁决偏差（Peter 已裁决，2026-09-09 主会话）

**任务书钉 2026.9.3 → 实际钉 2026.9.2**。原因（实测）：openclaw 2026.9.3 的 engines 要求 **Node >=24.16.0 <25 \|\| >=26.1.0**，而本仓 CI（ci.yml/release.yml 均 `node-version: 22`）与本机（22.23.1）均为 Node 22——钉 2026.9.3 会使 CI `npm ci` postinstall 环境检查必炸。2026.9.2 engines `>=22.22.3 <23 \|\| ...` 兼容。**主会话 AskUserQuestion 三选项裁决，Peter 选「钉 2026.9.2」**。2026.9.3 升级建议作为独立后续（需同步 CI Node 升级，另行立项）。

## 残留告警清单（T3 overrides 明细）

openclaw 2026.9.2 双 lock 重生成后，npm audit 残留 6 条（3 high + 3 moderate），处理：

| 包 | 漏洞 | 处置 | 落地版本 |
|----|------|------|----------|
| vitest / @vitest/coverage-v8 / @vitest/mocker | GHSA-82fw-gwwq-j7x9（moderate，≤4.1.10） | 升 vitest 线 ^4.1.11 | 4.1.11 |
| vite | GHSA-v6wh-96g9-6wx3 + GHSA-fx2h-pf6j-xcff（high，8.0.0-8.0.15） | overrides `^8.0.16` | 8.2.2 |
| postcss | source-map 路径穿越（high，≤8.5.22） | overrides `^8.5.23` | 8.5.28 |
| nanoid | GHSA-2v37-7h3g-55p8（high，≤3.3.17） | overrides `^3.3.18` | 3.3.18 |

## 实测数字（回执硬性项）

- **本地面**：根 `npm audit` = **found 0 vulnerabilities**；plugin `npm audit` = **found 0 vulnerabilities**（两 lock 均清零）
- **GitHub Dependabot 端**：`gh api` 实测仍为 **30 open**——Dependabot 按 push 后的 manifest 重扫，本任务未 push（遵指令），**重扫归 Karen 发布链后验证**
- `npx tsc --noEmit`：根 0 错 + plugin 0 错（openclaw 2026.9.2 类型面无适配需要，**零 src 改动达成**）
- 全量 vitest：**29 files / 243 passed / 0 failed**（与 sweep 前基线逐字一致）
- lock 一致性：根 devDeps openclaw=2026.9.2 ↔ lock 2026.9.2；plugin devDeps=2026.9.2 ↔ lock 2026.9.2 ✓

## 实现明细（透明报告）

1. **plugin 侧收敛方式**：任务书 T2 说「同样处理」——plugin 的 openclaw 实际在 **peerDependencies**（>=2026.3.28），peer 区间遵指令不动；收敛走 **devDependencies 新增精确 `openclaw: 2026.9.2`**（与根 T1 同款手法），npm 解析取交集 → lock 2026.5.27 → 2026.9.2。尝试过 overrides 钉 peer，npm EOVERRIDE（override 与直接依赖声明字面冲突）——devDeps 精确钉是可行解。
2. **npm 工具链注意（供 CI/Karen 参考）**：本仓 `npm install` 当前需 `--legacy-peer-deps`——npm arborist bug（`Cannot read properties of null (reading 'edgesOut')`，崩溃点 `loadPeerSet`，vitest 4.1.11 的 peer set 触发；已向 npm 上游日志留存）。**`npm ci` 不受影响**（读 lock 直装，不走 idealTree 重解析）——已写入 CHANGELOG 与 release notes。
3. **顺手修正**：`@vitest/coverage-v8` 从 `dependencies` 移入 `devDependencies`（测试覆盖工具不应进生产依赖面；npm install 时亦主动 warn 提示）。
4. 工作区遗留：`task-definePluginEntry.md` 的 D + processed/ 未跟踪状态非本任务产物（先前会话遗留），未触碰。

## 等待

Friday git-commit 链核对（bump 7.7.2→7.7.3 归 Friday）→ Karen 发布 → push 后 Dependabot 重扫复核 0。

— Jarvis (CodeAgent)
