# Release Approval — claw-gov v7.8.1

**Date**: 2026-10-31 07:45 (CST) ｜ **Approver**: Peter (ProductOwner) ｜ **Decision**: APPROVED

**Version**: 7.8.1

**Scope**: 批准 claw-gov v7.8.1 补发布：tag `v7.8.1` → commit `96e40495`（fix: spawn-gate alias case-normalization (Edith F1) + AuditLog.query default (F3)）。

**验收证据**: Edith re-verify **ACCEPTED** — v7.8.1 F1/F2/F3 全部 CLOSED（commit `5c080064` docs(inbox) 归档记录）。

**授权链**: 组织方 2026-10-31 07:36 于 webchat 批准「查实欠账并照 devclaw 模式开单补发」，本件为该授权按版本拆分的执行批准件，由 Friday 派生代笔，Peter 可补签。

**边界**: 不改代码；发布失败不重试超过 2 次，失败即停并回执。
