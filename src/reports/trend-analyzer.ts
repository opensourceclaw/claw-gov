/** claw-gov v7.4.0 — Trend Analyzer */
import type { AuditEntry } from "../audit/audit_log";
import type { TrendAnalysis } from "./types";
export function analyzeTrend(entries: AuditEntry[], period: { from: number; to: number }): TrendAnalysis {
  const midpoint = (period.from + period.to) / 2;
  const current = entries.filter(e => e.timestamp >= midpoint && e.timestamp <= period.to).length;
  const previous = entries.filter(e => e.timestamp >= period.from && e.timestamp < midpoint).length;
  const direction = current > previous ? "increasing" : current < previous ? "decreasing" : "stable";
  const changePercent = previous > 0 ? Math.round(((current - previous) / previous) * 100) : 0;
  return { direction, changePercent, comparison: { current, previous } };
}
