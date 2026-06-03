/** claw-gov H3 — Information Flow Control */
export type DataClassification = "public" | "internal" | "confidential" | "restricted";
export interface InfoFlowResult {
    allowed: boolean;
    sourceLabel: DataClassification;
    destLabel: DataClassification;
    reason?: string;
}
export declare class InfoFlowControl {
    check(source: DataClassification, destination: DataClassification): InfoFlowResult;
    classify(data: string): DataClassification;
}
