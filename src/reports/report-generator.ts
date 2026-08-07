/** claw-gov v7.4.0 — Report Generator */
import { AuditLog } from "../audit/audit_log";
import type { AuditReport, ReportType, ReportParams } from "./types";
import { getTemplate } from "./templates";
import { analyzeTrend } from "./trend-analyzer";
export class ReportGenerator {
  constructor(private auditLog: AuditLog) {}
  generate(type: ReportType, params: ReportParams): AuditReport {
    const template = getTemplate(type);
    const entries = this.auditLog.query({ since: params.period.from, limit: 10000 });
    const filtered = entries.filter(e => e.timestamp <= params.period.to);
    const sections = template.render(filtered, params);
    const trends = analyzeTrend(filtered, params.period);
    return { id: `report-${Date.now()}`, type, pipelineId: params.pipelineId ?? "all", period: params.period, generatedAt: Date.now(), summary: template.summary(filtered), sections, trends };
  }
}
