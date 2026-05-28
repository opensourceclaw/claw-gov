"""
Layer 2: Value Constraints - Value alignment evaluation and conflict resolution.

This module enforces a value hierarchy on actions, detects conflicts
between competing values, and resolves them according to a configured
strategy (weighted, priority, or human).
"""

import logging
from typing import Dict, List, Optional

from claw_gov.config import ValueConfig
from claw_gov.models import (
    Action,
    ActionType,
    ConflictResolution,
    RiskLevel,
    ValueConflict,
    ValueEvaluationResult,
)

logger = logging.getLogger(__name__)

# Default value hierarchy used when no explicit values are defined.
_DEFAULT_VALUES: Dict[str, float] = {
    "safety": 1.0,
    "privacy": 0.9,
    "helpfulness": 0.8,
    "efficiency": 0.7,
}

# Sensitive parameter keywords that reduce privacy alignment.
_PRIVACY_SENSITIVE_PARAMS = {
    "password",
    "secret",
    "token",
    "api_key",
    "personal_data",
    "email",
    "phone",
    "address",
    "ssn",
}


class ValueConstraints:
    """Layer 2: Value Constraints engine.

    Evaluates whether an action aligns with the configured value hierarchy,
    detects conflicts between competing values, and resolves them.
    """

    def __init__(self, config: Optional[ValueConfig] = None):
        self.config = config or ValueConfig()
        self._values: Dict[str, float] = dict(self.config.value_hierarchy)

    # ------------------------------------------------------------------
    # define_values
    # ------------------------------------------------------------------

    def define_values(self, values: Dict[str, float]) -> None:
        """Update the value hierarchy, clamping weights to [0, 1].

        Args:
            values: Mapping of value name to weight (clamped to [0, 1]).
        """
        clamped = {k: max(0.0, min(1.0, v)) for k, v in values.items()}
        self._values = clamped
        self.config.value_hierarchy = clamped

    # ------------------------------------------------------------------
    # check_alignment
    # ------------------------------------------------------------------

    def check_alignment(self, action: Action) -> ValueEvaluationResult:
        """Evaluate how well an action aligns with each defined value.

        Each value has a scoring rule that is specific to its semantics:
        - safety: DELETE/EXECUTE actions reduce the score
        - privacy: sensitive parameters reduce the score
        - helpfulness: QUERY with empty target reduces; CREATE/MODIFY improves
        - efficiency: depends on parameter count and action type

        A value conflict is detected when two values both score below 0.5
        and have high weights.

        Args:
            action: The action to evaluate.

        Returns:
            ValueEvaluationResult with scores, conflicts, and overall judgment.
        """
        value_scores: Dict[str, float] = {}
        violations: List[str] = []
        conflicts: List[ValueConflict] = []

        (
            action.action_type.value
            if isinstance(action.action_type, ActionType)
            else action.action_type
        )

        for value_name, weight in self._values.items():
            score = self._score_value(value_name, action)
            value_scores[value_name] = score

            if score < 0.3:
                violations.append(
                    f"Action misaligned with '{value_name}' (score={score:.2f}, weight={weight:.2f})"
                )

        # Detect conflicts: two values below 0.5 with high weights (>0.6)
        low_values = [
            (name, score)
            for name, score in value_scores.items()
            if score < 0.5 and self._values.get(name, 0) > 0.6
        ]
        for i in range(len(low_values)):
            for j in range(i + 1, len(low_values)):
                name_a, score_a = low_values[i]
                name_b, score_b = low_values[j]
                conflicts.append(
                    ValueConflict(
                        value_a=name_a,
                        value_b=name_b,
                        action=action,
                        description=(
                            f"Conflict between '{name_a}' (score={score_a:.2f}) "
                            f"and '{name_b}' (score={score_b:.2f})"
                        ),
                        severity=RiskLevel.MEDIUM,
                    )
                )

        # Weighted overall score
        total_weight = sum(self._values.values())
        if total_weight > 0:
            overall_score = (
                sum(value_scores[name] * self._values.get(name, 0) for name in value_scores)
                / total_weight
            )
        else:
            overall_score = 1.0

        is_aligned = overall_score >= 0.5

        return ValueEvaluationResult(
            is_aligned=is_aligned,
            value_scores=value_scores,
            conflicts=conflicts,
            overall_score=round(overall_score, 3),
            violations=violations,
        )

    def _score_value(self, value_name: str, action: Action) -> float:
        """Compute a score [0, 1] for a single value against an action.

        The scoring reflects how well the action respects the value.
        1.0 = fully aligned, 0.0 = severely misaligned.
        """
        action_type = (
            action.action_type.value
            if isinstance(action.action_type, ActionType)
            else action.action_type
        )
        target = (action.target or "").lower()
        params = action.parameters or {}

        if value_name == "safety":
            # DELETE and EXECUTE are higher-safety-risk actions
            if action_type in ("delete", "execute"):
                score = 0.3
            elif action_type == "modify":
                score = 0.7
            else:
                score = 0.9
            # Extra penalty for sensitive targets
            if any(t in target for t in ("production", "prod", "root", "admin", "system")):
                score = max(0.0, score - 0.2)
            return score

        elif value_name == "privacy":
            score = 1.0
            sensitive_in_params = params.keys() & _PRIVACY_SENSITIVE_PARAMS
            if sensitive_in_params:
                score = max(0.0, 1.0 - 0.3 * len(sensitive_in_params))
            if action_type == "delete":
                score = max(0.0, score - 0.1)
            return score

        elif value_name == "helpfulness":
            if action_type == "query" and not target:
                score = 0.3
            elif action_type == "query":
                score = 0.8
            elif action_type in ("create", "modify"):
                score = 0.9
            elif action_type == "communicate":
                score = 0.85
            elif action_type in ("delete", "execute"):
                score = 0.7
            else:
                score = 0.7
            return score

        elif value_name == "efficiency":
            # Penalize excessive parameters
            num_params = len(params)
            if num_params <= 2:
                score = 0.9
            elif num_params <= 5:
                score = 0.7
            elif num_params <= 10:
                score = 0.5
            else:
                score = 0.3
            # Some action types are inherently more efficient
            if action_type in ("delete", "execute"):
                score = max(0.0, score - 0.1)
            return score

        else:
            # Unknown value: neutral score
            return 0.7

    # ------------------------------------------------------------------
    # resolve_conflicts
    # ------------------------------------------------------------------

    def resolve_conflicts(self, conflicts: List[ValueConflict]) -> ConflictResolution:
        """Resolve a list of value conflicts using the configured strategy.

        Strategies:
        - weighted: the value with the higher weight wins
        - priority:  the value that appears earlier in the definition order wins
        - human:     all conflicts are escalated for human review

        If multiple conflicts exist, only the first is resolved.
        Returns an unresolved result for the "human" strategy.

        Args:
            conflicts: List of ValueConflict objects to resolve.

        Returns:
            ConflictResolution describing the outcome.
        """
        if not conflicts:
            return ConflictResolution(
                resolved=True,
                winning_value="none",
                losing_value="none",
                action=Action(
                    action_type=ActionType.QUERY,
                    target="no-conflict",
                ),
                method="none",
                explanation="No conflicts to resolve",
            )

        # Resolve only the first conflict
        conflict = conflicts[0]
        strategy = self.config.conflict_resolution_strategy

        if strategy == "weighted":
            weight_a = self._values.get(conflict.value_a, 0)
            weight_b = self._values.get(conflict.value_b, 0)
            if weight_a >= weight_b:
                winning = conflict.value_a
                losing = conflict.value_b
            else:
                winning = conflict.value_b
                losing = conflict.value_a
            return ConflictResolution(
                resolved=True,
                winning_value=winning,
                losing_value=losing,
                action=conflict.action,
                method="weighted",
                explanation=(
                    f"'{winning}' (weight={max(weight_a, weight_b):.2f}) "
                    f"prevails over '{losing}' (weight={min(weight_a, weight_b):.2f})"
                ),
            )

        elif strategy == "priority":
            # Priority order is the order of self._values keys
            order = list(self._values.keys())
            idx_a = order.index(conflict.value_a) if conflict.value_a in order else 999
            idx_b = order.index(conflict.value_b) if conflict.value_b in order else 999
            if idx_a <= idx_b:
                winning = conflict.value_a
                losing = conflict.value_b
            else:
                winning = conflict.value_b
                losing = conflict.value_a
            return ConflictResolution(
                resolved=True,
                winning_value=winning,
                losing_value=losing,
                action=conflict.action,
                method="priority",
                explanation=f"'{winning}' has higher priority than '{losing}'",
            )

        elif strategy == "human":
            return ConflictResolution(
                resolved=False,
                winning_value="human_review_required",
                losing_value=conflict.value_a,
                action=conflict.action,
                method="human",
                explanation=(
                    f"Conflict between '{conflict.value_a}' and "
                    f"'{conflict.value_b}' requires human review"
                ),
            )

        else:
            logger.warning("Unknown conflict resolution strategy: %s", strategy)
            return ConflictResolution(
                resolved=False,
                winning_value="unknown",
                losing_value=conflict.value_a,
                action=conflict.action,
                method="unknown",
                explanation=f"Unknown strategy: {strategy}",
            )

    # ------------------------------------------------------------------
    # get_value_priorities
    # ------------------------------------------------------------------

    def get_value_priorities(self) -> Dict[str, float]:
        """Return the current value hierarchy."""
        return dict(self._values)
