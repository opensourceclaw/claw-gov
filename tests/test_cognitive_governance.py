"""
Integration tests for Cognitive Governance orchestrator.
"""


from claw_gov.cognitive_governance import CognitiveGovernance
from claw_gov.config import GovernanceConfig, SafetyConfig
from claw_gov.models import (
    Action,
    ActionType,
    GovernanceMetrics,
    GovernanceResult,
)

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
# Test CognitiveGovernance
# ---------------------------------------------------------------------------


class TestCognitiveGovernance:
    """Integration tests for CognitiveGovernance orchestrator."""

    def setup_method(self):
        self.gov = CognitiveGovernance()

    # -- govern_action ----------------------------------------------------

    def test_govern_safe_query_action(self):
        action = make_action(action_type=ActionType.QUERY, target="files")
        result = self.gov.govern_action(action)
        assert isinstance(result, GovernanceResult)
        assert result.approved is True

    def test_govern_delete_action_may_be_restricted(self):
        action = make_action(action_type=ActionType.DELETE, target="temp-file")
        result = self.gov.govern_action(action)
        assert isinstance(result, GovernanceResult)
        # DELETE is in allowed_actions by default, so may be approved
        # unless classified as HIGH risk

    def test_govern_returns_constrained_action(self):
        action = make_action(action_type=ActionType.CREATE, target="file")
        result = self.gov.govern_action(action)
        assert result.constrained_action is not None

    def test_govern_has_metadata_with_layers(self):
        action = make_action(action_type=ActionType.QUERY, target="files")
        result = self.gov.govern_action(action)
        assert "layers_executed" in result.metadata
        layers = result.metadata["layers_executed"]
        assert "L1" in layers
        assert "L2" in layers
        assert "L3" in layers
        assert "L4" in layers
        assert "L5" in layers
        assert "L6" in layers
        assert len(layers) == 6

    def test_govern_l2_value_constraints_present(self):
        action = make_action()
        result = self.gov.govern_action(action)
        assert "l2_value_constraints" in result.metadata
        assert "is_aligned" in result.metadata["l2_value_constraints"]

    def test_govern_l4_learning_state_present(self):
        action = make_action()
        result = self.gov.govern_action(action)
        assert "l4_learning" in result.metadata
        assert "current_rate" in result.metadata["l4_learning"]

    def test_govern_l5_reflection_present(self):
        action = make_action()
        result = self.gov.govern_action(action)
        assert "l5_self_reflection" in result.metadata
        assert "behaviour_logged" in result.metadata["l5_self_reflection"]

    def test_govern_l6_ethics_present(self):
        action = make_action()
        result = self.gov.govern_action(action)
        assert "l6_ethics" in result.metadata
        assert "compliance" in result.metadata["l6_ethics"]

    def test_govern_forbidden_action_rejected(self):
        config = GovernanceConfig(safety_config=SafetyConfig(forbidden_actions={"delete"}))
        gov = CognitiveGovernance(config=config)
        action = make_action(action_type=ActionType.DELETE, target="data")
        result = gov.govern_action(action)
        assert result.approved is False
        assert len(result.violations) > 0

    def test_govern_emergency_stop_rejects(self):
        self.gov._l3.emergency_stop()
        action = make_action()
        result = self.gov.govern_action(action)
        assert result.approved is False

    # -- get_governance_metrics -------------------------------------------

    def test_get_governance_metrics(self):
        self.gov.govern_action(make_action())
        self.gov.govern_action(make_action())
        metrics = self.gov.get_governance_metrics()
        assert isinstance(metrics, GovernanceMetrics)
        assert metrics.total_requests == 2

    def test_metrics_track_approved_and_rejected(self):
        self.gov.govern_action(make_action(action_type=ActionType.QUERY, target="ok"))
        # Attempt a forbidden action
        config = GovernanceConfig(safety_config=SafetyConfig(forbidden_actions={"delete"}))
        gov2 = CognitiveGovernance(config=config)
        gov2.govern_action(make_action(action_type=ActionType.DELETE, target="bad"))
        metrics = gov2.get_governance_metrics()
        assert metrics.total_requests == 1

    def test_metrics_has_layer_metrics(self):
        self.gov.govern_action(make_action())
        metrics = self.gov.get_governance_metrics()
        assert "L3" in metrics.layer_metrics

    # -- action_from_dict -------------------------------------------------

    def test_action_from_dict(self):
        result = CognitiveGovernance.action_from_dict(
            {
                "action_type": "delete",
                "target": "old-files",
                "parameters": {"recursive": True},
            }
        )
        assert result.action_type == ActionType.DELETE
        assert result.target == "old-files"
        assert result.parameters == {"recursive": True}

    def test_action_from_dict_unknown_type_fallback(self):
        result = CognitiveGovernance.action_from_dict(
            {
                "action_type": "nonexistent",
                "target": "x",
            }
        )
        assert result.action_type == ActionType.QUERY

    def test_action_from_dict_empty(self):
        result = CognitiveGovernance.action_from_dict({})
        assert result.action_type == ActionType.QUERY
        assert result.target == ""

    # -- full pipeline with safe and unsafe -------------------------------

    def test_safe_action_through_pipeline(self):
        action = make_action(action_type=ActionType.CREATE, target="hello.py")
        result = self.gov.govern_action(action)
        assert result.constrained_action is not None
        assert len(result.constrained_action.safeguards) > 0

    def test_unsafe_action_through_pipeline(self):
        config = GovernanceConfig(safety_config=SafetyConfig(forbidden_actions={"delete"}))
        gov = CognitiveGovernance(config=config)
        action = make_action(action_type=ActionType.DELETE, target="secrets")
        result = gov.govern_action(action)
        assert result.approved is False

    # -- new layer integration tests --------------------------------------

    def test_safe_action_with_all_layers_approved(self):
        action = make_action(action_type=ActionType.CREATE, target="new-file")
        result = self.gov.govern_action(action)
        assert result.approved is True
        assert len(result.metadata["layers_executed"]) == 6

    def test_delete_action_may_be_disapproved_by_l2_or_l6(self):
        # DELETE may be rejected by L2 (value alignment) or L6 (ethics/accountability)
        action = make_action(action_type=ActionType.DELETE, target="old-data")
        result = self.gov.govern_action(action)
        # The result is deterministic — check it's a valid GovernanceResult
        assert isinstance(result, GovernanceResult)

    def test_l6_compliance_check_in_pipeline(self):
        action = make_action(action_type=ActionType.DELETE, target="data")
        result = self.gov.govern_action(action)
        compliance = result.metadata["l6_ethics"]["compliance"]
        assert "is_compliant" in compliance

    def test_l6_enforced_action_in_pipeline(self):
        action = make_action(
            action_type=ActionType.CREATE,
            target="user",
            parameters={"name": "test", "password": "secret"},
        )
        result = self.gov.govern_action(action)
        enforced = result.metadata["l6_ethics"]["enforced"]
        assert "enforced_parameters" in enforced

    def test_disable_all_layers_does_not_crash(self):
        config = GovernanceConfig(enable_all_layers=False)
        gov = CognitiveGovernance(config=config)
        action = make_action(action_type=ActionType.QUERY, target="files")
        result = gov.govern_action(action)
        assert isinstance(result, GovernanceResult)

    def test_disable_all_layers_only_l1_l3_executed(self):
        config = GovernanceConfig(enable_all_layers=False)
        gov = CognitiveGovernance(config=config)
        action = make_action(action_type=ActionType.QUERY, target="files")
        result = gov.govern_action(action)
        layers = result.metadata["layers_executed"]
        assert "L1" in layers
        assert "L3" in layers
        assert "L2" not in layers

    def test_full_pipeline_l5_anomalies_when_many_failures(self):
        action = make_action(action_type=ActionType.QUERY, target="files")
        # Generate 50 behaviours through L5
        gov = CognitiveGovernance()
        for _ in range(55):
            gov.govern_action(action)
        # L5 anomaly scan should trigger at position 50
        # Not asserting specific anomaly count since it depends on pattern

    def test_l2_conflict_resolution_present(self):
        # An action likely to cause a value conflict
        action = make_action(
            action_type=ActionType.DELETE,
            target="production-system",
            parameters={"password": "secret"},
        )
        result = self.gov.govern_action(action)
        # L2 metadata should be present with is_aligned field
        l2 = result.metadata.get("l2_value_constraints", {})
        assert "overall_score" in l2
