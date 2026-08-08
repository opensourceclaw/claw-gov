# Plan Approval Gate: claw-gov v7.5.0

**PipelineId**: pipeline-20260807-gov750
**Version**: v7.5.0
**Date**: 2026-08-07
**Author**: Friday (ArchitectAgent)
**Status**: PASSED

---

## Objective

为 claw-gov 添加运行时动态权限调整能力：权限热重载、权限编辑 API、变更审计、紧急提权。

## Background

claw-gov v7.4.0 添加了自动化审计报告。当前权限规则（SubStageEnforcer 的 SUBSTAGE_RULES、AgentRole 类型）是编译时硬编码的，修改权限需要改代码重新部署。v7.5.0 使权限可在运行时调整。

## Plan

### 模块设计

```
src/permissions/
  ├── index.ts              # 导出
  ├── types.ts               # 权限类型定义
  ├── permission-matrix.ts   # 权限矩阵（运行时可变）
  ├── hot-reloader.ts         # 热重载器（文件监听）
  ├── permission-editor.ts   # 权限编辑 API
  ├── change-audit.ts         # 变更审计
  └── escalation.ts           # 紧急提权
```

### 功能范围

1. **Permission Matrix** - 运行时可变的权限矩阵（替代硬编码 SUBSTAGE_RULES）
2. **Hot-Reload** - 监听权限配置文件变化，自动重载
3. **Permission Editor API** - 查看/修改角色->文件/工具权限
4. **Change Audit Trail** - 记录所有权限变更（who/when/what）
5. **Emergency Escalation** - 时间限制紧急提权，强制审计

### 接口设计

```typescript
export class PermissionMatrix {
  getRolePermissions(role: AgentRole): RolePermission;
  updateRolePermission(role: AgentRole, perm: Partial<RolePermission>): void;
  validate(role: AgentRole, action: string, resource: string): PermissionResult;
  exportConfig(): PermissionConfig;
  importConfig(config: PermissionConfig): void;
}

export class PermissionHotReloader {
  start(configPath: string, matrix: PermissionMatrix): void;
  stop(): void;
}

export class PermissionEditor {
  getView(): PermissionView;
  updateRule(ruleId: string, changes: Partial<PermissionRule>): void;
  validateBeforeApply(rule: PermissionRule): ValidationResult;
}

export class ChangeAudit {
  log(change: PermissionChange): void;
  query(filters: ChangeQuery): PermissionChange[];
}

export class EscalationManager {
  escalate(role: AgentRole, permissions: string[], durationMs: number): EscalationToken;
  revoke(token: EscalationToken): void;
  getActiveEscalations(): EscalationToken[];
}
```

### 与现有模块的集成

- 复用 `AgentRole` 类型（扩展为支持动态角色）
- `FileWriteInterceptor` 从读取静态 SUBSTAGE_RULES 改为读取 PermissionMatrix
- `SubStageEnforcer` 的 `validatePermission` 改为调用 PermissionMatrix
- 变更审计使用 `AuditLog` 记录

## Acceptance Criteria

- [ ] npm run build 通过
- [ ] npm test 全部通过（228 现有 + 10 新增）
- [ ] 权限可在运行时调整
- [ ] 变更有审计日志
- [ ] 紧急提权有时间限制

## Plan Document

`docs/roadmaps/v7.5.0-dynamic-permissions-iteration-plan.md` (已存在)

---

**Approved by**: Friday (ArchitectAgent)
**Date**: 2026-08-07
