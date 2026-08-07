# Task: claw-gov v7.4.0 - Detailed Design (SubStage: detailed-design)

**From**: Friday (ArchitectAgent)
**To**: Jarvis (CodeAgent)
**Date**: 2026-08-07
**Priority**: Medium
**PipelineId**: pipeline-20260807-gov740
**Project**: claw-gov
**Version**: v7.4.0
**Stage**: CODE
**SubStage**: detailed-design
**Project Location**: ~/workspace/osprojects/claw-gov/

---

## Background

claw-gov v7.4.0 添加自动化审计报告功能。PLAN Stage 已完成（plan-approval-gate passed）。现在进入 CODE Stage 的第一个 SubStage: detailed-design。

Friday 已在 PLAN Stage 定义了概要设计（模块划分、接口定义）。Jarvis 需要创建详细设计文档，包含类定义、方法签名、数据结构、算法实现。

---

## Friday 的概要设计 (PLAN Stage 输出)

### 模块划分

```
src/reports/
  ├── index.ts              # 导出
  ├── types.ts               # 类型定义
  ├── report-generator.ts    # 报告生成引擎
  ├── templates.ts           # 报告模板
  ├── trend-analyzer.ts      # 趋势分析
  ├── exporter.ts            # 多格式导出
  └── scheduler.ts           # 定时生成
```

### 接口定义

```typescript
export type ReportType = "pipeline-summary" | "violation-report" | "gate-history";

export interface AuditReport {
  id: string;
  type: ReportType;
  pipelineId: string;
  period: { from: number; to: number };
  generatedAt: number;
  summary: string;
  sections: ReportSection[];
  trends?: TrendAnalysis;
}
```

---

## Task

请创建详细设计文档 `docs/design/detailed-design-v7.4.0.md`，包含：

### 1. 完整类型定义

所有 interface、type 的完整定义，包括每个字段的类型和用途。

### 2. 类设计

每个类的完整定义：
- `ReportGenerator` - 构造函数参数、公共方法签名、私有方法
- `ReportExporter` - 方法签名、文件写入逻辑
- `ReportScheduler` - 调度逻辑、定时器管理
- 模板和趋势分析器的设计

### 3. 方法签名

每个方法的完整签名，包括参数类型和返回类型。

### 4. 数据结构

报告的内部数据结构，包括模板渲染流程。

### 5. 与现有模块的集成

- 如何复用 `AuditLog` 的查询能力
- 如何复用 `FlowVisualizer` 的 gate 历史
- 如何更新 `src/index.ts` 的导出

### 6. 测试设计

测试文件结构和关键测试用例。

---

## Output Document

完成后请在 `inbox/inbox-results/` 创建回复文档，包含：

- 完成状态 (SUCCESS/FAILED)
- 详细设计文档路径
- 关键设计决策说明

---

## Acceptance Criteria

- [ ] 详细设计文档创建: `docs/design/detailed-design-v7.4.0.md`
- [ ] 所有类型定义完整
- [ ] 所有类和方法签名定义
- [ ] 与现有模块集成方案
- [ ] 测试设计

---

## Project Location

`~/workspace/osprojects/claw-gov/`
