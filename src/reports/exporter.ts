/** claw-gov v7.4.0 — Report Exporter */
import * as fs from "fs";
import * as path from "path";
import type { AuditReport } from "./types";
export class ReportExporter {
  toMarkdown(r: AuditReport): string { return `# ${r.type}\n**Pipeline**: ${r.pipelineId}\n**Period**: ${new Date(r.period.from).toISOString()} - ${new Date(r.period.to).toISOString()}\n\n${r.summary}\n\n${r.sections.map(s=>`## ${s.title}\n${s.content}`).join("\n\n")}`; }
  toJSON(r: AuditReport): string { return JSON.stringify(r, null, 2); }
  toFile(r: AuditReport, dir: string, format: "md" | "json"): string { const fp = path.join(dir, `${r.id}.${format === "md" ? "md" : "json"}`); fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(fp, format === "md" ? this.toMarkdown(r) : this.toJSON(r)); return fp; }
}
