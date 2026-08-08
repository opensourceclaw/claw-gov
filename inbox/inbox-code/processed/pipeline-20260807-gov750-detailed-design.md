# Task: claw-gov v7.5.0 - Detailed Design (SubStage: detailed-design)

**From**: Friday (ArchitectAgent)
**To**: Jarvis (CodeAgent)
**Date**: 2026-08-07
**Priority**: Medium
**PipelineId**: pipeline-20260807-gov750
**Project**: claw-gov
**Version**: v7.5.0
**Stage**: CODE
**SubStage**: detailed-design
**Project Location**: ~/workspace/osprojects/claw-gov/

---

## Background

claw-gov v7.5.0 添加运行时动态权限调整。PLAN Stage 已完成。现在进入 CODE Stage 第一个 SubStage: detailed-design。

### Friday 的概要设计 (PLAN Stage 输出)

**模块划分**:
```
src/permissions/
  ├── index.ts              # 导出
  ├── types.ts              # 权限类型定义
  ├── permission-matrix.ts  # 运行时可变权限矩阵
  ├── hot-reloader.ts       # 热重载器（文件监听）
  ├── permission-editor.ts  # 权限编辑 API
  ├── change-audit.ts       # 变更审计
  └── escalation.ts        # 紧急提权
```

**现有权限体系**:
- `AgentRole` 类型在 `src/tools/substage-enforcer/types.ts` (硬编码 "Friday" | "Jarvis" | "Edith" | "Peter")
- `SUBSTAGE_RULES` 在 `src/tools/substage-enforcer/rules.ts` (硬编码规则)
- `FileWriteInterceptor` 读取静态 `SUBSTAGE_ARTIFACT_PATTERNS`
- `validatePermission()` 在 `src/tools/substage-enforcer/validator.ts`

---

## Task

请创建详细设计文档 `docs/design/detailed-design-v7.5.0.md`，包含：

### 1. 完整类型定义

所有 interface、type 的完整定义：

```typescript
// types.ts
export type AgentRole = "Friday" | "Jarvis" | "Edith" | "Peter" | "System";

export interface PermissionRule {
  id: string;
  role: AgentRole;
  resource: string;        // file pattern or tool name
  action: string;          // "read" | "write" | "execute"
  allowed: boolean;
  conditions?: Record<string, unknown>;
}

export interface PermissionConfig {
  version: string;
  rules: PermissionRule[];
  updatedAt: number;
}

export interface PermissionChange {
  id: string;
  timestamp: number;
  changedBy: AgentRole;
  ruleId: string;
  field: string;
  oldValue: unknown;
  newValue: unknown;
  reason?: string;
}

export interface EscalationToken {
  id: string;
  role: AgentRole;
  permissions: string[];
  expiresAt: number;
  issuedAt: number;
  issuedBy: AgentRole;
  reason: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface PermissionView {
  roles: AgentRole[];
  rules: PermissionRule[];
  escalations: EscalationToken[];
}
```

### 2. 类设计

每个类的完整定义（构造函数、公共方法、私有方法、依赖）：

- **PermissionMatrix** - 核心：存储/查询/更新权限规则
- **PermissionHotReloader** - 监听配置文件变化
- **PermissionEditor** - 查看/修改 API
- **ChangeAudit** - 变更日志（复用 AuditLog）
- **EscalationManager** - 紧急提权（时间限制）

### 3. 与现有模块的集成方案

- `FileWriteInterceptor` 如何改用 PermissionMatrix
- `SubStageEnforcer.validatePermission` 如何改用 PermissionMatrix
- 如何保持向后兼容（PermissionMatrix 初始化时加载 SUBSTAGE_RULES）

### 4. 测试设计

测试文件结构和关键测试用例。

---

## Output Document

完成后请在 `inbox/inbox-results/` 创建回复文档，包含：

- 完成状态 (SUCCESS/FAILED)
- 详细设计文档路径
- 关键设计决策说明

---

## Acceptance Criteria

- [ ] 详细设计文档创建: `docs/design/detailed-design-v7.5.0.md`
- [ ] 所有类型定义完整
- [ ] 所有类和方法签名定义
- [ ] 与现有模块集成方案
- [ ] 测试设计

---

## Project Location

`~/workspace/osprojects/claw-gov/`
