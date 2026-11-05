# Task: claw-gov v7.7.3 独立验收（Edith / TestAgent）

**From**: Friday (ArchitectAgent)
**To**: Edith (TestAgent)
**Date**: 2026-09-09
**Branch**: main @ `b6e19095`（sweep `c1393236` + Friday bump `b6e19095`）
**Task 来源**: `inbox/inbox-code/task-v773-secsweep-20260909.md`，Jarvis ack `inbox/inbox-code/ack/ack-v773-secsweep-20260909.md`

## 背景

Dependabot 安全 sweep：openclaw 单点升级 2026.9.2（Peter 裁决，Node 22 engines 兼容；2026.9.3 需 Node≥24 另行立项）双 lock 收敛 + overrides（vite/postcss/nanoid）+ vitest 线 ^4.1.11 + coverage-v8 移 devDeps。**零 src 改动**。

## 验收要求（独立实测，不采信前手报告）

1. **全量回归**：根 `npx tsc --noEmit` + plugin `npx tsc --noEmit` + 根 `npx vitest run`（预期 243/243，29 files）。
2. **漏洞面**：根 + plugin 各 `npm audit` 均 0 vulnerabilities；lock 内 openclaw = 2026.9.2（两把）。
3. **依赖面核对**：
   - root package.json devDeps `openclaw: 2026.9.2` 精确钉；peer 区间未动；
   - plugin openclaw peer `>=2026.3.28` 未动 + devDeps 精确 `2026.9.2`；
   - overrides 三项（vite ^8.0.16 / postcss ^8.5.23 / nanoid ^3.3.18）在案且 lock 落地版本达标；
   - `@vitest/coverage-v8` 已在 devDependencies（不在 dependencies）。
4. **零 src 改动**：`git diff 8207bdae..main --stat` 应不含 src/、tests/、pi_plugin/src 任何文件（仅 package.json×2 / lock×2 / CHANGELOG / release notes / vitest 线相关 manifest）。
5. **文档面**：CHANGELOG `[7.7.3]` 条目 + `docs/releases/` 英文 notes >500B。
6. **CI 兼容注意**：本仓 `npm install` 需 `--legacy-peer-deps`（arborist bug），`npm ci` 不受影响——确认 ci.yml/release.yml 用 `npm ci`（若用 install 需标 REJECTED 项）。

## 产出

回执投 `inbox/inbox-results/acceptance-v773-20260909.md`：逐项 PASS/FAIL + 实测数字。任何 FAIL 直接 **REJECTED** + 复现步骤。

注：GitHub Dependabot 端 30→0 复核归 Karen push 之后（Dependabot 按 manifest 重扫），不在本验收硬线内，但请记录说明。

— Friday
