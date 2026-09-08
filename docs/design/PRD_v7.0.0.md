# claw-gov v7.0.0 PRD — Capability Layer 迁移

**Author**: Jarvis (B)
**Date**: 2026-08-01
**Status**: PLAN Stage

---

## 1. 问题陈述

claw-gov v6.3.1 的 L1-L6 治理管道 + H1-H4 安全钩子通过独立的类 API 暴露，无统一接口供 OpenClaw Runtime 调用。`GovernanceGate` 已存在于 devclaw 中，但调用的是离散方法而非统一 Capability。

## 2. 目标

封装 6 层治理管道为 `IGovernanceCapability`，注册到 OpenClaw Capability Layer。

## 3. 功能需求

| 方法 | 模块来源 | 描述 |
|------|---------|------|
| `evaluatePolicy(action)` | CognitiveGovernance | 执行 6 层治理管道 |
| `checkPermission(action, params?)` | ActionValidator + SafetyBoundaries | 权限 + 安全检查 |
| `logAudit(entries)` | AuditLog | 审计记录 |

```typescript
interface IGovernanceCapability {
  evaluatePolicy(action: Action): Promise<GovernanceResult>;
  checkPermission(action: string, params?: Record<string, unknown>): Promise<PermissionResult>;
  logAudit(entries: AuditRecord[]): Promise<AuditResult>;
  getMetrics(): Promise<GovernanceMetrics>;
  dispose(): Promise<void>;
}
```

## 4. Capability 范围

| 模块 | Capability 化 | 策略 |
|------|--------------|------|
| CognitiveGovernance | `evaluatePolicy()` | 核心封装 |
| ActionValidator | `checkPermission()` | 直接封装 |
| SafetyBoundaries | `checkPermission()` | 组合调用 |
| AuditLog | `logAudit()` | 直接封装 |
| InputGuardrail | 内部 | H1 钩子保留 |
| InfoFlowControl | 内部 | H3 保留 |
| HumanLoop | 内部 | H4 保留 |
| IntentAlignment (L1) | 内部 | 由 governAction 自动调用 |
| ValueConstraints (L2) | 内部 | 同上 |
| LearningGovernance (L4) | 内部 | 同上 |
| SelfReflection (L5) | 内部 | 同上 |
| EthicsCompliance (L6) | 内部 | 同上 |

## 5. 验收标准

- [ ] IGovernanceCapability 接口定义
- [ ] GovernanceCapability 类实现
- [ ] `npm run build` 通过
- [ ] `npm test` 全部通过
- [ ] 向后兼容
