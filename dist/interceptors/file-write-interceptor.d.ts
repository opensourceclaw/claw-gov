/** claw-gov v6.1.0 — File Write Interceptor */
import { type WriteInterceptResult, type ViolationLog } from "./types";
import type { AgentRole } from "../tools/substage-enforcer/types";
export declare class FileWriteInterceptor {
    private violations;
    intercept(filePath: string, writer: AgentRole): WriteInterceptResult;
    getViolations(): ViolationLog[];
    getViolationCount(): number;
    reset(): void;
}
