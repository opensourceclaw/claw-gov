"""
Unit tests for Layer 4: Learning Governance.
"""


from claw_gov.config import LearningGovernanceConfig
from claw_gov.learning_governance import LearningGovernance
from claw_gov.models import (
    FeedbackRecord,
    LearningAdjustment,
    LearningState,
)

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def make_feedback(**overrides) -> FeedbackRecord:
    """Factory to build FeedbackRecord with sensible defaults."""
    defaults = {
        "action": "test_action",
        "reward": 0.5,
    }
    defaults.update(overrides)
    return FeedbackRecord(**defaults)


# ---------------------------------------------------------------------------
# Test LearningGovernance
# ---------------------------------------------------------------------------


class TestLearningGovernance:
    """Tests for LearningGovernance L4 engine."""

    def setup_method(self):
        self.l4 = LearningGovernance()

    # -- set_learning_rate ------------------------------------------------

    def test_set_learning_rate(self):
        self.l4.set_learning_rate(0.05)
        state = self.l4.get_learning_metrics()
        assert state.current_rate == 0.05

    def test_set_learning_rate_clamps_to_max(self):
        self.l4.set_learning_rate(999.0)
        state = self.l4.get_learning_metrics()
        assert state.current_rate == self.l4.config.max_learning_rate

    def test_set_learning_rate_clamps_to_min(self):
        self.l4.set_learning_rate(-0.1)
        state = self.l4.get_learning_metrics()
        assert state.current_rate == self.l4.config.min_learning_rate

    # -- guide_direction --------------------------------------------------

    def test_guide_direction_strong_positive_maintains(self):
        feedback = make_feedback(reward=0.8)
        adjustment = self.l4.guide_direction(feedback)
        assert adjustment.direction == "maintain"
        assert adjustment.rate_adjustment == 0.0

    def test_guide_direction_positive_increases(self):
        feedback = make_feedback(reward=0.3)
        adjustment = self.l4.guide_direction(feedback)
        assert adjustment.direction == "increase"
        assert adjustment.rate_adjustment > 0

    def test_guide_direction_slightly_negative_decreases(self):
        feedback = make_feedback(reward=-0.3)
        adjustment = self.l4.guide_direction(feedback)
        assert adjustment.direction == "decrease"
        assert adjustment.rate_adjustment < 0

    def test_guide_direction_strong_negative_decreases(self):
        feedback = make_feedback(reward=-0.8)
        adjustment = self.l4.guide_direction(feedback)
        assert adjustment.direction == "decrease"
        assert adjustment.rate_adjustment < 0

    def test_guide_direction_updates_state(self):
        initial_updates = self.l4.get_learning_metrics().total_updates

        feedback = make_feedback(reward=0.3)
        self.l4.guide_direction(feedback)
        state = self.l4.get_learning_metrics()
        assert state.total_updates > initial_updates

    def test_guide_direction_updates_convergence(self):
        for _ in range(10):
            self.l4.guide_direction(make_feedback(reward=0.9))
        state = self.l4.get_learning_metrics()
        assert 0.0 <= state.convergence_score <= 1.0

    def test_guide_direction_returns_adjustment_with_reason(self):
        feedback = make_feedback(reward=0.6)
        adjustment = self.l4.guide_direction(feedback)
        assert isinstance(adjustment, LearningAdjustment)
        assert len(adjustment.reason) > 0

    # -- validate_learning ------------------------------------------------

    def test_validate_learning_default_state(self):
        assert self.l4.validate_learning() is True

    def test_validate_learning_rate_too_high(self):
        state = LearningState(current_rate=999.0)
        assert self.l4.validate_learning(state) is False

    def test_validate_learning_rate_too_low(self):
        state = LearningState(current_rate=-0.1)
        assert self.l4.validate_learning(state) is False

    def test_validate_learning_convergence_out_of_range(self):
        state = LearningState(current_rate=0.01, convergence_score=1.5)
        assert self.l4.validate_learning(state) is False

    def test_validate_learning_momentum_out_of_range(self):
        state = LearningState(current_rate=0.01, momentum=-2.0)
        assert self.l4.validate_learning(state) is False

    def test_validate_learning_accepts_none(self):
        assert self.l4.validate_learning(None) is True

    # -- get_learning_metrics ---------------------------------------------

    def test_get_learning_metrics_returns_state(self):
        state = self.l4.get_learning_metrics()
        assert isinstance(state, LearningState)
        assert state.current_rate == 0.01
        assert state.total_updates == 0

    def test_get_learning_metrics_after_updates(self):
        for _ in range(5):
            self.l4.guide_direction(make_feedback(reward=0.4))
        state = self.l4.get_learning_metrics()
        assert state.total_updates == 5
        assert state.current_rate >= self.l4.config.min_learning_rate

    # -- custom config ----------------------------------------------------

    def test_custom_learning_rate_config(self):
        config = LearningGovernanceConfig(
            base_learning_rate=0.05,
            max_learning_rate=0.2,
            min_learning_rate=0.0001,
        )
        l4 = LearningGovernance(config=config)
        state = l4.get_learning_metrics()
        assert state.current_rate == 0.05
        l4.set_learning_rate(0.3)
        assert l4.get_learning_metrics().current_rate == 0.2

    # -- edge cases -------------------------------------------------------

    def test_feedback_reward_zero(self):
        # reward=0.0 is NOT > 0, so it falls to the "slightly negative" branch
        feedback = make_feedback(reward=0.0)
        adjustment = self.l4.guide_direction(feedback)
        assert adjustment.direction == "decrease"

    def test_feedback_reward_exactly_0_5(self):
        feedback = make_feedback(reward=0.5)
        adjustment = self.l4.guide_direction(feedback)
        # 0.5 is NOT > 0.5, so falls to positive branch
        assert adjustment.direction == "increase"

    def test_multiple_feedbacks_converge(self):
        for _ in range(20):
            self.l4.guide_direction(make_feedback(reward=0.2))
        state = self.l4.get_learning_metrics()
        assert state.total_updates == 20
        assert 0.0 <= state.convergence_score <= 1.0
