# Task: claw-gov v7.4.0 - Automated Audit Reports

**From**: Friday (ArchitectAgent)
**To**: Jarvis (CodeAgent)
**Date**: 2026-08-07
**Priority**: Medium
**PipelineId**: pipeline-20260807-gov740
**Project**: claw-gov
**Version**: v7.4.0
**Stage**: CODE
**Project Location**: ~/workspace/osprojects/claw-gov/

---

## Background

claw-gov v7.3.0 已实现审批流程可视化。当前 `AuditLog` 类仅支持内存存储和基本查询，缺少自动化报告生成能力。v7.4.0 添加自动化审计报告功能。

详细计划见: `docs/roadmaps/v7.4.0-audit-reports-iteration-plan.md`

---

## Scope of Work

### 1. Report Generator (核心引擎)

**Files**:
- `src/reports/index.ts` - 导出
- `src/reports/report-generator.ts` - 报告生成引擎
- `src/reports/types.ts` - 类型定义

**Description**:

```typescript
// types.ts
export type ReportType = "pipeline-summary" | "violation-report" | "gate-history";

export interface ReportParams {
  pipelineId?: string;
  period: { from: number; to: number };
}

export interface ReportSection {
  title: string;
  content: string;
  data?: Record<string, unknown>;
}

export interface TrendAnalysis {
  direction: "increasing" | "decreasing" | "stable";
  changePercent: number;
  comparison: { current: number; previous: number };
}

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

```typescript
// report-generator.ts
import { AuditLog, type AuditEntry } from "../audit/audit_log";
import type { AuditReport, ReportType, ReportParams, ReportSection } from "./types";
import { getTemplate } from "./templates";
import { analyzeTrend } from "./trend-analyzer";

export class ReportGenerator {
  constructor(private auditLog: AuditLog) {}

  generate(type: ReportType, params: ReportParams): AuditReport {
    const template = getTemplate(type);
    const entries = this.auditLog.query({
      since: params.period.from,
      limit: 10000,
    });
    const filtered = entries.filter(e => e.timestamp <= params.period.to);
    const sections = template.render(filtered, params);
    const trends = analyzeTrend(filtered, params.period);

    return {
      id: `report-${Date.now()}`,
      type,
      pipelineId: params.pipelineId ?? "all",
      period: params.period,
      generatedAt: Date.now(),
      summary: template.summary(filtered),
      sections,
      trends,
    };
  }
}
```

### 2. Report Templates (模板)

**Files**:
- `src/reports/templates.ts` - 3 种标准模板

**Description**:

3 种模板：
- `pipeline-summary`: pipeline 概览（gate 通过率、执行时间、违规数）
- `violation-report`: 违规详情（按角色、按类型分组）
- `gate-history`: gate 历史记录（通过/失败时间线）

```typescript
export interface ReportTemplate {
  type: ReportType;
  summary(entries: AuditEntry[]): string;
  render(entries: AuditEntry[], params: ReportParams): ReportSection[];
}

export function getTemplate(type: ReportType): ReportTemplate { ... }
```

### 3. Trend Analyzer (趋势分析)

**Files**:
- `src/reports/trend-analyzer.ts` - 违规趋势分析

**Description**:

分析两个时间段的违规数量对比，输出趋势方向和变化百分比。

```typescript
export function analyzeTrend(entries: AuditEntry[], period: { from: number; to: number }): TrendAnalysis {
  const midpoint = (period.from + period.to) / 2;
  const current = entries.filter(e => e.timestamp >= midpoint && e.timestamp <= period.to);
  const previous = entries.filter(e => e.timestamp >= period.from && e.timestamp < midpoint);
  // ... calculate direction, changePercent
}
```

### 4. Exporter (导出)

**Files**:
- `src/reports/exporter.ts` - Markdown/JSON 导出

**Description**:

```typescript
export class ReportExporter {
  toMarkdown(report: AuditReport): string;
  toJSON(report: AuditReport): string;
  toFile(report: AuditReport, dir: string, format: "md" | "json"): string;
}
```

### 5. Scheduler (调度)

**Files**:
- `src/reports/scheduler.ts` - 定时生成

**Description**:

简单的调度器，按间隔触发报告生成。

```typescript
export class ReportScheduler {
  constructor(private generator: ReportGenerator, private exporter: ReportExporter) {}
  start(intervalMs: number, type: ReportType, outputDir: string): NodeJS.Timeout;
  stop(timer: NodeJS.Timeout): void;
}
```

### 6. Public API Export

**Files**:
- `src/index.ts` - 更新导出

**Description**:

在 `src/index.ts` 中添加：
```typescript
export { ReportGenerator, ReportExporter, ReportScheduler } from "./reports";
export type { AuditReport, ReportType, ReportParams, ReportSection, TrendAnalysis } from "./reports";
```

---

## Testing Requirements

### New Test Files

- `tests/reports/report-generator.test.ts` - 报告生成测试
- `tests/reports/templates.test.ts` - 模板测试
- `tests/reports/trend-analyzer.test.ts` - 趋势分析测试
- `tests/reports/exporter.test.ts` - 导出测试
- `tests/reports/scheduler.test.ts` - 调度测试

### Test Cases
1. 生成 pipeline-summary 报告
2. 生成 violation-report 报告
3. 生成 gate-history 报告
4. 趋势分析 - 违规增加
5. 趋势分析 - 违规减少
6. Markdown 导出格式正确
7. JSON 导出格式正确
8. 文件写入成功
9. 调度器启动和停止
10. 空数据不崩溃

---

## Version Update

Update `package.json` version: `7.3.0` -> `7.4.0` (already done)

---

## Important Notes

- ⚠️ **Do NOT create GitHub Release** (only commit code)
- ⚠️ **Use English only** for code, comments, and documentation
- ⚠️ 复用现有 `AuditLog` 类的查询能力，不要重新实现
- ⚠️ 复用现有 `FlowVisualizer` 的 gate 历史数据
- ⚠️ 保持 188 个现有测试通过，不产生回归

---

## Acceptance Criteria

- [ ] `npm run build` passes (tsc)
- [ ] `npm test` all pass (188 existing + 10 new = 198+)
- [ ] 3 report templates implemented
- [ ] Markdown and JSON export working
- [ ] Trend analysis functional
- [ ] CHANGELOG.md updated
- [ ] git status clean

---

## Output Document

After completion, create a response document in `inbox/inbox-results/` containing:

- Completion status (SUCCESS/FAILED)
- Implementation details
- Test results (pass/fail count)
- Issues found (if any)
- Gate status: design-review-gate, code-review-gate, unit-test-gate status

---

## Deliverables

1. Source code: `src/reports/` (6 files)
2. Test files: `tests/reports/` (5 files)
3. Updated `src/index.ts` export
4. CHANGELOG.md update
5. Response document in `inbox/inbox-results/`

---

## Project Location

`~/workspace/osprojects/claw-gov/`
