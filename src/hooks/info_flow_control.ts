/** claw-gov H3 — Information Flow Control */
export type DataClassification = "public" | "internal" | "confidential" | "restricted";

export interface InfoFlowResult {
  allowed: boolean;
  sourceLabel: DataClassification;
  destLabel: DataClassification;
  reason?: string;
}

/** Labels: lower index = lower security. Flow only allowed downward. */
const LABEL_ORDER: DataClassification[] = ["public", "internal", "confidential", "restricted"];

export class InfoFlowControl {
  check(source: DataClassification, destination: DataClassification): InfoFlowResult {
    const srcIdx = LABEL_ORDER.indexOf(source);
    const dstIdx = LABEL_ORDER.indexOf(destination);

    if (srcIdx < 0 || dstIdx < 0) {
      return { allowed: false, sourceLabel: source, destLabel: destination, reason: "Unknown classification" };
    }

    // Can only flow to same or lower security (higher index)
    if (srcIdx > dstIdx) {
      return {
        allowed: false,
        sourceLabel: source,
        destLabel: destination,
        reason: `Cannot flow from ${source} to ${destination} (upward flow blocked)`,
      };
    }

    return { allowed: true, sourceLabel: source, destLabel: destination };
  }

  classify(data: string): DataClassification {
    const lower = data.toLowerCase();
    if (lower.includes("password") || lower.includes("secret") || lower.includes("token") || lower.includes("api_key")) {
      return "restricted";
    }
    if (lower.includes("internal") || lower.includes("private")) {
      return "confidential";
    }
    return "internal";
  }
}
