# T43: 阶段 2 权限矩阵收敛 — devclaw PermissionMatrix + claw-gov SubStageEnforcer 统一

**Author**: Friday (ArchitectAgent)
**Date**: 2026-08-21 09:50
**Type**: 架构设计 / 治理收敛（P1）
**Priority**: P1
**Context**: gov→devclaw 收口阶段 2

## 现状分析

两个项目各有一套权限模型，相互独立：

### devclaw（主项目）
- **角色模型**：5 个 canonical Role（Architect/Coder/Tester/Releaser/Owner），ADR-008 定义
- **权限矩阵**：`src/permissions/PermissionMatrix.ts`，~40 条 FILE_PERMISSIONS + 26 条 TOOL_PERMISSIONS
- **粒度**：文件路径正则 + 操作（write/edit/read/execute）
- **默认行为**：default-deny（无匹配规则 → 拒绝）
- **运行时**：RoleInterceptor 引用，在 devclaw 的 hook 中生效

### claw-gov（治理组件）
- **角色模型**：5 个 AgentRole（ArchitectAgent/CodeAgent/TestAgent/ProductOwner/System），有 ROLE_ALIASES 映射（Friday→ArchitectAgent 等）
- **权限矩阵**：`src/permissions/permission-matrix.ts`，~10 条规则（基于 SUBSTAGE_RULES 自动生成）
- **粒度**：子阶段操作（operation:xxx），无文件路径粒度
- **默认行为**：default-deny
- **运行时**：GovernancePlugin + SubStageEnforcer

### 核心差异

| 维度 | devclaw | claw-gov |
|------|---------|----------|
| 角色名 | Architect/Coder/Tester/Releaser/Owner | ArchitectAgent/CodeAgent/TestAgent/ProductOwner/System |
| 粒度 | 文件路径 + 工具 | 子阶段操作 |
| 规则数 | ~66 | ~10 |
| 消费者 | RoleInterceptor（hook） | GovernancePlugin（Capability API） |
| 用途 | 运行时工具/文件 gate | 治理管道 + 子阶段执行权限 |

**关键问题**：两套矩阵解决的是**不同层面的问题**，不是简单合并。

- devclaw 的矩阵是**运行时操作级**（谁能改哪个文件、谁能调哪个工具）
- claw-gov 的矩阵是**治理管道级**（哪个阶段由谁执行、需要什么前置条件）

## 收敛方案

不是简单合并两个矩阵，而是**建立分层关系**：

### 分层架构

```
┌─────────────────────────────────────────┐
│  devclaw PermissionMatrix (运行时)       │
│  - 工具权限 (TOOL_PERMISSIONS)          │
│  - 文件权限 (FILE_PERMISSIONS)           │
│  - 默认行为: default-deny               │
│  - 位置: devclaw/src/permissions/       │
├─────────────────────────────────────────┤
│  claw-gov SubStageEnforcer (流程)       │
│  - 子阶段执行权限 (SUBSTAGE_RULES)      │
│  - 门禁条件 (requiresGate)              │
│  - 前置条件 (requiresSubStage)          │
│  - 位置: claw-gov/src/tools/           │
└─────────────────────────────────────────┘
```

两层解决不同问题，**不需要合并为一个矩阵**。收敛的目标是：

1. **角色名统一**：claw-gov 的 AgentRole（ArchitectAgent/CodeAgent/…）与 devclaw 的 canonical Role（Architect/Coder/…）保持一致（已有 ROLE_ALIASES 桥接，基本够用）
2. **SubStage 权限可委托给 devclaw 矩阵**：claw-gov 的 SubStageEnforcer 只负责流程门禁（requiresGate/requiresSubStage），**执行权限校验委托给 devclaw 的 PermissionMatrix**（通过 GovernancePlugin 回调）
3. **单一配置源**：两个矩阵的规则定义从同一个配置文件加载（如 `devclaw.json` 或 `.devclaw/permission-config.json`），避免双源漂移

## 任务

### T43a：角色名对齐（claw-gov 侧，低风险）

claw-gov 的 AgentRole 类型增加 "Releaser" 和 "Owner"（当前只有 ProductOwner 作为 Owner 的别名，缺少 Releaser）：

```typescript
// claw-gov/src/tools/substage-enforcer/types.ts
export type AgentRole = "ArchitectAgent" | "CodeAgent" | "TestAgent" | "ProductOwner" | "Releaser" | "System";
```

同时更新 ROLE_ALIASES 加 Karen→Releaser 映射。

### T43b：claw-gov PermissionMatrix 委托 devclaw 矩阵（架构设计，后续）

claw-gov 的 PermissionMatrix 当前只包含 SUBSTAGE_RULES 生成的规则。改为：
- 保留 SUBSTAGE_RULES 作为流程门禁定义
- 执行权限（checkPermission）通过 GovernancePlugin 回调 devclaw 的 PermissionMatrix

**这是深改，需要设计回调接口，本次只列方案，不改代码。**

### T43c：SubStageEnforcer 删 PermissionMatrix 独立实例（清理，后续）

当前 claw-gov 的 PermissionMatrix 和 SubStageEnforcer 是独立实例。SubStageEnforcer 自身的权限校验（validatePermission）可以直接用 SUBSTAGE_RULES，不需要通过 PermissionMatrix 中转。删除中间层。

## 验收标准

- [ ] claw-gov 的 AgentRole 类型包含 Releaser（与 devclaw ADR-008 对齐）
- [ ] ROLE_ALIASES 包含 Karen→Releaser
- [ ] claw-gov 不改 src 逻辑（只改类型定义 + 别名）
- [ ] claw-gov npm test 236/236 全绿

## 约束

- 本次只做 T43a（类型对齐），T43b/c 是架构设计后续任务
- 不改 devclaw 代码
- 遵循三权分立

## 参考

- gov→devclaw 收口方案：`plans/2026-08-21-gov-to-devclaw-plan.md`
- devclaw PermissionMatrix：`devclaw/src/permissions/PermissionMatrix.ts`
- devclaw role.ts：`devclaw/src/permissions/role.ts`（ADR-008 canonical Role）
- claw-gov SUBSTAGE_RULES：`claw-gov/src/tools/substage-enforcer/rules.ts`