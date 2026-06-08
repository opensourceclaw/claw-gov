import type { Action, AuditEntry, ComplianceResult, EnforcedAction, EthicalRule, ValidationResult } from "./models.js";
import type { EthicsConfig } from "./config.js";
export declare function checkEthicsCompliance(action: Action): ValidationResult;
/**
 * Layer 6: Ethics & Compliance engine.
 *
 * Performs compliance checks against a rule set, enforces rules on
 * actions (e.g. sanitising sensitive parameters), and maintains an
 * audit trail with configurable retention.
 */
export declare class EthicsCompliance {
    private config;
    private _rules;
    private _auditTrail;
    constructor(config?: EthicsConfig);
    checkCompliance(action: Action): ComplianceResult;
    enforceRules(action: Action): EnforcedAction;
    addRule(rule: EthicalRule): void;
    auditTrail(timeWindow?: number): AuditEntry[];
}
