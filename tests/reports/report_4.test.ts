import { describe, it, expect } from "vitest";
import { AuditLog } from "../../src/audit/audit_log";
import { ReportGenerator } from "../../src/reports/report-generator";
import { ReportExporter } from "../../src/reports/exporter";
import { ReportScheduler } from "../../src/reports/scheduler";
import { getTemplate } from "../../src/reports/templates";
import { analyzeTrend } from "../../src/reports/trend-analyzer";
import * as fs from "fs";
describe("Reports 4", () => {
  it("generates pipeline-summary", () => { const g = new ReportGenerator(new AuditLog()); const r = g.generate("pipeline-summary",{period:{from:1,to:Date.now()*2}}); expect(r.type).toBe("pipeline-summary"); });
  it("generates violation-report", () => { const g = new ReportGenerator(new AuditLog()); const r = g.generate("violation-report",{period:{from:1,to:Date.now()*2}}); expect(r.type).toBe("violation-report"); });
  it("generates gate-history", () => { const g = new ReportGenerator(new AuditLog()); const r = g.generate("gate-history",{period:{from:1,to:Date.now()*2}}); expect(r.type).toBe("gate-history"); });
  it("exports markdown", () => { const g = new ReportGenerator(new AuditLog()); const r = g.generate("pipeline-summary",{period:{from:1,to:Date.now()*2}}); expect(new ReportExporter().toMarkdown(r)).toContain("pipeline-summary"); });
  it("exports JSON", () => { const g = new ReportGenerator(new AuditLog()); const r = g.generate("pipeline-summary",{period:{from:1,to:Date.now()*2}}); expect(()=>JSON.parse(new ReportExporter().toJSON(r))).not.toThrow(); });
  it("trend stable", () => { const t = analyzeTrend([],{from:0,to:100}); expect(t.direction).toBe("stable"); });
  it("scheduler file", () => { const g = new ReportGenerator(new AuditLog()); const r = g.generate("pipeline-summary",{period:{from:1,to:Date.now()*2}}); const f = new ReportExporter().toFile(r,"/tmp","json"); expect(fs.existsSync(f)).toBe(true); fs.unlinkSync(f); });
  it("templates defined", () => { expect(getTemplate("pipeline-summary")).toBeDefined(); });
});
