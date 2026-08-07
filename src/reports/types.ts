/** claw-gov v7.4.0 — Audit Report Types */
export type ReportType = "pipeline-summary" | "violation-report" | "gate-history";
export interface ReportParams { pipelineId?: string; period: { from: number; to: number }; }
export interface ReportSection { title: string; content: string; data?: Record<string, unknown>; }
export interface TrendAnalysis { direction: "increasing" | "decreasing" | "stable"; changePercent: number; comparison: { current: number; previous: number }; }
export interface AuditReport { id: string; type: ReportType; pipelineId: string; period: { from: number; to: number }; generatedAt: number; summary: string; sections: ReportSection[]; trends?: TrendAnalysis; }
