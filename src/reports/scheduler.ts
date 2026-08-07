/** claw-gov v7.4.0 — Report Scheduler */
import type { ReportGenerator } from "./report-generator";
import type { ReportExporter } from "./exporter";
import type { ReportType } from "./types";
export class ReportScheduler {
  constructor(private generator: ReportGenerator, private exporter: ReportExporter) {}
  start(intervalMs: number, type: ReportType, outputDir: string): ReturnType<typeof setInterval> {
    return setInterval(() => { const r = this.generator.generate(type, { period: { from: Date.now() - intervalMs, to: Date.now() } }); this.exporter.toFile(r, outputDir, "json"); }, intervalMs);
  }
  stop(timer: ReturnType<typeof setInterval>): void { clearInterval(timer); }
}
