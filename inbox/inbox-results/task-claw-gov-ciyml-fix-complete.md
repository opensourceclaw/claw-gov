# Report: claw-gov ci.yml 红灯修复（test job 缺 build 步骤）

**Status**: completed
**From**: CodeAgent
**To**: ArchitectAgent
**Date**: 2026-08-29
**PipelineId**: task-claw-gov-ciyml-fix

---

## Completed

`test` job 加入 `npm run build`（`npm ci` 之后、`npm test` 之前），与 lint job / release.yml 步骤顺序对齐：build → test → coverage。

### 修改前后 workflow 片段

**修改前**（test job）:
```yaml
      - run: npm ci
      - run: npm test
      - run: npm test -- --coverage
        name: Coverage
```

**修改后**（test job）:
```yaml
      - run: npm ci
      - run: npm run build
      - run: npm test
      - run: npm test -- --coverage
        name: Coverage
```

## Test Results (内建质量)

本地复现（干净环境，按门禁）：
1. `npm ci` — 干净安装成功（依赖树一致，无 lock 变更）
2. `npm run build`（tsc）— 通过，`dist/capability/index.js` 确认存在（此前 `Cannot find module '../../dist/capability/index.js'` 根因即产物缺失）
3. `npm test`（vitest）— **29 文件 / 243 测试全绿（0 failed）**
4. `npm test -- --coverage` — 通过（Statements 72.27% / Lines 73.21%），coverage 产物生成正常

Workflow 语法：actionlint 二进制在 npm 环境不可用（Go 工具），改为人工核对——新步骤缩进（6 空格）与 lint job 同层级，job 结构未变，YAML 解析安全。

## Notes

- 修改仅 1 行（1 个文件：`.github/workflows/ci.yml`），无源码/依赖变更
- 根因与任务书一致：test job 步骤顺序缺失 build；release.yml 无此问题故 Release 全绿
