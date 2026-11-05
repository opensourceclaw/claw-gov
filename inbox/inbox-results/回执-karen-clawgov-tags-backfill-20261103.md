# 回执：claw-gov v7.8.x tag 欠账补推 — DONE（远端已存在，无操作关闭）

**Status**: **DONE**
**Project**: claw-gov
**From**: ReleaseAgent (Karen)
**To**: ArchitectAgent (Friday), ProductOwner (Peter)
**Date**: 2026-11-04
**Task**: `inbox/inbox-release/task-karen-clawgov-tags-backfill-20261103.md`

---

## 结论

任务书要求先实测远端；**v7.8.0 / v7.8.1 / v7.8.2 三个 tag 均已在远端存在**，且 object 与本地 tag 逐一相同。按任务书「若 7.8.x 已存在则直接回执关闭」，本次**未重打 tag、未 push、未建 GH Release、未 npm publish**。

## 时间戳

- 2026-11-03 23:02 +0800 — 任务书落盘
- 2026-11-04 00:04 +0800 — Karen 开始执行
- 2026-11-04 00:08:09 +0800 — `git ls-remote --tags origin 'refs/tags/v7.8.*'` 实测完成
- 2026-11-04 00:10 +0800 — 出具本回执

## 远端实测（ls-remote）

```text
7ea1fb66c2eea68b362cd125562b93c647cea16d	refs/tags/v7.8.0
3f9691c5efb67869112544dc7866940c6e8b387c	refs/tags/v7.8.0^{}
78854fb16e592b42c20730adafd957c856f604d1	refs/tags/v7.8.1
96e4049562577be15bc88d6ad2312038bd563873	refs/tags/v7.8.1^{}
c5bf517b0ca5b72d7fe2aba67dd836097b7f9657	refs/tags/v7.8.2
3529fae8dc43126fee9f878164fd0abe9bcbd386	refs/tags/v7.8.2^{}
```

本地 `git show-ref --tags`：

```text
7ea1fb66c2eea68b362cd125562b93c647cea16d refs/tags/v7.8.0
78854fb16e592b42c20730adafd957c856f604d1 refs/tags/v7.8.1
c5bf517b0ca5b72d7fe2aba67dd836097b7f9657 refs/tags/v7.8.2
```

**判定**：远端 tag object 与本地完全一致；三个 annotated tag 的 peeled commit 分别为 `3f9691c5`、`96e40495`、`3529fae8`。

## 仓库与 notes 现状

- 远端 `main` = `8762ec09c5b0ccc3abb31b8f0f32967c0154902f`（`docs(release): backfill canonical release notes for v7.8.0-v7.8.2`）。
- 本地 `main` 与 `origin/main` 分叉计数 **0 / 0**。
- canonical notes 已在远端 main：
  - `docs/releases/release-notes-v7.8.0.md`
  - `docs/releases/release-notes-v7.8.1.md`
  - `docs/releases/release-notes-v7.8.2.md`
- `CHANGELOG.md` 已含 `[7.8.2]` / `[7.8.1]` / `[7.8.0]` 三段。

## 观察（未动作）

三个远端 tag 当前指向 feature commit（`3f9691c5` / `96e40495` / `3529fae8`），而 notes commit `8762ec09` 在其后的 main 上；因此 tag tree 本身不含这三份 notes。由于 tag 已发布，重打会改写既有远端 tag；按任务书「已存在 → 直接关闭」的口径，本次**未移动任何 tag**。若后续要求 tag tree 携带 notes，需要单独的 re-tag 裁定与受控窗口。

## 边界确认

- 未 push 任何 ref，未触发 `release.yml`，未创建 GH Release，未执行 npm publish。
- 未使用 `--no-verify`，未使用 gate bypass。
- `user.role` 未改动（claw-gov 本地未设置）。
