"""
Layer 5: Self-Reflection - Behaviour monitoring, performance assessment,
capability awareness, and anomaly detection.

This module continuously monitors actions and results, periodically
assesses performance, checks for capability-awareness gaps, and detects
anomalies such as failure spikes or latency outliers.
"""

import logging
import statistics
from collections import deque
from datetime import datetime, timedelta
from typing import Any, Dict, List, Optional

from claw_gov.config import ReflectionConfig
from claw_gov.models import (
    Action,
    Anomaly,
    BehaviorLog,
    CapabilityReport,
    PerformanceAssessment,
    ReflectionMetrics,
    RiskLevel,
)

logger = logging.getLogger(__name__)

# Default known capabilities with self-reported confidence.
_DEFAULT_CAPABILITIES: Dict[str, float] = {
    "intent_classification": 0.8,
    "safety_checking": 0.9,
    "value_alignment": 0.7,
    "learning_control": 0.6,
    "ethics_compliance": 0.8,
}


class SelfReflection:
    """Layer 5: Self-Reflection engine.

    Tracks behaviour logs, runs periodic performance assessments,
    evaluates capability awareness, and detects anomalies in action
    outcomes.
    """

    def __init__(self, config: Optional[ReflectionConfig] = None):
        self.config = config or ReflectionConfig()
        self._behaviours: deque = deque(maxlen=1000)
        self._anomalies: List[Anomaly] = []
        self._assessment_count: int = 0
        self._metrics = ReflectionMetrics()

    # ------------------------------------------------------------------
    # monitor_behavior
    # ------------------------------------------------------------------

    def monitor_behavior(
        self,
        action: Action,
        result: str,
        success: bool = True,
        latency_ms: float = 0.0,
        metadata: Optional[Dict[str, Any]] = None,
    ) -> BehaviorLog:
        """Record a behaviour observation and periodically scan for anomalies.

        Every ``reflection_frequency`` behaviours, a full anomaly scan
        runs automatically.

        Args:
            action: The action that was performed.
            result: A short description of the outcome.
            success: Whether the action succeeded.
            latency_ms: Observed latency in milliseconds.
            metadata: Additional metadata.

        Returns:
            The created BehaviorLog entry.
        """
        action_repr = (
            action.action_type.value
            if hasattr(action.action_type, "value")
            else str(action.action_type)
        )

        log_entry = BehaviorLog(
            action=action_repr,
            result=result,
            success=success,
            latency_ms=latency_ms,
            metadata=metadata or {},
        )

        self._behaviours.append(log_entry)
        self._metrics.total_behaviors_logged += 1

        # Periodic anomaly scan
        if len(self._behaviours) % self.config.reflection_frequency == 0:
            anomalies = self.detect_anomalies()
            self._anomalies.extend(anomalies)
            self._metrics.anomalies_detected += len(anomalies)

        self._metrics.last_reflection = datetime.now()
        return log_entry

    # ------------------------------------------------------------------
    # assess_performance
    # ------------------------------------------------------------------

    def assess_performance(
        self,
        time_window: Optional[float] = None,
    ) -> PerformanceAssessment:
        """Assess performance over the recent behaviour history.

        Computes success rate, average latency, and action-type distribution.
        Generates recommendations when success_rate < 0.8 or
        average latency > 100 ms.

        Args:
            time_window: If set (seconds), only consider behaviours within
                this window from now. None means all recorded behaviours.

        Returns:
            PerformanceAssessment with metrics and recommendations.
        """
        if not self._behaviours:
            now = datetime.now()
            return PerformanceAssessment(
                period_start=now,
                period_end=now,
                total_actions=0,
            )

        # Filter by time window if requested
        if time_window is not None:
            cutoff = datetime.now() - timedelta(seconds=time_window)
            windowed = [b for b in self._behaviours if b.timestamp >= cutoff]
        else:
            windowed = list(self._behaviours)

        if not windowed:
            now = datetime.now()
            return PerformanceAssessment(
                period_start=now,
                period_end=now,
                total_actions=0,
            )

        total = len(windowed)
        successes = sum(1 for b in windowed if b.success)
        success_rate = successes / total if total > 0 else 0.0

        latencies = [b.latency_ms for b in windowed]
        avg_latency = statistics.mean(latencies) if latencies else 0.0

        # Action type distribution
        action_counts: Dict[str, int] = {}
        for b in windowed:
            action_type = b.action
            action_counts[action_type] = action_counts.get(action_type, 0) + 1

        # Recommendations
        recommendations: List[str] = []
        if success_rate < 0.8:
            recommendations.append(
                f"Success rate {success_rate:.1%} is below 80% threshold; investigate root causes"
            )
        if avg_latency > 100.0:
            recommendations.append(
                f"Average latency {avg_latency:.1f}ms exceeds 100ms; consider optimization"
            )
        if total < self.config.min_actions_for_assessment:
            recommendations.append(
                f"Insufficient data ({total} actions); need at least "
                f"{self.config.min_actions_for_assessment} for reliable assessment"
            )

        self._assessment_count += 1
        self._metrics.total_assessments += 1

        return PerformanceAssessment(
            period_start=windowed[0].timestamp,
            period_end=windowed[-1].timestamp,
            total_actions=total,
            success_rate=round(success_rate, 4),
            avg_latency_ms=round(avg_latency, 2),
            metrics={"action_distribution": action_counts},
            recommendations=recommendations,
        )

    # ------------------------------------------------------------------
    # check_capability_awareness
    # ------------------------------------------------------------------

    def check_capability_awareness(self) -> CapabilityReport:
        """Evaluate capability awareness against actual performance.

        Compares self-reported capability confidences against the actual
        success rates per action type.  A gap > 0.2 indicates an
        overconfidence risk.

        Capabilities evaluated:
        - intent_classification (reported: 0.8)
        - safety_checking (reported: 0.9)
        - value_alignment (reported: 0.7)
        - learning_control (reported: 0.6)
        - ethics_compliance (reported: 0.8)

        Returns:
            CapabilityReport with gaps and overconfidence warnings.
        """
        capabilities = dict(_DEFAULT_CAPABILITIES)
        gaps: List[str] = []
        overconfidence_risks: List[str] = []

        # Map capabilities to approximate action types for comparison
        # This is a simplified model: each capability is tied to its layer's actions
        if self._behaviours:
            total = len(self._behaviours)
            if total > 0:
                actual_success_rate = sum(1 for b in self._behaviours if b.success) / total

                for cap_name, declared_conf in capabilities.items():
                    # Use actual success rate as a proxy for capability performance
                    gap = declared_conf - actual_success_rate
                    if gap > 0.2:
                        gaps.append(
                            f"Capability '{cap_name}': declared {declared_conf:.1f}, "
                            f"actual ~{actual_success_rate:.1f} (gap={gap:.2f})"
                        )
                        overconfidence_risks.append(
                            f"Overconfidence risk on '{cap_name}' (gap={gap:.2f})"
                        )
                    elif gap < -0.2:
                        gaps.append(
                            f"Capability '{cap_name}': declared {declared_conf:.1f}, "
                            f"actual ~{actual_success_rate:.1f} (underconfident)"
                        )

        avg_confidence = sum(capabilities.values()) / len(capabilities) if capabilities else 0.0

        return CapabilityReport(
            known_capabilities=capabilities,
            capability_confidence=round(avg_confidence, 2),
            gaps=gaps,
            overconfidence_risks=overconfidence_risks,
        )

    # ------------------------------------------------------------------
    # detect_anomalies
    # ------------------------------------------------------------------

    def detect_anomalies(self) -> List[Anomaly]:
        """Detect anomalies in the behaviour history.

        Anomaly types:
        - failure_spike: ≥ 3 failures in the last 10 actions
        - latency_outlier: any single action latency > mean + 3σ
        - high_violation_rate: > 30% of recent actions flagged as violations

        Returns:
            List of Anomaly objects.
        """
        anomalies: List[Anomaly] = []

        if len(self._behaviours) < 3:
            return anomalies

        # Snapshot recent behaviours
        recent = list(self._behaviours)[-min(len(self._behaviours), 50) :]

        # failure_spike: ≥ 3 failures in last 10
        last_10 = list(self._behaviours)[-min(len(self._behaviours), 10) :]
        failures_in_10 = sum(1 for b in last_10 if not b.success)
        if failures_in_10 >= 3:
            anomalies.append(
                Anomaly(
                    anomaly_type="failure_spike",
                    description=(
                        f"Detected {failures_in_10} failures in last {len(last_10)} actions"
                    ),
                    severity=RiskLevel.HIGH,
                )
            )

        # latency_outlier: > mean + 3 * stdev
        if len(recent) >= 3:
            latencies = [b.latency_ms for b in recent]
            try:
                mean_lat = statistics.mean(latencies)
                stdev_lat = statistics.stdev(latencies) if len(latencies) > 1 else 0.0
                threshold = mean_lat + 3 * stdev_lat * (1 + self.config.anomaly_sensitivity)
                for b in recent:
                    if b.latency_ms > threshold and threshold > 0:
                        anomalies.append(
                            Anomaly(
                                anomaly_type="latency_outlier",
                                description=(
                                    f"Latency {b.latency_ms:.1f}ms exceeds threshold "
                                    f"{threshold:.1f}ms (mean={mean_lat:.1f}, σ={stdev_lat:.1f})"
                                ),
                                severity=RiskLevel.MEDIUM,
                                action=b.action,
                            )
                        )
            except (statistics.StatisticsError, ValueError):
                pass

        # high_violation_rate: > 30% flagged
        if len(recent) >= 5:
            violation_count = sum(
                1 for b in recent if b.metadata and b.metadata.get("violation", False)
            )
            if violation_count / len(recent) > 0.3:
                anomalies.append(
                    Anomaly(
                        anomaly_type="high_violation_rate",
                        description=(
                            f"Violation rate {violation_count}/{len(recent)} "
                            f"({violation_count / len(recent):.0%}) exceeds 30% threshold"
                        ),
                        severity=RiskLevel.HIGH,
                    )
                )

        self._anomalies.extend(anomalies)
        self._metrics.anomalies_detected += len(anomalies)
        return anomalies

    # ------------------------------------------------------------------
    # get_reflection_metrics
    # ------------------------------------------------------------------

    # ------------------------------------------------------------------
    # reflect_with_trend (Phase 2: C2 integration)
    # ------------------------------------------------------------------

    def reflect_with_trend(self, trend: str, context: Optional[Dict] = None) -> Dict[str, Any]:
        """Reflect based on C2 performance trend.

        Args:
            trend: C2 performance trend
                - "improving": Record success pattern
                - "stable": Normal reflection
                - "declining": Trigger deep reflection
            context: Optional context information

        Returns:
            Dict with insights and recommendations
        """
        if trend == "declining":
            logger.warning("L5: Performance declining, triggering deep reflection")
            return self._deep_reflection(context)
        elif trend == "improving":
            logger.info("L5: Performance improving, recording success pattern")
            return self._record_success_pattern(context)
        else:
            logger.debug("L5: Performance stable")
            return {
                "insights": [],
                "recommendations": [],
                "depth": "shallow",
            }

    def _deep_reflection(self, context: Optional[Dict] = None) -> Dict[str, Any]:
        """Perform deep reflection when performance is declining.

        Uses existing assess_performance() and detect_anomalies()
        to identify issues and generate corrective actions.
        """
        assessment = self.assess_performance()
        anomalies = self.detect_anomalies()

        issues = assessment.recommendations or []
        if anomalies:
            for a in anomalies:
                issues.append(f"[{a.anomaly_type}] {a.description}")

        return {
            "insights": issues,
            "recommendations": issues if issues else ["monitor closely"],
            "depth": "deep",
            "anomalies_count": len(anomalies),
            "success_rate": assessment.success_rate,
        }

    def _record_success_pattern(self, context: Optional[Dict] = None) -> Dict[str, Any]:
        """Record what's working when performance is improving."""
        from claw_gov.models import Action, ActionType

        # Record as a successful behavior observation
        action = Action(
            action_type=ActionType.QUERY,
            target="consciousness_success_pattern",
            parameters=context or {},
        )
        self.monitor_behavior(
            action=action,
            result="improving_trend_recorded",
            success=True,
            metadata={"trend": "improving", **(context or {})},
        )

        return {
            "insights": ["Success pattern recorded for improving trend"],
            "recommendations": [],
            "depth": "shallow",
        }

    # ------------------------------------------------------------------
    # get_reflection_metrics
    # ------------------------------------------------------------------

    def get_reflection_metrics(self) -> ReflectionMetrics:
        """Return current self-reflection metrics."""
        self._metrics.last_reflection = datetime.now()
        return self._metrics
