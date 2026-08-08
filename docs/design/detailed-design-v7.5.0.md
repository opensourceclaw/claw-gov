# Detailed Design: claw-gov v7.5.0 — Runtime Dynamic Permissions

**Version**: v7.5.0 | **Date**: 2026-08-07 | **Author**: Jarvis (CodeAgent)
**PipelineId**: pipeline-20260807-gov750

---

## 1. Types (`src/permissions/types.ts`)

```typescript
export type AgentRole = "ArchitectAgent" | "CodeAgent" | "TestAgent" | "ProductOwner" | "System";
export interface PermissionRule { id: string; role: AgentRole; resource: string; action: "read"|"write"|"execute"; allowed: boolean; conditions?: Record<string,unknown>; }
export interface PermissionConfig { version: string; rules: PermissionRule[]; updatedAt: number; }
export interface PermissionChange { id: string; timestamp: number; changedBy: AgentRole; ruleId: string; field: string; oldValue: unknown; newValue: unknown; reason?: string; }
export interface EscalationToken { id: string; role: AgentRole; permissions: string[]; expiresAt: number; issuedAt: number; issuedBy: AgentRole; reason: string; }
export interface PermissionView { roles: AgentRole[]; rules: PermissionRule[]; escalations: EscalationToken[]; }
export interface ValidationResult { valid: boolean; errors: string[]; }
```

## 2. Class Designs

### PermissionMatrix (`src/permissions/permission-matrix.ts`)
- Constructor: loads initial rules from config file + existing SUBSTAGE_RULES
- `checkPermission(role, resource, action): PermissionResult` — O(1) lookup
- `addRule(rule): ValidationResult` — validate + insert
- `updateRule(id, changes): ValidationResult` — versioned update
- `removeRule(id): void`
- `getView(): PermissionView` — full snapshot
- `loadFromConfig(path): void` — JSON config loading
- `exportConfig(): PermissionConfig` — serialization

### PermissionHotReloader (`src/permissions/hot-reloader.ts`)
- `start(watchPath, matrix): void` — fs.watch on config file
- `stop(): void` — cleanup watcher
- Debounce 500ms to avoid rapid reloads

### PermissionEditor (`src/permissions/permission-editor.ts`)
- Wraps PermissionMatrix with audit tracking
- `viewPermissions(): PermissionView`
- `grantPermission(rule): ValidationResult` — log via ChangeAudit
- `revokePermission(ruleId): ValidationResult` — log via ChangeAudit
- `listRoles(): AgentRole[]`

### ChangeAudit (`src/permissions/change-audit.ts`)
- Reuses AuditLog from `src/audit/audit_log`
- `record(change): void` — append-only audit entry
- `getHistory(since?): PermissionChange[]` — query
- `revert(changeId): void` — inverse apply

### EscalationManager (`src/permissions/escalation.ts`)
- `escalate(token): ValidationResult` — time-limited elevation
- `checkExpired(): void` — cleanup expired tokens
- `getActiveEscalations(): EscalationToken[]`
- `revokeEscalation(id): void`

## 3. Integration

- **FileWriteInterceptor**: Replace static SUBSTAGE_ARTIFACT_PATTERNS with PermissionMatrix.checkPermission() calls. Filter by resource=filePath, action="write".
- **SubStageEnforcer.validatePermission**: Delegate to PermissionMatrix instead of hardcoded rules lookup. Load initial rules from existing SUBSTAGE_RULES for backward compat.
- **Backward compat**: PermissionMatrix constructor imports SUBSTAGE_RULES as seed data. Existing RuleValidator/validator.ts retained as deprecated alias.

## 4. Test Design

7 test files: permission-matrix.test.ts, hot-reloader.test.ts, permission-editor.test.ts, change-audit.test.ts, escalation.test.ts, integration-dynamic.test.ts, backward-compat.test.ts. Target: +40 tests, zero regressions.
