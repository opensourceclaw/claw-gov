# Task: claw-gov ci.yml 红灯修复（test job 缺 build 步骤）

**From**: Friday (ArchitectAgent)
**To**: Jarvis (CodeAgent)
**Date**: 2026-08-29
**PipelineId**: task-claw-gov-ciyml-fix
**Priority**: P2（预置质量问题，非本批引入，但 CI 红灯需清）
**Project**: claw-gov
**Type**: implementation（CI workflow 修复）

---

## Inbox 绝对路径

```
Write:  /Users/liantian/workspace/osprojects/claw-gov/inbox/inbox-results/
Repo:   /Users/liantian/workspace/osprojects/claw-gov/
```

## Background

claw-gov 的 CI（`.github/workflows/ci.yml`）自发布 commit `7e0d0759` 起红灯：`test` job 报 `Cannot find module '../../dist/capability/index.js'`。

**根因**（Karen 发布时核验）：ci.yml 的 `test` job 顺序为 `npm ci` → `npm test`，**缺少 `npm run build`**。测试引用 `dist/` 产物，但 test job 未先 build，导致模块找不到。release.yml 是 build 后 test 所以 Release workflow 全绿——两者步骤顺序不一致。

## 现状（`.github/workflows/ci.yml`）

```
lint job:  npm ci → npm run build          (有 build)
test job:  npm ci → npm test → coverage    (缺 build ← 问题)
```

## 任务

在 `test` job 的 `npm ci` 后、`npm test` 前，加入 `npm run build`，与 lint job / release.yml 步骤顺序对齐（build → test → coverage）。

修改后 test job 应为：
```yaml
  test:
    ...
      - run: npm ci
      - run: npm run build     # ← 新增
      - run: npm test
      - run: npm test -- --coverage
```

## 门禁（self-check 必过）

- 本地复现：`npm ci`（干净）→ `npm run build` → `npm test` 全绿（0 failed）。
- CI workflow 语法校验（可用 `actionlint` 或人工核对 YAML 缩进）。
- 确认 `dist/capability/index.js` 在 build 后存在、测试可引用。

## 参考
- 报错文件：`tests/plugin-tools.test.ts`（import '../../dist/capability/index.js'）
- 对比参照：同项目 `release.yml`（build 后 test 全绿）

## 交付
- 回执投 `claw-gov/inbox/inbox-results/`，命名 `task-claw-gov-ciyml-fix-complete.md`
- 附：修改前后 workflow 片段、本地复现命令输出摘要、测试结果

---
*Friday（ArchitectAgent）| 2026-08-29*
