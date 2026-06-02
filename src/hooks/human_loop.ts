/** claw-gov H4 — Human-in-the-Loop */
export type ApprovalStatus = "approved" | "rejected" | "pending";

export interface HumanLoopRequest {
  id: string;
  action: string;
  risk: "low" | "medium" | "high" | "critical";
  description: string;
  timestamp: number;
  status: ApprovalStatus;
  approver?: string;
}

export interface HumanLoopResult {
  requiresApproval: boolean;
  request?: HumanLoopRequest;
  reason?: string;
}

const HIGH_RISK_ACTIONS = [
  "deploy",
  "publish",
  "release",
  "grant",
  "revoke",
  "transfer",
];

const CRITICAL_RISK_ACTIONS = [
  "delete_production",
  "drop_database",
  "revoke_admin",
  "transfer_ownership",
];

export class HumanLoop {
  private pending: HumanLoopRequest[] = [];
  private history: HumanLoopRequest[] = [];
  private idCounter = 0;

  /** Check if action requires human approval */
  check(action: string, description: string): HumanLoopResult {
    const lower = action.toLowerCase();
    let risk: HumanLoopRequest["risk"] | null = null;

    if (CRITICAL_RISK_ACTIONS.some((a) => lower.includes(a))) {
      risk = "critical";
    } else if (HIGH_RISK_ACTIONS.some((a) => lower.includes(a))) {
      risk = "high";
    }

    if (risk) {
      const request: HumanLoopRequest = {
        id: `hlr-${++this.idCounter}-${Date.now()}`,
        action,
        risk,
        description,
        timestamp: Date.now(),
        status: "pending",
      };
      this.pending.push(request);
      return { requiresApproval: true, request, reason: `${risk} risk action requires approval` };
    }

    return { requiresApproval: false };
  }

  /** Approve a pending request */
  approve(requestId: string, approver: string): HumanLoopRequest | null {
    const req = this.pending.find((r) => r.id === requestId);
    if (!req) return null;
    req.status = "approved";
    req.approver = approver;
    this.pending = this.pending.filter((r) => r.id !== requestId);
    this.history.push(req);
    return req;
  }

  /** Reject a pending request */
  reject(requestId: string, approver: string): HumanLoopRequest | null {
    const req = this.pending.find((r) => r.id === requestId);
    if (!req) return null;
    req.status = "rejected";
    req.approver = approver;
    this.pending = this.pending.filter((r) => r.id !== requestId);
    this.history.push(req);
    return req;
  }

  get pendingCount(): number { return this.pending.length; }

  getPending(): HumanLoopRequest[] { return [...this.pending]; }

  getHistory(limit = 20): HumanLoopRequest[] {
    return this.history.slice(-limit);
  }

  reset(): void { this.pending = []; this.history = []; }
}
