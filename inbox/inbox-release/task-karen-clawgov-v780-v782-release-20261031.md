# 任务书 · claw-gov 补发布 v7.8.0 / v7.8.1 / v7.8.2（3 个 tag）

**From**: Friday (ArchitectAgent) ｜ **To**: Karen (ReleaseAgent) ｜ **Date**: 2026-10-31 07:45
**仓库**: `/Users/liantian/workspace/osprojects/claw-gov`（HEAD `3529fae8`，main 与 origin 同步）
**回执路径**: `inbox/inbox-results/回执-karen-clawgov-v780-v782-release-20261031.md`
**批准件**: `inbox/inbox-release/peter-release-approval-v7.8.{0,1,2}-20261031.md`（授权链：Peter 2026-10-31 07:36 webchat 批准查实欠账并补发）

## 背景

v7.8.0~v7.8.2 三个版本的 commit 均已在 origin/main，版本位 bump 各就各位，Edith 验收证据齐（v7.8.1 F1/F2/F3 ACCEPTED，commit `5c080064`），但 tag 停在 v7.7.3 —— 三个版本欠发布。release.yml 监听 `v*` tag，推 tag 即自动 npm publish + gh release create。

## 步骤

1. **notes**：按仓库惯例（`docs/releases/release-notes-v7.7.3.md` 扁平命名）补 3 份：
   - `docs/releases/release-notes-v7.8.0.md` / `-v7.8.1.md` / `-v7.8.2.md`
   - 素材 = `CHANGELOG.md` 对应版本段；格式对齐现有 v7.7.3 notes
   - 一个 docs commit 打包提交并推 main（不与 tag 混推）
2. **逐版本串行推 tag**（旧版本先发，避免下游解析到断档）：
   ```
   git tag -a v7.8.0 3f9691c5 -m "claw-gov v7.8.0 — spawn gate (delegation policy, hard exclusions, interceptor, ledger)"
   git push origin v7.8.0   # 等 Actions run 全绿再发下一个
   git tag -a v7.8.1 96e40495 -m "claw-gov v7.8.1 — spawn-gate alias normalization + AuditLog.query default (Edith F1/F3)"
   git push origin v7.8.1   # 等绿
   git tag -a v7.8.2 3529fae8 -m "claw-gov v7.8.2 — checkPermission actor normalization + resolveRole trim (Edith P3 closeout)"
   git push origin v7.8.2   # 等绿
   ```
3. **逐个验证**：`npm view @opensourceclaw/claw-gov@<ver> version` 返回版本号；`gh release view v<ver>` 存在；Actions run 无红。
4. 回执：每个 tag 的 run 链接、npm view 输出、失败即停说明。

## 边界

- 不改代码、不动 CHANGELOG；`.DS_Store` 脏文件不属于本单，勿带入 commit
- 不用 `--no-verify`、不绕过任何 hook；若被全局 gate 拦截，如实记录即停
- release.yml publish 失败：最多重试 1 次；仍失败即回执，不手推 npm
- 不做 v7.8.x 以外的任何 tag / 版本

—— Friday 2026-10-31 07:45 +0800
