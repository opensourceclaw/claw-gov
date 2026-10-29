/** claw-gov v7.5.0 — Dynamic Permission Matrix (v7.8.0: + delegation dimension) */
import { SUBSTAGE_RULES } from "../tools/substage-enforcer/rules";
import { resolveRole, type AgentRole } from "../tools/substage-enforcer/types";
import type { PermissionRule, PermissionConfig, PermissionView, ValidationResult } from "./types";
import { DEFAULT_DELEGATION_RULES, canonicalAgentRole, isHardExcludedSpawnTarget, spawnTargetOf } from "./delegation-policy";
import * as fs from "fs";
export class PermissionMatrix {
  private rules: PermissionRule[] = [];
  private version = "7.5.0";
  constructor() { this.loadSeedRules(); }
  private loadSeedRules(): void {
    for (const s of SUBSTAGE_RULES) {
      this.rules.push({ id: s.operation, role: s.allowedExecutor, resource: `operation:${s.operation}`, action: "execute", allowed: true });
      if (s.delegationTarget && s.delegationTarget !== s.allowedExecutor) {
        this.rules.push({ id: `${s.operation}-delegate`, role: s.delegationTarget, resource: `operation:${s.operation}`, action: "execute", allowed: true });
      }
    }
    for (const rule of DEFAULT_DELEGATION_RULES) {
      this.rules.push({ ...rule, ...(rule.conditions ? { conditions: { ...rule.conditions } } : {}) });
    }
  }
  checkPermission(role: AgentRole, resource: string, action: string): { allowed: boolean; reason?: string } {
    const target = spawnTargetOf(resource);
    // Hard exclusions run before every rule, including wildcards (v7.8.0).
    if (target !== null && isHardExcludedSpawnTarget(target)) {
      return { allowed: false, reason: `Hard-excluded spawn target: ${target} (governance policy)` };
    }
    // Closed whitelist: an unknown id is denied before wildcards can match.
    if (target !== null && canonicalAgentRole(target) === null) {
      return { allowed: false, reason: `Unknown spawn target: ${target} (default-deny)` };
    }
    const normalized = target !== null ? `spawn:${target}` : resource;
    // v7.8.2 (Edith P3-1): normalize the actor face at the matrix boundary so
    // untyped hosts passing devclaw's lowercase executors are not misblocked.
    const actor = resolveRole(role);
    const match = this.rules.find(r => r.role === actor && (r.resource === resource || r.resource === normalized) && r.action === action);
    if (match) return { allowed: match.allowed };
    const wildcardMatch = this.rules.find(r => r.role === actor && r.resource === "*" && r.action === action);
    if (wildcardMatch) return { allowed: wildcardMatch.allowed };
    return { allowed: false, reason: `No rule found: ${actor} ${action} ${resource}` };
  }
  addRule(rule: PermissionRule): ValidationResult { if (this.rules.some(r => r.id === rule.id)) return { valid: false, errors: [`Duplicate rule: ${rule.id}`] }; this.rules.push(rule); return { valid: true, errors: [] }; }
  updateRule(id: string, changes: Partial<PermissionRule>): ValidationResult { const idx = this.rules.findIndex(r => r.id === id); if (idx < 0) return { valid: false, errors: [`Rule not found: ${id}`] }; this.rules[idx] = { ...this.rules[idx], ...changes }; return { valid: true, errors: [] }; }
  removeRule(id: string): void { this.rules = this.rules.filter(r => r.id !== id); }
  getView(): PermissionView { return { roles: [...new Set(this.rules.map(r => r.role))], rules: [...this.rules], escalations: [] }; }
  loadFromConfig(path: string): void { const raw = JSON.parse(fs.readFileSync(path, "utf-8")) as PermissionConfig; this.rules = raw.rules; this.version = raw.version; }
  exportConfig(): PermissionConfig { return { version: this.version, rules: [...this.rules], updatedAt: Date.now() }; }
}
