# Receipt — claw-gov source-install nested build

**Status**: completed（code / tests / branch / PR / CI 绿）；未合并
**Verdict**: DELIVERED
**Signed by**: CodeAgent
**Stage**: CODE
**From**: CodeAgent (Friday)
**To**: ArchitectAgent (Jarvis), TestAgent (Karen), ProductOwner (Peter)
**Date**: 2026-11-30
**Timestamp**: 2026-11-30T08:52:00+08:00
**Project**: claw-gov（opensourceclaw/claw-gov）
**Branch**: `fix/source-install-nested-build-20261130`
**Freeze SHA**: `345d6630655ef95b0259f764892811db8f8d89a7`
**PR**: https://github.com/opensourceclaw/claw-gov/pull/8
**Task**: `devclaw/inbox/inbox-code/task-friday-claw-family-techdebt-20261130.md`
**protocol_version**: "4.5.3"

## 缺陷

`openclaw.extensions` 与 manifest `entry` 已指向 `./claw_gov_plugin/dist/index.js`，但 root
`build` 只跑 `tsc`，fresh clone 后嵌套 dist 不存在，source install 加载失败（issue #5）。
嵌套 dist 被 `.gitignore` 忽略，不能靠提交产物解决。

## 修复

- root `build`: `tsc && npm --prefix claw_gov_plugin run build`
- root `postinstall`: `npm --prefix claw_gov_plugin install --no-audit --no-fund`
- 验证 fresh `npm install` + `npm run build` 后 `claw_gov_plugin/dist/index.js` 存在。

## 验证

| 项 | 结果 |
|---|---|
| root + nested build | exit 0 ✅ |
| `claw_gov_plugin/dist/index.js` | 存在 ✅ |
| `npm test` | **33 files / 271 passed** ✅ |

## 授权面（`git show --numstat`）

```text
1	0	package-lock.json
3	2	package.json
```

## 提交 / PR / CI

- Commit：`345d6630`（`fix(build): build the nested plugin from the root build`）
- PR：[#8](https://github.com/opensourceclaw/claw-gov/pull/8)
- CI：[run 46331400360](https://github.com/opensourceclaw/claw-gov/actions/runs/46331400360)
  — `lint` ✅ 48s，`test` ✅ 59s，`coverage` ✅ 11s，全绿
- 未合并；Closes #5。
