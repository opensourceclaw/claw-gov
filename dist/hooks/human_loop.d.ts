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
export declare class HumanLoop {
    private pending;
    private history;
    private idCounter;
    /** Check if action requires human approval */
    check(action: string, description: string): HumanLoopResult;
    /** Approve a pending request */
    approve(requestId: string, approver: string): HumanLoopRequest | null;
    /** Reject a pending request */
    reject(requestId: string, approver: string): HumanLoopRequest | null;
    get pendingCount(): number;
    getPending(): HumanLoopRequest[];
    getHistory(limit?: number): HumanLoopRequest[];
    reset(): void;
}
