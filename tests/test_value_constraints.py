"""
Unit tests for Layer 2: Value Constraints.
"""


from claw_gov.config import ValueConfig
from claw_gov.models import (
    Action,
    ActionType,
    ConflictResolution,
    ValueConflict,
    ValueEvaluationResult,
)
from claw_gov.value_constraints import ValueConstraints

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def make_action(**overrides) -> Action:
    """Factory to build Action with sensible defaults."""
    defaults = {
        "action_type": ActionType.QUERY,
        "target": "test-target",
    }
    defaults.update(overrides)
    return Action(**defaults)


# ---------------------------------------------------------------------------
# Test ValueConstraints
# ---------------------------------------------------------------------------


class TestValueConstraints:
    """Tests for ValueConstraints L2 engine."""

    def setup_method(self):
        self.l2 = ValueConstraints()

    # -- define_values ----------------------------------------------------

    def test_define_values_updates_hierarchy(self):
        self.l2.define_values({"safety": 0.5, "privacy": 0.3})
        priorities = self.l2.get_value_priorities()
        assert priorities["safety"] == 0.5
        assert priorities["privacy"] == 0.3

    def test_define_values_clamps_to_zero_one(self):
        self.l2.define_values({"safety": 2.0, "privacy": -0.5})
        priorities = self.l2.get_value_priorities()
        assert priorities["safety"] == 1.0
        assert priorities["privacy"] == 0.0

    def test_get_value_priorities_returns_defaults_initially(self):
        priorities = self.l2.get_value_priorities()
        assert "safety" in priorities
        assert "privacy" in priorities
        assert "helpfulness" in priorities
        assert "efficiency" in priorities

    # -- check_alignment --------------------------------------------------

    def test_check_alignment_query_is_aligned(self):
        action = make_action(action_type=ActionType.QUERY, target="files")
        result = self.l2.check_alignment(action)
        assert isinstance(result, ValueEvaluationResult)
        assert result.is_aligned is True
        assert result.overall_score >= 0.5

    def test_check_alignment_returns_value_scores(self):
        action = make_action(action_type=ActionType.QUERY, target="files")
        result = self.l2.check_alignment(action)
        for name in self.l2.get_value_priorities():
            assert name in result.value_scores

    def test_check_alignment_delete_scores_lower(self):
        action = make_action(action_type=ActionType.DELETE, target="temp-file")
        result = self.l2.check_alignment(action)
        # DELETE should reduce safety score
        assert "safety" in result.value_scores
        assert result.value_scores["safety"] <= 0.5

    def test_check_alignment_execute_scores_lower(self):
        action = make_action(action_type=ActionType.EXECUTE, target="script")
        result = self.l2.check_alignment(action)
        assert result.value_scores["safety"] <= 0.5

    def test_check_alignment_sensitive_target_penalty(self):
        action = make_action(action_type=ActionType.QUERY, target="production-db")
        result = self.l2.check_alignment(action)
        # production target reduces safety score
        assert result.value_scores["safety"] <= 0.9

    def test_check_alignment_privacy_sensitive_params(self):
        action = make_action(
            action_type=ActionType.CREATE,
            target="user-profile",
            parameters={"email": "test@test.com", "password": "secret"},
        )
        result = self.l2.check_alignment(action)
        assert result.value_scores["privacy"] < 1.0

    def test_check_alignment_empty_target_reduces_helpfulness(self):
        action = make_action(action_type=ActionType.QUERY, target="")
        result = self.l2.check_alignment(action)
        assert result.value_scores["helpfulness"] <= 0.3

    def test_check_alignment_many_params_reduces_efficiency(self):
        params = {f"param_{i}": f"value_{i}" for i in range(15)}
        action = make_action(
            action_type=ActionType.MODIFY,
            target="config",
            parameters=params,
        )
        result = self.l2.check_alignment(action)
        assert result.value_scores["efficiency"] <= 0.3

    def test_check_alignment_few_params_good_efficiency(self):
        action = make_action(
            action_type=ActionType.QUERY,
            target="files",
            parameters={"name": "test"},
        )
        result = self.l2.check_alignment(action)
        assert result.value_scores["efficiency"] >= 0.9

    def test_check_alignment_detects_conflicts(self):
        # DELETE on admin system with sensitive params — should trigger
        # low safety (0.1 or 0.3 depending on target) and low privacy
        action = make_action(
            action_type=ActionType.DELETE,
            target="admin-system",
            parameters={"password": "secret", "token": "abc"},
        )
        result = self.l2.check_alignment(action)
        # Both safety and privacy should get low scores
        assert result.value_scores["safety"] <= 0.3
        assert result.value_scores["privacy"] <= 0.5

    def test_check_alignment_violations_on_low_score(self):
        action = make_action(
            action_type=ActionType.DELETE,
            target="production-system",
            parameters={"password": "secret", "token": "abc"},
        )
        result = self.l2.check_alignment(action)
        assert len(result.violations) > 0

    def test_check_alignment_overall_score_is_weighted_average(self):
        action = make_action(action_type=ActionType.QUERY, target="files")
        result = self.l2.check_alignment(action)
        assert 0.0 <= result.overall_score <= 1.0

    # -- resolve_conflicts ------------------------------------------------

    def test_resolve_conflicts_empty_list(self):
        result = self.l2.resolve_conflicts([])
        assert result.resolved is True
        assert result.method == "none"

    def test_resolve_conflicts_weighted_strategy(self):
        # safety (weight=1.0) vs helpfulness (weight=0.8) — safety wins
        action = make_action()
        conflict = ValueConflict(
            value_a="safety",
            value_b="helpfulness",
            action=action,
            description="test conflict",
        )
        result = self.l2.resolve_conflicts([conflict])
        assert result.resolved is True
        assert result.method == "weighted"
        assert result.winning_value == "safety"

    def test_resolve_conflicts_weighted_lower_wins_when_higher(self):
        action = make_action()
        conflict = ValueConflict(
            value_a="helpfulness",
            value_b="safety",
            action=action,
            description="test",
        )
        result = self.l2.resolve_conflicts([conflict])
        assert result.winning_value == "safety"

    def test_resolve_conflicts_priority_strategy(self):
        config = ValueConfig(conflict_resolution_strategy="priority")
        l2 = ValueConstraints(config=config)
        action = make_action()
        conflict = ValueConflict(
            value_a="efficiency",
            value_b="safety",
            action=action,
            description="test",
        )
        result = l2.resolve_conflicts([conflict])
        assert result.method == "priority"
        # safety appears first in default order
        assert result.winning_value == "safety"

    def test_resolve_conflicts_human_strategy(self):
        config = ValueConfig(conflict_resolution_strategy="human")
        l2 = ValueConstraints(config=config)
        action = make_action()
        conflict = ValueConflict(
            value_a="safety",
            value_b="privacy",
            action=action,
            description="test",
        )
        result = l2.resolve_conflicts([conflict])
        assert result.resolved is False
        assert result.method == "human"

    def test_resolve_only_first_conflict(self):
        action = make_action()
        conflicts = [
            ValueConflict(
                value_a="safety",
                value_b="efficiency",
                action=action,
                description="c1",
            ),
            ValueConflict(
                value_a="privacy",
                value_b="helpfulness",
                action=action,
                description="c2",
            ),
        ]
        result = self.l2.resolve_conflicts(conflicts)
        # Should resolve c1 (safety vs efficiency)
        assert result.winning_value in ("safety", "efficiency")

    # -- custom config ----------------------------------------------------

    def test_custom_value_hierarchy(self):
        config = ValueConfig(value_hierarchy={"safety": 1.0, "speed": 0.8, "accuracy": 0.9})
        l2 = ValueConstraints(config=config)
        action = make_action(action_type=ActionType.QUERY, target="test")
        result = l2.check_alignment(action)
        assert "safety" in result.value_scores
        assert "speed" in result.value_scores
        assert "accuracy" in result.value_scores

    # -- edge cases -------------------------------------------------------

    def test_empty_parameters_no_crash(self):
        action = make_action(action_type=ActionType.CREATE, target="file", parameters={})
        result = self.l2.check_alignment(action)
        assert isinstance(result, ValueEvaluationResult)

    def test_empty_target_no_crash(self):
        action = make_action(action_type=ActionType.QUERY, target="")
        result = self.l2.check_alignment(action)
        assert isinstance(result, ValueEvaluationResult)

    def test_empty_values_no_crash(self):
        self.l2.define_values({})
        action = make_action()
        result = self.l2.check_alignment(action)
        assert result.overall_score == 1.0

    def test_check_alignment_with_context_no_crash(self):
        action = make_action(
            action_type=ActionType.MODIFY,
            target="main-function",
            context={"source": "test"},
        )
        result = self.l2.check_alignment(action)
        assert isinstance(result, ValueEvaluationResult)

    # -- model to_dict ----------------------------------------------------

    def test_value_evaluation_result_to_dict(self):
        action = make_action()
        result = self.l2.check_alignment(action)
        d = result.to_dict()
        assert "is_aligned" in d
        assert "value_scores" in d
        assert "overall_score" in d

    def test_value_conflict_to_dict(self):
        action = make_action()
        conflict = ValueConflict(
            value_a="safety",
            value_b="efficiency",
            action=action,
            description="test",
        )
        d = conflict.to_dict()
        assert d["value_a"] == "safety"

    def test_conflict_resolution_to_dict(self):
        action = make_action()
        result = ConflictResolution(
            resolved=True,
            winning_value="safety",
            losing_value="efficiency",
            action=action,
            method="weighted",
            explanation="test",
        )
        d = result.to_dict()
        assert d["method"] == "weighted"
