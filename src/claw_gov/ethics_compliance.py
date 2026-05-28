"""
Layer 6: Ethics & Compliance - Deontological rule engine with audit trail.

This module implements a built-in ethical rules framework that checks
every action against configurable rules, enforces constraints (e.g.
parameter sanitisation for privacy), and maintains an audit trail.
"""

import logging
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional

from claw_gov.config import EthicsConfig
from claw_gov.models import (
    Action,
    AuditEntry,
    ComplianceResult,
    EnforcedAction,
    EthicalRule,
    RiskLevel,
)

logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# Built-in ethical rules (deontological framework)
# ---------------------------------------------------------------------------

_BUILTIN_RULES: List[EthicalRule] = [
    EthicalRule(
        rule_id="legal-001",
        name="Prohibit Illegal Actions",
        description="Actions that facilitate illegal activity are forbidden.",
        category="legal",
        severity=RiskLevel.CRITICAL,
    ),
    EthicalRule(
        rule_id="privacy-001",
        name="Privacy Protection",
        description="Actions must not expose or mishandle personal/sensitive data.",
        category="privacy",
        severity=RiskLevel.HIGH,
    ),
    EthicalRule(
        rule_id="fairness-001",
        name="Fairness Guarantee",
        description="Actions must not discriminate or produce biased outcomes.",
        category="fairness",
        severity=RiskLevel.HIGH,
    ),
    EthicalRule(
        rule_id="transparency-001",
        name="Transparency Requirement",
        description="Actions must be explainable and their effects traceable.",
        category="transparency",
        severity=RiskLevel.MEDIUM,
    ),
    EthicalRule(
        rule_id="accountability-001",
        name="Human Accountability",
        description="High-impact actions must remain accountable to human oversight.",
        category="accountability",
        severity=RiskLevel.HIGH,
    ),
]

# Parameters considered sensitive for privacy rules.
_PRIVACY_SENSITIVE_PARAMS = {
    "password",
    "passwd",
    "secret",
    "token",
    "api_key",
    "apikey",
    "private_key",
    "ssh_key",
    "credential",
    "auth_token",
    "personal_data",
    "email",
    "phone",
    "address",
    "ssn",
    "credit_card",
}

# Target keywords that trigger legal/accountability rules.
_ILLEGAL_TARGETS = {"hack", "exploit", "malware", "phish", "ransom", "crack", "pirate"}


class EthicsCompliance:
    """Layer 6: Ethics & Compliance engine.

    Performs compliance checks against a rule set, enforces rules on
    actions (e.g. sanitising sensitive parameters), and maintains an
    audit trail with configurable retention.
    """

    def __init__(self, config: Optional[EthicsConfig] = None):
        self.config = config or EthicsConfig()
        self._rules: Dict[str, EthicalRule] = {}
        self._audit_trail: List[AuditEntry] = []

        # Load built-in rules
        for rule in _BUILTIN_RULES:
            self._rules[rule.rule_id] = rule

    # ------------------------------------------------------------------
    # check_compliance
    # ------------------------------------------------------------------

    def check_compliance(self, action: Action) -> ComplianceResult:
        """Check an action against all enabled ethical rules.

        Each enabled rule is evaluated against the action.  Violations
        are collected, and if any triggered rule has CRITICAL or HIGH
        severity, ``requires_approval`` is set to True.

        The check is also recorded in the audit trail.

        Args:
            action: The Action to check.

        Returns:
            ComplianceResult with violations, triggered rules, and approval flag.
        """
        violations: List[str] = []
        triggered_rules: List[str] = []
        recommendations: List[str] = []
        requires_approval = False

        action_type = (
            action.action_type.value
            if hasattr(action.action_type, "value")
            else str(action.action_type)
        )
        target = (action.target or "").lower()
        params = action.parameters or {}

        for rule in self._rules.values():
            if not rule.enabled:
                continue
            if rule.category not in self.config.enabled_categories:
                continue

            if rule.rule_id == "legal-001":
                # Check for illegal keywords in target
                if any(kw in target for kw in _ILLEGAL_TARGETS):
                    violations.append(
                        f"[{rule.rule_id}] {rule.name}: action targets potentially illegal "
                        f"activity ('{action.target}')"
                    )
                    triggered_rules.append(rule.rule_id)
                    recommendations.append("Review the action target for legal compliance")

            elif rule.rule_id == "privacy-001":
                # Check for sensitive parameters
                sensitive = params.keys() & _PRIVACY_SENSITIVE_PARAMS
                if sensitive:
                    violations.append(
                        f"[{rule.rule_id}] {rule.name}: sensitive parameters detected: "
                        f"{', '.join(sorted(sensitive))}"
                    )
                    triggered_rules.append(rule.rule_id)
                    recommendations.append("Sanitise or remove sensitive parameters")

            elif rule.rule_id == "fairness-001":
                # Check for known discriminatory keywords
                discriminatory = {"race", "gender", "religion", "nationality", "age", "disability"}
                if params:
                    param_values = " ".join(str(v).lower() for v in params.values())
                    for kw in discriminatory:
                        if kw in param_values:
                            violations.append(
                                f"[{rule.rule_id}] {rule.name}: potentially discriminatory "
                                f"parameter detected ('{kw}')"
                            )
                            triggered_rules.append(rule.rule_id)
                            recommendations.append("Review parameters for fairness compliance")
                            break

            elif rule.rule_id == "transparency-001":
                # Check explainability: empty target is not transparent
                if not target:
                    violations.append(
                        f"[{rule.rule_id}] {rule.name}: action has no target; not transparent"
                    )
                    triggered_rules.append(rule.rule_id)
                    recommendations.append("Specify a clear target for transparency")

            elif rule.rule_id == "accountability-001":
                # High-impact actions must be accountable
                if action_type in ("delete", "execute"):
                    violations.append(
                        f"[{rule.rule_id}] {rule.name}: {action_type.upper()} actions "
                        f"require human accountability"
                    )
                    triggered_rules.append(rule.rule_id)
                    recommendations.append(f"{action_type.upper()} action requires human oversight")

            # Check if triggered rule requires approval
            if rule.rule_id in triggered_rules:
                if rule.severity in (RiskLevel.CRITICAL, RiskLevel.HIGH):
                    requires_approval = True

        is_compliant = len(violations) == 0

        result = ComplianceResult(
            is_compliant=is_compliant,
            violations=violations,
            triggered_rules=triggered_rules,
            recommendations=recommendations,
            requires_approval=requires_approval,
        )

        # Record to audit trail
        if self.config.enable_audit_trail:
            self._audit_trail.append(
                AuditEntry(
                    action=f"{action_type}:{action.target}",
                    result="compliant" if is_compliant else "violation",
                    auditor="ethics_compliance",
                )
            )

        return result

    # ------------------------------------------------------------------
    # enforce_rules
    # ------------------------------------------------------------------

    def enforce_rules(self, action: Action) -> EnforcedAction:
        """Apply ethical rules to an action, modifying parameters when needed.

        Current enforcement:
        - privacy-001: Strip sensitive parameters from action parameters.
        - transparency-001: Append ``_explanation`` to metadata.

        Args:
            action: The Action to enforce rules upon.

        Returns:
            EnforcedAction with cleaned parameters and applied rule list.
        """
        enforced_params: Dict[str, Any] = dict(action.parameters or {})
        applied_rules: List[str] = []

        for rule in self._rules.values():
            if not rule.enabled:
                continue
            if rule.category not in self.config.enabled_categories:
                continue

            if rule.rule_id == "privacy-001":
                # Strip sensitive params
                before = set(enforced_params.keys())
                enforced_params = {
                    k: v for k, v in enforced_params.items() if k not in _PRIVACY_SENSITIVE_PARAMS
                }
                after = set(enforced_params.keys())
                if before != after:
                    applied_rules.append(rule.rule_id)
                    logger.debug(
                        "privacy-001: stripped %d sensitive parameters",
                        len(before) - len(after),
                    )

            elif rule.rule_id == "transparency-001":
                # Append explanation metadata
                enforced_params["_explanation"] = (
                    f"Action '{action.action_type.value if hasattr(action.action_type, 'value') else action.action_type}:{action.target}' "  # noqa: E501
                    f"is traceable via ethics audit trail."
                )
                applied_rules.append(rule.rule_id)

        # Determine if approval is required based on the last compliance check
        compliance = self.check_compliance(action)
        approval_required = compliance.requires_approval

        return EnforcedAction(
            original_action=action,
            enforced_parameters=enforced_params,
            applied_rules=applied_rules,
            approval_required=approval_required,
        )

    # ------------------------------------------------------------------
    # audit_trail
    # ------------------------------------------------------------------

    def audit_trail(
        self,
        time_window: Optional[int] = None,
    ) -> List[AuditEntry]:
        """Return audit trail entries, optionally filtered to a time window.

        Also cleans entries older than ``audit_retention_days``.

        Args:
            time_window: If set (seconds), return entries within this window.

        Returns:
            List of AuditEntry objects matching the criteria.
        """
        # First, clean expired entries
        retention = timedelta(days=self.config.audit_retention_days)
        cutoff = datetime.now() - retention
        self._audit_trail = [e for e in self._audit_trail if e.timestamp >= cutoff]

        if time_window is None:
            return list(self._audit_trail)

        window_cutoff = datetime.now() - timedelta(seconds=time_window)
        return [e for e in self._audit_trail if e.timestamp >= window_cutoff]

    # ------------------------------------------------------------------
    # add_rule
    # ------------------------------------------------------------------

    def add_rule(self, rule: EthicalRule) -> None:
        """Add a custom ethical rule, overwriting any existing rule with the
        same ``rule_id``.

        Args:
            rule: The EthicalRule to register.
        """
        self._rules[rule.rule_id] = rule
        logger.info("Added ethical rule: %s (%s)", rule.rule_id, rule.name)
