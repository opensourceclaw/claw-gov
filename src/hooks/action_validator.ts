/** claw-gov H2 — Action Validation */
export interface ActionValidationResult {
  valid: boolean;
  action: string;
  reason?: string;
}

const DESTRUCTIVE_ACTIONS = ["delete", "remove", "destroy", "drop", "truncate"];
const SENSITIVE_PATHS = ["/etc/", "/var/", "/sys/", "~/.ssh", "~/.aws"];

export class ActionValidator {
  validate(action: string, params: Record<string, unknown> = {}): ActionValidationResult {
    const lower = action.toLowerCase();

    // Block destructive actions on sensitive paths
    if (DESTRUCTIVE_ACTIONS.some((a) => lower.includes(a))) {
      const path = (params.path as string) ?? (params.target as string) ?? "";
      if (SENSITIVE_PATHS.some((p) => path.includes(p))) {
        return { valid: false, action, reason: `Destructive action "${action}" on sensitive path: ${path}` };
      }
      return { valid: true, action, reason: "Destructive action on non-sensitive path — allowed" };
    }

    // Allow network on standard ports
    if (lower.includes("curl") || lower.includes("wget") || lower.includes("fetch")) {
      const url = (params.url as string) ?? "";
      if (url.includes("localhost") || url.includes("127.0.0.1")) {
        return { valid: false, action, reason: "Network requests to localhost blocked" };
      }
    }

    return { valid: true, action };
  }
}
