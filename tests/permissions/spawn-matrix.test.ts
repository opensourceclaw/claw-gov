/** claw-gov v7.8.0 — delegation rule surface + existing-rule zero drift. */
import { describe, it, expect } from "vitest";
import { PermissionMatrix } from "../../src/permissions/permission-matrix";
import { SUBSTAGE_RULES } from "../../src/tools/substage-enforcer/rules";
import { resolveRole } from "../../src/tools/substage-enforcer/types";
import { evaluateSpawn } from "../../src/interceptors/spawn-interceptor";
import {
  DELEGATION_ACTION,
  DELEGATION_BOUNDARY,
  DEFAULT_DELEGATION_RULES,
  GOVERNANCE_HARD_EXCLUDE_SPAWN_TARGETS,
  spawnTargetOf,
} from "../../src/permissions/delegation-policy";

function legacyRules() {
  const rules: Array<{ id: string; role: string; resource: string; action: string; allowed: boolean }> = [];
  for (const rule of SUBSTAGE_RULES) {
    rules.push({
      id: rule.operation,
      role: rule.allowedExecutor,
      resource: `operation:${rule.operation}`,
      action: "execute",
      allowed: true,
    });
    if (rule.delegationTarget && rule.delegationTarget !== rule.allowedExecutor) {
      rules.push({
        id: `${rule.operation}-delegate`,
        role: rule.delegationTarget,
        resource: `operation:${rule.operation}`,
        action: "execute",
        allowed: true,
      });
    }
  }
  return rules;
}

describe("delegation rule surface", () => {
  it("seeds exactly the two delegation rules and nothing else", () => {
    const spawnRules = new PermissionMatrix().getView().rules.filter((rule) => rule.resource.startsWith("spawn:"));
    expect(spawnRules).toEqual(
      DEFAULT_DELEGATION_RULES.map((rule) => ({ ...rule, conditions: { ...rule.conditions } }))
    );
    expect(spawnRules.map((rule) => rule.resource)).toEqual(["spawn:CodeAgent", "spawn:TestAgent"]);
    expect(spawnRules.every((rule) => rule.action === DELEGATION_ACTION)).toBe(true);
  });

  it("writes the inbox bypass boundary into every seeded rule", () => {
    for (const rule of DEFAULT_DELEGATION_RULES) {
      expect(rule.conditions?.boundary).toBe(DELEGATION_BOUNDARY);
      expect(rule.conditions?.inboxBypass).toBe(true);
    }
  });

  it("hard-exclusion table is the governance-critical set", () => {
    expect(GOVERNANCE_HARD_EXCLUDE_SPAWN_TARGETS).toEqual([
      "ArchitectAgent",
      "ProductOwner",
      "Releaser",
      "System",
    ]);
  });

  it("spawn resources normalize aliases; non-spawn resources are untouched", () => {
    expect(spawnTargetOf("spawn:Jarvis")).toBe("CodeAgent");
    expect(spawnTargetOf("spawn:Peter")).toBe("ProductOwner");
    expect(spawnTargetOf("operation:implementation")).toBeNull();
    expect(spawnTargetOf("spawn:")).toBeNull();
  });

  it("lowercase/uppercase executor aliases resolve to canonical roles (Edith F1)", () => {
    expect(resolveRole("friday")).toBe("ArchitectAgent");
    expect(resolveRole("FRIDAY")).toBe("ArchitectAgent");
    expect(resolveRole("Friday")).toBe("ArchitectAgent");
    expect(resolveRole("jarvis")).toBe("CodeAgent");
    expect(resolveRole("test")).toBe("TestAgent");
    expect(resolveRole("peter")).toBe("ProductOwner");
    expect(resolveRole("karen")).toBe("Releaser");
    expect(resolveRole("ARCHITECTAGENT")).toBe("ArchitectAgent");
    expect(resolveRole("mystery")).toBe("mystery");
    expect(resolveRole("  mystery  ")).toBe("mystery");
  });

  it("spawn gate accepts the devclaw lowercase face; hard exclusions still fire", () => {
    expect(evaluateSpawn("friday", "jarvis")).toMatchObject({
      allowed: true,
      actor: "ArchitectAgent",
      target: "CodeAgent",
    });
    expect(evaluateSpawn("friday", "Jarvis").allowed).toBe(true);
    expect(evaluateSpawn("Friday", "test").allowed).toBe(true);
    expect(evaluateSpawn("Friday", "karen")).toMatchObject({ allowed: false, hardExcluded: true });
    expect(evaluateSpawn("ArchitectAgent", "peter")).toMatchObject({
      allowed: false,
      hardExcluded: true,
    });
    const matrix = new PermissionMatrix();
    expect(matrix.checkPermission("ArchitectAgent", "spawn:jarvis", "spawn").allowed).toBe(true);
    expect(matrix.checkPermission("ArchitectAgent", "spawn:test", "spawn").allowed).toBe(true);
    // v7.8.2 (Edith P3-1): the matrix itself normalizes the actor face.
    expect(matrix.checkPermission("friday", "spawn:jarvis", "spawn").allowed).toBe(true);
    expect(matrix.checkPermission("jarvis", "operation:detailed-design", "execute").allowed).toBe(true);
    expect(matrix.checkPermission("friday", "operation:implementation", "execute")).toMatchObject({
      allowed: false,
      reason: expect.stringContaining("ArchitectAgent"),
    });
  });
});

describe("existing file/tool rules — zero drift", () => {
  it("seeded legacy rules are byte-identical to the SUBSTAGE_RULES projection", () => {
    const matrix = new PermissionMatrix();
    const legacy = matrix.getView().rules.filter((rule) => !rule.resource.startsWith("spawn:"));
    expect(legacy).toEqual(legacyRules());
  });

  it("every legacy rule still evaluates to its original decision", () => {
    const matrix = new PermissionMatrix();
    for (const rule of legacyRules()) {
      expect(matrix.checkPermission(rule.role as never, rule.resource, rule.action)).toEqual({
        allowed: rule.allowed,
      });
    }
    // Frozen public version string (v7.5.0) must not drift with the package bump.
    expect(matrix.exportConfig().version).toBe("7.5.0");
  });

  it("hard exclusions apply inside checkPermission, including alias resources", () => {
    const matrix = new PermissionMatrix();
    expect(matrix.checkPermission("ArchitectAgent", "spawn:Jarvis", "spawn").allowed).toBe(true);
    expect(matrix.checkPermission("ArchitectAgent", "spawn:Peter", "spawn")).toMatchObject({
      allowed: false,
    });
    expect(matrix.checkPermission("ArchitectAgent", "spawn:ProductOwner", "spawn").reason).toContain(
      "Hard-excluded"
    );
    expect(matrix.checkPermission("CodeAgent", "spawn:CodeAgent", "spawn").allowed).toBe(false);
  });

  it("wildcards cannot revive a hard-excluded or unknown target", () => {
    const matrix = new PermissionMatrix();
    matrix.addRule({
      id: "wildcard-all",
      role: "ArchitectAgent",
      resource: "*",
      action: "spawn",
      allowed: true,
    });
    expect(matrix.checkPermission("ArchitectAgent", "spawn:Releaser", "spawn").allowed).toBe(false);
    expect(matrix.checkPermission("ArchitectAgent", "spawn:DeployAgent", "spawn").allowed).toBe(false);
    expect(matrix.checkPermission("ArchitectAgent", "spawn:DeployAgent", "spawn").reason).toContain(
      "Unknown spawn target"
    );
    expect(matrix.checkPermission("ArchitectAgent", "spawn:CodeAgent", "spawn").allowed).toBe(true);
  });
});
