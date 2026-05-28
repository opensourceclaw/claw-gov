"""
Learning Governance with Injection (P1-2, L4 Enhancement)

Enhanced L4 governance that integrates claw-mem's InjectionManager
for informed learning governance decisions.
"""

from dataclasses import dataclass
from typing import Dict, List, Optional

# Lazy import InjectionManager from claw-mem
try:
    from claw_mem.proactive_injection import InjectionConfig, InjectionManager, ScoredMemory

    INJECTION_AVAILABLE = True
except ImportError:
    INJECTION_AVAILABLE = False


@dataclass
class LearningMetricsWithInjection:
    """Learning metrics enhanced with injection decision."""

    learning_rate: float = 0.1
    convergence: float = 0.5
    total_updates: int = 0
    injection_decision: Optional[Dict] = None

    def to_dict(self) -> dict:
        return {
            "learning_rate": self.learning_rate,
            "convergence": self.convergence,
            "total_updates": self.total_updates,
            "injection_decision": self.injection_decision,
        }


class LearningGovernanceWithInjection:
    """L4 governance with InjectionManager integration.

    Combines learning governance with proactive memory injection
    decisions to optimize learning rates and direction.

    Usage:
        l4 = LearningGovernanceWithInjection(original_l4, injection_manager)
        metrics = l4.get_learning_metrics_with_injection(scored_memories)
    """

    def __init__(self, original_l4=None, injection_manager=None):
        """Initialize enhanced L4.

        Args:
            original_l4: Original LearningGovernance instance
            injection_manager: Optional InjectionManager from claw-mem
        """
        self._l4 = original_l4
        self._injection_manager = injection_manager

        if self._injection_manager is None and INJECTION_AVAILABLE:
            try:
                config = InjectionConfig(token_budget=500, relevance_threshold=0.7, max_memories=5)
                self._injection_manager = InjectionManager(config)
            except Exception:
                self._injection_manager = None

    def get_learning_metrics_with_injection(
        self,
        scored_memories: Optional[List] = None,
    ) -> LearningMetricsWithInjection:
        """Get learning metrics with injection decision.

        Args:
            scored_memories: Optional list of ScoredMemory objects

        Returns:
            LearningMetricsWithInjection
        """
        # Get base metrics from original L4
        if self._l4:
            try:
                base_state = self._l4.get_learning_metrics()
                if isinstance(base_state, dict):
                    rate = base_state.get("current_rate", 0.1)
                    conv = base_state.get("convergence_score", 0.5)
                    updates = base_state.get("total_updates", 0)
                else:
                    rate = getattr(base_state, "current_rate", 0.1)
                    conv = getattr(base_state, "convergence_score", 0.5)
                    updates = getattr(base_state, "total_updates", 0)
            except Exception:
                rate, conv, updates = 0.1, 0.5, 0
        else:
            rate, conv, updates = 0.1, 0.5, 0

        # Enhanced: injection decision
        injection_result = None
        if self._injection_manager and scored_memories:
            try:
                decision = self._injection_manager.should_inject(scored_memories)
                if decision.should_inject:
                    # Adjust learning rate based on injection relevance
                    avg_score = (
                        sum(m.score for m in decision.memories) / len(decision.memories)
                        if decision.memories
                        else 0
                    )
                    if avg_score > 0.8:
                        rate = min(0.5, rate + avg_score * 0.05)

                    injection_result = {
                        "should_inject": decision.should_inject,
                        "memory_count": len(decision.memories),
                        "token_count": decision.token_count,
                    }
            except Exception:
                pass

        return LearningMetricsWithInjection(
            learning_rate=rate,
            convergence=conv,
            total_updates=updates,
            injection_decision=injection_result,
        )

    def has_injection(self) -> bool:
        """Check if injection manager is available."""
        return self._injection_manager is not None


__all__ = ["LearningGovernanceWithInjection", "LearningMetricsWithInjection"]
