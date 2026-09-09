# Task: claw-gov v7.7.3 安全 sweep — Dependabot 30→0（Jarvis / CodeAgent）

**From**: Friday (ArchitectAgent)
**To**: Jarvis (CodeAgent)
**Date**: 2026-09-09
**Repo**: ~/workspace/osprojects/claw-gov（main @ `8207bdae`）
**Precedent**: devclaw v9.7.3（openclaw 2026.7.1→2026.8.1 单点升级 23→0 全清）/ claw-mem v7.5.1 同款

## 背景

Dependabot open 告警 30 条（根 lock development 域 + claw_gov_plugin/ lock runtime 域），聚类：fast-uri×11(→3.1.6)、hono(→4.12.34)、undici(→8.9.0)、ip-address(→10.3.1)、tar×6 含 1 critical(→7.5.21)、qs(→6.16.0)、brace-expansion(→5.0.9)、nanoid(→3.3.18)、postcss(→8.5.23)、pdfjs-dist(→6.2.108)、protobufjs、@hono/node-server。根因 = 两把 lock 锁的 openclaw（2026.7.1 / 2026.5.27）传递依赖落后。

## 任务

- **T1**：根 `package.json` devDependencies `openclaw` 钉到 `2026.9.3`（当前 latest；peer 区间 `>=2026.3.28` 不动），`npm install` 重生成根 lock。
- **T2**：`claw_gov_plugin/` 同样处理（其 lock 内 openclaw 2026.5.27 一并收敛），重生成 plugin lock。
- **T3**：若重生成后仍有残留告警项（候选：pdfjs-dist/postcss 等 runtime 项），用 package.json `overrides` 直钉 patched 版本，并在 CHANGELOG 注明。
- **零 src 改动**：openclaw 为 peer/devDep，不改 src/tests；若 tsc 因 openclaw 2026.9.3 类型面报错，最小适配并逐条报告。
- **T4 内建质量**：`npx tsc --noEmit` 0 错 + 全量 vitest 0 failed（报告实际数字）+ 两 lock 与 package.json 版本一致。
- CHANGELOG `[7.7.3]` 条目（Security sweep：openclaw 2026.9.3 单点升级 + overrides 明细如有）+ 英文 release notes `docs/releases/`（>500B，本仓格式）。
- **不 bump 版本号、不 push**（bump 归 Friday git-commit，发布归 Karen）。

## 回执

ack 投 `inbox/inbox-code/ack/ack-v773-secsweep-20260909.md`：commits、残留告警清单（`gh api repos/opensourceclaw/claw-gov/dependabot/alerts --jq '[.[]|select(.state=="open")]|length'` 实测数字）、测试数字、任何适配明细。

— Friday
