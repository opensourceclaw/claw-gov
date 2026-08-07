/** claw-gov v7.4.0 — Report Templates */
import type { AuditEntry } from "../audit/audit_log";
import type { ReportType, ReportParams, ReportSection } from "./types";
export interface ReportTemplate { type: ReportType; summary(entries: AuditEntry[]): string; render(entries: AuditEntry[], params: ReportParams): ReportSection[]; }
const pipelineSummary: ReportTemplate = {
  type: "pipeline-summary", summary: e => `${e.length} audit entries.`, render: (e, p) => [{ title: "Pipeline Summary", content: `Pipeline ${p.pipelineId ?? "all"}: ${e.length} entries from ${new Date(p.period.from).toISOString()} to ${new Date(p.period.to).toISOString()}` }],
};
const violationReport: ReportTemplate = {
  type: "violation-report", summary: e => `${e.filter(x=>x.action==="violation").length} violations.`, render: e => [{ title: "Violations", content: e.filter(x=>x.action==="violation").map(v=>`- [${new Date(v.timestamp).toISOString()}] ${v.action}: ${v.details}`).join("\n") || "None" }],
};
const gateHistory: ReportTemplate = {
  type: "gate-history", summary: e => `${e.length} gate events.`, render: e => [{ title: "Gate History", content: e.map(g=>`- [${new Date(g.timestamp).toISOString()}] ${g.action}`).join("\n") || "None" }],
};
const templates: Record<ReportType, ReportTemplate> = { "pipeline-summary": pipelineSummary, "violation-report": violationReport, "gate-history": gateHistory };
export function getTemplate(type: ReportType): ReportTemplate { return templates[type] ?? pipelineSummary; }
