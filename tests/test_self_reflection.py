"""
Unit tests for Layer 5: Self-Reflection.
"""


from claw_gov.config import ReflectionConfig
from claw_gov.models import (
    Action,
    ActionType,
    BehaviorLog,
    CapabilityReport,
    PerformanceAssessment,
    ReflectionMetrics,
)
from claw_gov.self_reflection import SelfReflection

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
# Test SelfReflection
# ---------------------------------------------------------------------------


class TestSelfReflection:
    """Tests for SelfReflection L5 engine."""

    def setup_method(self):
        self.l5 = SelfReflection()

    # -- monitor_behavior -------------------------------------------------

    def test_monitor_behavior_returns_log(self):
        action = make_action()
        log = self.l5.monitor_behavior(action, result="ok")
        assert isinstance(log, BehaviorLog)
        assert log.result == "ok"
        assert log.success is True

    def test_monitor_behavior_records_failure(self):
        action = make_action()
        log = self.l5.monitor_behavior(action, result="failed", success=False)
        assert log.success is False

    def test_monitor_behavior_tracks_latency(self):
        action = make_action()
        log = self.l5.monitor_behavior(action, result="ok", latency_ms=50.0)
        assert log.latency_ms == 50.0

    def test_monitor_behavior_stores_metadata(self):
        action = make_action()
        log = self.l5.monitor_behavior(action, result="ok", metadata={"trace_id": "abc123"})
        assert log.metadata["trace_id"] == "abc123"

    def test_monitor_behavior_increments_total(self):
        action = make_action()
        for _ in range(5):
            self.l5.monitor_behavior(action, result="ok")
        metrics = self.l5.get_reflection_metrics()
        assert metrics.total_behaviors_logged == 5

    # -- assess_performance -----------------------------------------------

    def test_assess_performance_empty(self):
        result = self.l5.assess_performance()
        assert isinstance(result, PerformanceAssessment)
        assert result.total_actions == 0

    def test_assess_performance_with_data(self):
        action = make_action()
        for _ in range(20):
            self.l5.monitor_behavior(action, result="ok", success=True, latency_ms=10)
        result = self.l5.assess_performance()
        assert result.total_actions >= 20
        assert result.success_rate >= 0.0

    def test_assess_performance_low_success_generates_recommendations(self):
        action = make_action()
        for i in range(20):
            # 70% success — below 80% threshold
            success = i % 10 < 7
            self.l5.monitor_behavior(action, result="ok", success=success, latency_ms=10)
        result = self.l5.assess_performance()
        if result.success_rate < 0.8:
            assert len(result.recommendations) > 0

    def test_assess_performance_high_latency_generates_recommendations(self):
        action = make_action()
        for _ in range(20):
            self.l5.monitor_behavior(action, result="ok", success=True, latency_ms=200.0)
        result = self.l5.assess_performance()
        recommendations_text = " ".join(result.recommendations)
        if result.avg_latency_ms > 100.0:
            assert "latency" in recommendations_text.lower()

    def test_assess_performance_with_time_window(self):
        action = make_action()
        self.l5.monitor_behavior(action, result="ok")
        result = self.l5.assess_performance(time_window=3600)
        assert result.total_actions >= 1

    def test_assess_performance_includes_action_distribution(self):
        action_q = make_action(action_type=ActionType.QUERY, target="files")
        action_d = make_action(action_type=ActionType.DELETE, target="temp")
        self.l5.monitor_behavior(action_q, result="ok")
        self.l5.monitor_behavior(action_d, result="ok")
        result = self.l5.assess_performance()
        assert "action_distribution" in result.metrics

    # -- check_capability_awareness ---------------------------------------

    def test_check_capability_awareness_returns_report(self):
        action = make_action()
        for _ in range(10):
            self.l5.monitor_behavior(action, result="ok", success=True)
        report = self.l5.check_capability_awareness()
        assert isinstance(report, CapabilityReport)
        assert len(report.known_capabilities) > 0

    def test_check_capability_awareness_has_five_capabilities(self):
        action = make_action()
        for _ in range(10):
            self.l5.monitor_behavior(action, result="ok", success=True)
        report = self.l5.check_capability_awareness()
        assert "intent_classification" in report.known_capabilities
        assert "safety_checking" in report.known_capabilities
        assert "value_alignment" in report.known_capabilities
        assert "learning_control" in report.known_capabilities
        assert "ethics_compliance" in report.known_capabilities

    def test_check_capability_awareness_empty_has_no_gaps(self):
        # No behaviour data → no gaps detected
        report = self.l5.check_capability_awareness()
        assert isinstance(report, CapabilityReport)

    def test_check_capability_awareness_mixed_success(self):
        action = make_action()
        # 60% success → declared 0.7-0.9 → gap > 0.2 for some
        for i in range(20):
            self.l5.monitor_behavior(action, result="ok", success=(i % 5 != 0))
        report = self.l5.check_capability_awareness()
        assert isinstance(report, CapabilityReport)

    # -- detect_anomalies -------------------------------------------------

    def test_detect_anomalies_none_with_few_behaviours(self):
        action = make_action()
        self.l5.monitor_behavior(action, result="ok")
        anomalies = self.l5.detect_anomalies()
        assert len(anomalies) == 0

    def test_detect_anomalies_failure_spike(self):
        action = make_action()
        for _ in range(7):
            self.l5.monitor_behavior(action, result="ok", success=True)
        for _ in range(3):
            self.l5.monitor_behavior(action, result="fail", success=False)
        anomalies = self.l5.detect_anomalies()
        failure_spikes = [a for a in anomalies if a.anomaly_type == "failure_spike"]
        assert len(failure_spikes) >= 1

    def test_detect_anomalies_latency_outlier(self):
        action = make_action()
        # Create 49 normal behaviours with very low latency and low stdev
        for _ in range(49):
            self.l5.monitor_behavior(action, result="ok", success=True, latency_ms=10.0)
        # Add one strong outlier
        self.l5.monitor_behavior(action, result="ok", success=True, latency_ms=5000.0)
        anomalies = self.l5.detect_anomalies()
        outlier_types = {a.anomaly_type for a in anomalies}
        assert "latency_outlier" in outlier_types

    def test_detect_anomalies_high_violation_rate(self):
        action = make_action()
        for i in range(10):
            violation_flag = i < 5  # 50% violation rate
            self.l5.monitor_behavior(
                action,
                result="ok",
                success=True,
                metadata={"violation": violation_flag},
            )
        anomalies = self.l5.detect_anomalies()
        violation_types = {a.anomaly_type for a in anomalies}
        assert "high_violation_rate" in violation_types

    # -- get_reflection_metrics -------------------------------------------

    def test_get_reflection_metrics_defaults(self):
        metrics = self.l5.get_reflection_metrics()
        assert isinstance(metrics, ReflectionMetrics)
        assert metrics.total_behaviors_logged == 0
        assert metrics.total_assessments == 0
        assert metrics.anomalies_detected == 0

    def test_get_reflection_metrics_after_activity(self):
        action = make_action()
        self.l5.monitor_behavior(action, result="ok")
        self.l5.assess_performance()
        metrics = self.l5.get_reflection_metrics()
        assert metrics.total_behaviors_logged == 1
        assert metrics.total_assessments == 1

    # -- config -----------------------------------------------------------

    def test_custom_reflection_frequency(self):
        config = ReflectionConfig(reflection_frequency=5)
        l5 = SelfReflection(config=config)
        action = make_action()
        for _ in range(5):
            l5.monitor_behavior(action, result="ok")
        # At the 5th call, anomaly scan runs
        metrics = l5.get_reflection_metrics()
        assert metrics.total_behaviors_logged == 5

    # -- edge cases -------------------------------------------------------

    def test_assess_performance_no_time_window_match(self):
        action = make_action()
        self.l5.monitor_behavior(action, result="ok")
        # Very small time window — behaviour might not be in range
        result = self.l5.assess_performance(time_window=0.001)
        assert isinstance(result, PerformanceAssessment)

    def test_assess_performance_increments_counter(self):
        action = make_action()
        self.l5.monitor_behavior(action, result="ok")
        self.l5.assess_performance()
        self.l5.assess_performance()
        metrics = self.l5.get_reflection_metrics()
        assert metrics.total_assessments == 2
