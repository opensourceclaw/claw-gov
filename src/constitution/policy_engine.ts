/** claw-gov Constitution — Declarative Policy Engine */
export interface ConstitutionRule {
  id: string;
  name: string;
  description: string;
  severity: "info" | "warning" | "error" | "critical";
  condition: string;
  action: "allow" | "deny" | "warn" | "require_approval";
}

export interface Constitution {
  name: string;
  version: string;
  rules: ConstitutionRule[];
}

export interface ValidationResult {
  valid: boolean;
  violations: { rule: ConstitutionRule; detail: string }[];
  warnings: { rule: ConstitutionRule; detail: string }[];
}

/** Parse YAML-like constitution string */
export function parseConstitution(yaml: string): Constitution {
  const lines = yaml.split("\n").filter((l) => l.trim() && !l.trim().startsWith("#"));
  const result: Constitution = { name: "unnamed", version: "1.0", rules: [] };
  let inRule = false;

  for (const line of lines) {
    const trimmed = line.trim();

    // Top-level fields
    if (!inRule && trimmed.startsWith("name:")) {
      result.name = trimmed.split(":")[1].trim();
      continue;
    }
    if (!inRule && trimmed.startsWith("version:")) {
      result.version = trimmed.split(":")[1].trim();
      continue;
    }

    // Rule entries
    if (trimmed.startsWith("- id:")) {
      inRule = true;
      result.rules.push({ id: trimmed.split(":")[1].trim(), name: "", description: "", severity: "warning", condition: "", action: "deny" });
    } else if (inRule && trimmed.startsWith("name:")) {
      result.rules[result.rules.length - 1].name = trimmed.split(":")[1].trim();
    } else if (inRule && trimmed.startsWith("description:")) {
      result.rules[result.rules.length - 1].description = trimmed.split(":")[1].trim();
    } else if (inRule && trimmed.startsWith("severity:")) {
      result.rules[result.rules.length - 1].severity = trimmed.split(":")[1].trim() as ConstitutionRule["severity"];
    } else if (inRule && trimmed.startsWith("condition:")) {
      result.rules[result.rules.length - 1].condition = trimmed.split(":").slice(1).join(":").trim();
    } else if (inRule && trimmed.startsWith("action:")) {
      result.rules[result.rules.length - 1].action = trimmed.split(":")[1].trim() as ConstitutionRule["action"];
    }
  }

  return result;
}

export class RuleValidator {
  validate(constitution: Constitution, context: Record<string, unknown>): ValidationResult {
    const violations: { rule: ConstitutionRule; detail: string }[] = [];
    const warnings: { rule: ConstitutionRule; detail: string }[] = [];

    for (const rule of constitution.rules) {
      const result = this.evaluateRule(rule, context);
      if (result === false) {
        if (rule.severity === "critical" || rule.severity === "error") {
          violations.push({ rule, detail: `Rule "${rule.name}" violated: ${rule.description}` });
        } else {
          warnings.push({ rule, detail: `Rule "${rule.name}" triggered: ${rule.description}` });
        }
      }
    }

    return { valid: violations.length === 0, violations, warnings };
  }

  private evaluateRule(rule: ConstitutionRule, ctx: Record<string, unknown>): boolean {
    try {
      // Simple rule evaluation: check context values against condition patterns
      if (rule.condition.includes("has_tokens >")) {
        const threshold = parseInt(rule.condition.split(">")[1].trim());
        return (ctx.tokenCount as number ?? 0) <= threshold;
      }
      if (rule.condition.includes("has_files >")) {
        const threshold = parseInt(rule.condition.split(">")[1].trim());
        return (ctx.fileCount as number ?? 0) <= threshold;
      }
      if (rule.condition.includes("contains_secret")) {
        return !hasSecret(ctx);
      }
      if (rule.condition.includes("is_production")) {
        return ctx.environment !== "production";
      }
      return true; // Unknown condition → pass
    } catch {
      return true;
    }
  }
}

function hasSecret(ctx: Record<string, unknown>): boolean {
  const text = JSON.stringify(ctx).toLowerCase();
  // Check for actual secret values, not just field names containing these words
  const patterns = [
    /"password"\s*:\s*"[^"]+"/,
    /"secret"\s*:\s*"[^"]+"/,
    /"token"\s*:\s*"[^"]+"/,
    /"api_key"\s*:\s*"[^"]+"/,
    /"private_key"\s*:\s*"[^"]+"/,
  ];
  return patterns.some((p) => p.test(text));
}
