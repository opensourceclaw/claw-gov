# Plan Approval Gate: claw-gov v7.4.0

**PipelineId**: pipeline-20260807-gov740
**Version**: v7.4.0
**Date**: 2026-08-07
**Author**: Friday (ArchitectAgent)
**Status**: PASSED

---

## Objective

为 claw-gov 添加自动化审计报告功能：定时生成、模板化、趋势分析、多格式导出。

## Background

claw-gov v7.3.0 已实现审批流程可视化。当前审计日志（`AuditLog` 类）仅支持内存存储和基本查询，缺少：
- 自动化报告生成
- 标准化报告模板
- 违规趋势分析
- 文件导出能力

## Plan

### 模块设计

```
src/reports/
  ├── index.ts              # 导出
  ├── report-generator.ts   # 报告生成引擎
  ├── templates.ts          # 报告模板
  ├── trend-analyzer.ts     # 趋势分析
  ├── exporter.ts           # 多格式导出 (Markdown/JSON)
  └── scheduler.ts          # 定时生成调度
```

### 功能范围

1. **定时报告生成** - Cron 驱动，按 pipeline/stage 生成
2. **报告模板** - 标准模板（pipeline 摘要、违规报告、gate 历史）
3. **趋势分析** - 违规趋势（上升/下降）
4. **导出格式** - Markdown + JSON

### 接口设计

```typescript
export interface AuditReport {
  id: string;
  type: "pipeline-summary" | "violation-report" | "gate-history";
  pipelineId: string;
  period: { from: number; to: number };
  generatedAt: number;
  summary: string;
  sections: ReportSection[];
  trends?: TrendAnalysis;
}

export class ReportGenerator {
  generate(type: ReportType, params: ReportParams): AuditReport;
  schedule(cron: string, type: ReportType): void;
}

export class ReportExporter {
  toMarkdown(report: AuditReport): string;
  toJSON(report: AuditReport): string;
  toFile(report: AuditReport, path: string, format: "md" | "json"): void;
}
```

### 依赖

- 复用现有 `AuditLog` 类的查询能力
- 复用现有 `FlowVisualizer` 的 gate 历史

## Acceptance Criteria

- [ ] npm run build 通过
- [ ] npm test 全部通过（188 现有 + 10 新增）
- [ ] 报告模板覆盖 3 种类型
- [ ] Markdown 和 JSON 导出可用
- [ ] 趋势分析输出违规趋势

## Plan Document

`docs/roadmaps/v7.4.0-audit-reports-iteration-plan.md` (已存在)

---

**Approved by**: Friday (ArchitectAgent)
**Date**: 2026-08-07
