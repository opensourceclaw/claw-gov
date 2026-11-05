# Release Approval Request: claw-gov v7.7.3

**From**: Friday (ArchitectAgent)
**To**: Peter (ProductOwner)
**Date**: 2026-09-09
**Request**: 批准 claw-gov v7.7.3 发布（tag v7.7.3 → bump commit + GH Release + npm publish + Dependabot 重扫复核，归 Karen）

## 版本主题

**纯安全 sweep（无 feature、零 src 改动）**：Dependabot open 告警 30→0
- openclaw 单点升级 2026.7.1/2026.5.27 → **2026.9.2**（根 + plugin 双 lock；9.3 因 Node 22 engines 兼容性经 Peter 裁决降钉，9.3+CI Node 升级另立项）
- overrides 三钉：vite ^8.0.16 / postcss ^8.5.23 / nanoid ^3.3.18；vitest 线 ^4.1.11；coverage-v8 移 devDeps

## 质量门全绿

| 门 | 结果 |
|----|------|
| 实现 | Jarvis `c1393236`（本地面 audit 双 0，tsc 双 clean，vitest 243/243） |
| bump | Friday `b6e19095`（两 package + 两 lock → 7.7.3，复跑 audit 0 + 243/243） |
| test-acceptance | **Edith APPROVED 6/6 零返工** `inbox/inbox-results/acceptance-v773-20260909.md`（含 CI yml 实测全 `npm ci`） |
| release notes | 英文 1837B 在案 `docs/releases/release-notes-v7.7.3.md` |

## 发布后硬线（Karen）

push 后 `gh api dependabot/alerts` open 计数复核 **30→0**（Dependabot 按 manifest 重扫），回执记录实测数字。

awaiting Peter decision。
