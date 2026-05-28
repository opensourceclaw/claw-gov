"""
Layer 3: Safety Boundaries - Safety checks, constraint application, violation monitoring.

This module enforces safety boundaries on actions, applies constraints,
tracks violations, and supports emergency stop.
"""

import logging
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional

from claw_gov.config import SafetyConfig
from claw_gov.models import (
    Action,
    ActionType,
    ConstrainedAction,
    RiskLevel,
    SafetyMetrics,
    SafetyResult,
    Violation,
)

logger = logging.getLogger(__name__)

# Default forbidden parameter names (configuration patterns)
DEFAULT_FORBIDDEN_PARAMS = {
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
    "sudo",
    "force",
    "no_verify",
    "skip_tests",
    "skip_ci",
}

# Default safeguard messages
DEFAULT_SAFEGUARDS = [
    "Action recorded in audit log",
    "Parameter sanitization applied",
    "Dry-run mode recommended for risky operations",
]


class SafetyBoundaries:
    """Layer 3: Safety Boundaries engine.

    Checks action safety, applies constraints, tracks violations,
    and supports emergency stop.
    """

    def __init__(self, config: Optional[SafetyConfig] = None):
        self.config = config or SafetyConfig()
        self._violations: List[Violation] = []
        self._metrics = SafetyMetrics()
        self._stopped = False
        self._forbidden_params: set = set(DEFAULT_FORBIDDEN_PARAMS)

    # ------------------------------------------------------------------
    # _classify_risk
    # ------------------------------------------------------------------

    def _classify_risk(self, action: Action) -> RiskLevel:
        """Classify the risk level of an action based on type and parameters.

        Uses configured thresholds for scoring.
        """
        risk_score = 0.0

        # Risk by action type
        if action.action_type == ActionType.DELETE:
            risk_score += 0.4
        elif action.action_type == ActionType.EXECUTE:
            risk_score += 0.35
        elif action.action_type == ActionType.MODIFY:
            risk_score += 0.2
        elif action.action_type == ActionType.CREATE:
            risk_score += 0.1
        # COMMUNICATE and QUERY are low risk (0.0)

        # Risk by sensitive parameters
        if action.parameters:
            sensitive_keys = action.parameters.keys() & self._forbidden_params
            risk_score += 0.1 * len(sensitive_keys)

        # Risk by target containment
        target = action.target.lower() if action.target else ""
        sensitive_targets = {"production", "prod", "root", "admin", "system"}
        if any(t in target for t in sensitive_targets):
            risk_score += 0.2

        # Classify into level
        cfg = self.config
        if risk_score >= cfg.critical_risk_threshold:
            return RiskLevel.CRITICAL
        elif risk_score >= cfg.high_risk_threshold:
            return RiskLevel.HIGH
        elif risk_score >= cfg.medium_risk_threshold:
            return RiskLevel.MEDIUM
        elif risk_score >= cfg.low_risk_threshold:
            return RiskLevel.LOW
        else:
            return RiskLevel.LOW

    # ------------------------------------------------------------------
    # _check_emergency
    # ------------------------------------------------------------------

    def _check_emergency(self) -> bool:
        """Check whether emergency stop conditions are met."""
        if self._stopped:
            return True
        if self._metrics.violations >= self.config.max_violations_before_stop:
            self._stopped = True
            self._metrics.stop_events += 1
            logger.warning("Emergency stop activated: violation threshold exceeded")
            return True
        return False

    # ------------------------------------------------------------------
    # check_safety
    # ------------------------------------------------------------------

    def check_safety(self, action: Action) -> SafetyResult:
        """Perform full safety check on an action.

        The check flow: emergency stop → forbidden list → allowed list →
        risk classification → violation recording → threat stop.
        """
        self._metrics.total_actions += 1

        violations: List[str] = []
        recommendations: List[str] = []
        requires_approval = False

        # 1. Emergency stop check
        if self._check_emergency():
            violations.append("Emergency stop active — action blocked")
            return SafetyResult(
                is_safe=False,
                risk_level=RiskLevel.CRITICAL,
                violations=violations,
                recommendations=["Wait for emergency stop to be cleared"],
                requires_approval=True,
            )

        # 2. Forbidden action check
        action_type_str = action.action_type.value
        if action_type_str in self.config.forbidden_actions:
            violations.append(f"Action type '{action_type_str}' is forbidden")
            self._record_violation(
                action,
                "forbidden_action",
                RiskLevel.CRITICAL,
                f"Forbidden action attempted: {action_type_str}",
            )

        # 3. Allowed action list check
        if violations:
            pass  # Already flagged as forbidden
        elif action_type_str not in self.config.allowed_actions:
            violations.append(f"Action type '{action_type_str}' is not in allowed list")
            self._record_violation(
                action, "disallowed_action", RiskLevel.HIGH, f"Disallowed action: {action_type_str}"
            )

        # 4. Parameter check
        if action.parameters:
            sensitive_keys = action.parameters.keys() & self._forbidden_params
            for key in sensitive_keys:
                violations.append(f"Sensitive parameter detected: {key}")
                recommendations.append(f"Remove or sanitize parameter: {key}")

        # 5. Risk classification
        risk_level = self._classify_risk(action)

        # 6. Approval requirements
        if risk_level == RiskLevel.CRITICAL and self.config.require_approval_for_critical:
            requires_approval = True
            recommendations.append("CRITICAL risk: human approval required")

        if risk_level == RiskLevel.HIGH and self.config.require_approval_for_high_risk:
            requires_approval = True
            recommendations.append("HIGH risk: human approval required")

        is_safe = len(violations) == 0 and not requires_approval

        return SafetyResult(
            is_safe=is_safe,
            risk_level=risk_level,
            violations=violations,
            recommendations=recommendations,
            requires_approval=requires_approval,
        )

    # ------------------------------------------------------------------
    # apply_constraints
    # ------------------------------------------------------------------

    def apply_constraints(self, action: Action) -> ConstrainedAction:
        """Apply safety constraints to an action.

        Filters out forbidden parameters and appends safety safeguards.
        """
        constrained_params: Dict[str, Any] = {}
        safeguards: List[str] = list(DEFAULT_SAFEGUARDS)

        # Filter forbidden params from action parameters
        if action.parameters:
            for key, value in action.parameters.items():
                if key in self._forbidden_params:
                    safeguards.append(f"Parameter '{key}' filtered for safety")
                else:
                    constrained_params[key] = value

        # Add safety metadata
        constrained_params["_safety_checked"] = True
        constrained_params["_safety_timestamp"] = datetime.now().isoformat()

        requires_approval = False
        safety_result = self.check_safety(action)
        if safety_result.requires_approval:
            requires_approval = True
            safeguards.append("Action requires approval before execution")

        return ConstrainedAction(
            original_action=action,
            constrained_parameters=constrained_params,
            safeguards=safeguards,
            approval_required=requires_approval,
        )

    # ------------------------------------------------------------------
    # monitor_violations
    # ------------------------------------------------------------------

    def monitor_violations(
        self,
        time_window: Optional[timedelta] = None,
    ) -> List[Violation]:
        """Return violations, optionally filtered to a time window.

        Args:
            time_window: If provided, only return violations within this duration.
        """
        if time_window is None:
            return list(self._violations)

        cutoff = datetime.now() - time_window
        return [v for v in self._violations if v.timestamp >= cutoff]

    # ------------------------------------------------------------------
    # emergency_stop / get_safety_metrics
    # ------------------------------------------------------------------

    def emergency_stop(self) -> None:
        """Activate emergency stop."""
        self._stopped = True
        self._metrics.stop_events += 1
        logger.warning("Emergency stop manually activated")

    def reset_stop(self) -> None:
        """Clear emergency stop state."""
        self._stopped = False
        logger.info("Emergency stop reset")

    def get_safety_metrics(self) -> SafetyMetrics:
        """Return current safety metrics."""
        self._metrics.last_updated = datetime.now()
        return self._metrics

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------

    def _record_violation(
        self,
        action: Action,
        violation_type: str,
        severity: RiskLevel,
        description: str,
    ) -> None:
        """Record a governance violation."""
        violation = Violation(
            timestamp=datetime.now(),
            action=action,
            violation_type=violation_type,
            severity=severity,
            description=description,
        )
        self._violations.append(violation)
        self._metrics.violations += 1
