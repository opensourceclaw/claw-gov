# Release Approval — claw-gov v7.8.0

**Date**: 2026-10-31 07:45 (CST) ｜ **Approver**: Peter (ProductOwner) ｜ **Decision**: APPROVED

**Version**: 7.8.0

**Scope**: 批准 claw-gov v7.8.0 补发布：tag `v7.8.0` → commit `3f9691c5`（feat: spawn gate — delegation policy, hard-excluded targets, spawn interceptor, delegation ledger, repo identity），推送触发 release.yml 完成 npm publish + GitHub Release。

**验收证据**: Edith ACCEPTED-WITH-FINDINGS（3×P3 折入 wiring task，见 commit `3f9691c5` 说明与 `5c080064`）；P3 已在 v7.8.2 收口。

**授权链**: 组织方 2026-10-31 07:36 于 webchat 批准「查实欠账并照 devclaw 模式开单补发」，本件为该授权按版本拆分的执行批准件，由 Friday 派生代笔，Peter 可补签。

**边界**: 不改代码；CHANGELOG 已就位不动；发布失败不重试超过 2 次，失败即停并回执。
