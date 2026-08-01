# Task: claw-gov v7.0.0 TEST Stage

**From**: Friday (A)
**To**: Edith (C)
**Date**: 2026-08-01
**Priority**: High
**PipelineId**: v7.0.0
**Project**: claw-gov
**Version**: v7.0.0
**Stage**: TEST

---

## Background

claw-gov v7.0.0 已完成 CODE Stage：
- 实现 GovernanceCapability（Capability Layer）
- BUILD 通过
- 单元测试全部通过 (121/121)

现在需要 Edith 执行集成测试和验收测试。

---

## Test Scope

### 1. 集成测试
- GovernanceCapability 与现有 4 个治理模块的集成
- 接口契约测试

### 2. 验收测试
- IGovernanceCapability 接口行为验证
- 5 个方法功能验证
- 资源清理 (dispose)

### 3. 回归测试
- 现有 v6.3.1 功能不受影响

---

## Acceptance Criteria

- [ ] 集成测试全部通过
- [ ] 验收测试全部通过
- [ ] 向后兼容验证

---

## Output

完成后请在 `inbox/inbox-results/` 创建回复文档。

---

## Project Location

`~/workspace/osprojects/claw-gov/`
