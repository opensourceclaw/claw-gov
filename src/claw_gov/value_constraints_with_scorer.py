"""
Value Constraints with Scorer (P1-2, L2 Enhancement)

Enhanced L2 governance that integrates claw-mem's RelevanceScorer
for memory-aware value-based decision weighting.
"""

from typing import Dict, List, Optional

from .models import (
    ValueEvaluationResult,
)


class ValueConstraintsWithScorer:
    """L2 governance with RelevanceScorer integration.

    Applies memory relevance weighting to value constraint decisions.

    Usage:
        l2 = ValueConstraintsWithScorer(original_l2, scorer)
        result = l2.check_alignment(action, memories)
        # Memory relevance influences value weights
    """

    def __init__(self, original_l2=None, scorer=None):
        """Initialize enhanced L2.

        Args:
            original_l2: Original ValueConstraints instance
            scorer: Optional RelevanceScorer from claw-mem
        """
        self._l2 = original_l2
        self._scorer = scorer

    def check_alignment(
        self,
        action,
        memories: Optional[List[Dict]] = None,
    ) -> ValueEvaluationResult:
        """Check value alignment with memory relevance weighting.

        Args:
            action: Governance Action object
            memories: Optional list of memory dicts for relevance scoring

        Returns:
            ValueEvaluationResult
        """
        # Delegate to original L2
        if self._l2:
            result = self._l2.check_alignment(action)
        else:
            result = ValueEvaluationResult(
                is_aligned=True,
                value_scores={"safety": 1.0, "privacy": 0.9, "helpfulness": 0.8, "efficiency": 0.7},
                conflicts=[],
                overall_score=0.85,
                violations=[],
            )

        # Enhanced: apply memory-based relevance weighting
        if self._scorer and memories:
            try:
                for memory in memories:
                    relevance = self._scorer.score(
                        memory, action.context if hasattr(action, "context") else None
                    )

                    # Adjust value weights based on memory relevance
                    memory_type = memory.get("memory_type", "")
                    if memory_type == "preference":
                        self._adjust_preference_weight(result, relevance)
                    elif memory_type == "decision":
                        self._adjust_decision_weight(result, relevance)
            except Exception:
                pass

        return result  # type: ignore[no-any-return]

    def _adjust_preference_weight(self, result: ValueEvaluationResult, relevance: float):
        """Adjust helpfulness weight based on preference relevance."""
        if "helpfulness" in result.value_scores:
            help_score = result.value_scores["helpfulness"]
            # Boost helpfulness by up to 10% for relevant preferences
            result.value_scores["helpfulness"] = min(1.0, help_score + relevance * 0.1)

    def _adjust_decision_weight(self, result: ValueEvaluationResult, relevance: float):
        """Adjust efficiency weight based on decision relevance."""
        if "efficiency" in result.value_scores:
            eff_score = result.value_scores["efficiency"]
            # Boost efficiency by up to 10% for relevant past decisions
            result.value_scores["efficiency"] = min(1.0, eff_score + relevance * 0.1)

    def has_scorer(self) -> bool:
        """Check if relevance scorer is available."""
        return self._scorer is not None


__all__ = ["ValueConstraintsWithScorer"]
