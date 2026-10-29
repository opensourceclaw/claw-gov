/** claw-gov Audit — Audit Log & Infrastructure */
export interface AuditEntry {
  id: string;
  timestamp: number;
  action: string;
  agent: string;
  sessionId: string;
  outcome: "success" | "failure" | "blocked";
  details: string;
  metadata: Record<string, unknown>;
}

let auditIdCounter = 0;

export class AuditLog {
  private entries: AuditEntry[] = [];
  private maxEntries = 10000;

  record(params: Omit<AuditEntry, "id" | "timestamp">): AuditEntry {
    const entry: AuditEntry = {
      id: `audit-${++auditIdCounter}`,
      timestamp: Date.now(),
      ...params,
    };
    this.entries.push(entry);
    if (this.entries.length > this.maxEntries) {
      this.entries = this.entries.slice(-this.maxEntries);
    }
    return entry;
  }

  query(filters: {
    action?: string;
    agent?: string;
    outcome?: AuditEntry["outcome"];
    since?: number;
    limit?: number;
  } = {}): AuditEntry[] {
    let results = this.entries;

    if (filters.action) results = results.filter((e) => e.action === filters.action);
    if (filters.agent) results = results.filter((e) => e.agent === filters.agent);
    if (filters.outcome) results = results.filter((e) => e.outcome === filters.outcome);
    if (filters.since != null) results = results.filter((e) => e.timestamp >= filters.since!);

    return results.slice(-(filters.limit ?? 50));
  }

  getStats(): {
    total: number;
    blocked: number;
    failures: number;
    topActions: Array<{ action: string; count: number }>;
  } {
    const actionCounts = new Map<string, number>();
    let blocked = 0;
    let failures = 0;

    for (const e of this.entries) {
      if (e.outcome === "blocked") blocked++;
      if (e.outcome === "failure") failures++;
      actionCounts.set(e.action, (actionCounts.get(e.action) ?? 0) + 1);
    }

    const topActions = [...actionCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([action, count]) => ({ action, count }));

    return { total: this.entries.length, blocked, failures, topActions };
  }

  reset(): void { this.entries = []; }

  get length(): number { return this.entries.length; }
}
