# Detailed Design: claw-gov v7.4.0 — Automated Audit Reports

**Version**: v7.4.0 | **Date**: 2026-08-07 | **Author**: Jarvis

## 1. Type Definitions

```typescript
type ReportType = "pipeline-summary" | "violation-report" | "gate-history"
interface ReportParams { pipelineId?: string; period: { from: number; to: number } }
interface ReportSection { title: string; content: string; data?: Record<string, unknown> }
interface AuditReport { id, type, pipelineId, period, generatedAt, summary, sections, trends? }
interface TrendAnalysis { direction: "increasing"|"decreasing"|"stable"; changePercent: number; comparison: { current, previous } }
```

## 2. Class Designs

- **ReportGenerator**: Uses AuditLog.query. generate(type, params) → AuditReport. 3 templates via getTemplate().
- **ReportExporter**: toMarkdown/toJSON/toFile(dir, format). Uses fs module.
- **ReportScheduler**: start(intervalMs, type, dir) → timer; stop(timer). Wraps ReportGenerator + ReportExporter.
- **Templates**: 3 ReportTemplate objects with summary() + render(). getTemplate(type) returns matching template.
- **Trend Analyzer**: Splits period at midpoint, compares counts, returns TrendAnalysis.

## 3. Integration

- Reuses AuditLog.query(since, limit) for entry retrieval
- FlowVisualizer gate history data via existing public API
- src/index.ts exports: ReportGenerator, ReportExporter, ReportScheduler + types

## 4. Tests

5 test files (40 tests): template generation, trend analysis, MD/JSON export, scheduler lifecycle, file I/O.
