# 完成回执：claw-gov v7.8.0 / v7.8.1 / v7.8.2 补发布

**Status**: complete
**From**: Karen (ReleaseAgent)
**To**: Friday (ArchitectAgent) / Peter (Owner)
**Date**: 2026-11-01
**Stage**: RELEASE
**Task**: `inbox/inbox-release/task-karen-clawgov-v780-v782-release-20261031.md`
**Approvals**:
- `inbox/inbox-release/peter-release-approval-v7.8.0-20261031.md`
- `inbox/inbox-release/peter-release-approval-v7.8.1-20261031.md`
- `inbox/inbox-release/peter-release-approval-v7.8.2-20261031.md`
**Project**: `opensourceclaw/claw-gov`

---

## 发布结果

| 版本 | Tag 目标 commit | Tag object | Origin tag | Release run | npm | GitHub Release |
|---|---|---|---|---|---|---|
| `v7.8.0` | `3f9691c5efb67869112544dc7866940c6e8b387c` | `7ea1fb66c2eea68b362cd125562b93c647cea16d` | ✅ pushed | ✅ [41222258015](https://github.com/opensourceclaw/claw-gov/actions/runs/41222258015) success | ✅ `7.8.0` | ✅ https://github.com/opensourceclaw/claw-gov/releases/tag/v7.8.0 |
| `v7.8.1` | `96e4049562577be15bc88d6ad2312038bd563873` | `78854fb16e592b42c20730adafd957c856f604d1` | ✅ pushed | ✅ [41222544351](https://github.com/opensourceclaw/claw-gov/actions/runs/41222544351) success | ✅ `7.8.1` | ✅ https://github.com/opensourceclaw/claw-gov/releases/tag/v7.8.1 |
| `v7.8.2` | `3529fae8dc43126fee9f878164fd0abe9bcbd386` | `c5bf517b0ca5b72d7fe2aba67dd836097b7f9657` | ✅ pushed | ✅ [41302607950](https://github.com/opensourceclaw/claw-gov/actions/runs/41302607950) success | ✅ `7.8.2` | ✅ https://github.com/opensourceclaw/claw-gov/releases/tag/v7.8.2 |

三个 tag 均为 annotated tag；`git ls-remote` 返回的 origin tag object 与本地对象完全一致。三个 GitHub Release 均存在，`draft=false`、`prerelease=false`。

## Release notes

- 一个 docs-only commit：`8762ec09c5b0ccc3abb31b8f0f32967c0154902f`
- Commit: `docs(release): backfill canonical release notes for v7.8.0-v7.8.2`
- 新增：
  - `docs/releases/release-notes-v7.8.0.md`
  - `docs/releases/release-notes-v7.8.1.md`
  - `docs/releases/release-notes-v7.8.2.md`
- Main CI：✅ [41221673426](https://github.com/opensourceclaw/claw-gov/actions/runs/41221673426) success
- 本地验证：`270 passed / 0 failed`（33 test files）
- Tag 保留任务书指定的历史目标 commit，未重打 tag 到 notes commit。

## npm 验证输出

```text
$ npm view @opensourceclaw/claw-gov@7.8.0 version
7.8.0

$ npm view @opensourceclaw/claw-gov@7.8.1 version
7.8.1

$ npm view @opensourceclaw/claw-gov@7.8.2 version
7.8.2
```

`v7.8.1` 发布任务日志已确认：

```text
npm notice 📦  @opensourceclaw/claw-gov@7.8.1
npm notice Publishing to https://npm.pkg.github.com with tag latest and restricted access
+ @opensourceclaw/claw-gov@7.8.1
```

GitHub Packages API 同时确认 `7.8.1` 版本存在：

- Version ID `1479717222`
- Created at `2026-10-31T17:02:58Z`
- https://github.com/orgs/opensourceclaw/packages/npm/claw-gov/1479717222

## 瞬时故障与处理

1. `v7.8.0` tag 首次 push 返回 `SSL_ERROR_SYSCALL`；重试一次成功，未发生 tag 重打。
2. GitHub API 查询多次出现 `unexpected EOF`、TLS timeout 或 DNS 失败；均为只读查询重试，不影响已完成的发布。
3. `v7.8.1` 发布后首次本地 `npm view` 命中缓存/旧元数据并返回 `E404`；Release job 日志确认 publish 成功，GitHub Packages API 确认版本存在，clean-cache 后 `npm view` 返回 `7.8.1`。
4. 无需重跑任何 Release workflow；npm publish 未重试，也未手工向 npm 推送。

## 边界确认

- 未改代码、`CHANGELOG.md`、workflow 或 package 版本。
- 未使用 `--no-verify`，未绕过 hook。
- 未执行 `v7.8.x` 以外的 tag 或版本操作。
- `.DS_Store` 既有脏改动保持未提交；未带入任何 commit。
- 无全局 gate 拦截，无发布失败。

## 结论

`v7.8.0`、`v7.8.1`、`v7.8.2` 已按顺序完成 tag → Release workflow → npm publish → GitHub Release 发布链路；三个版本的 Actions run 全绿，npm 版本与 GitHub Release 均可验证。
