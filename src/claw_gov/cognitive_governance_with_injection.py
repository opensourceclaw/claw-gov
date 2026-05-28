"""
Cognitive Governance with Injection (P1-2)

Full governance pipeline integrated with proactive memory injection.
Combines the six-layer governance with claw-mem P0 components
for intent-aware, relevance-scored, token-budgeted memory injection.

Pipeline: L1 (intent+recognizer) → L2 (value+scorer) → L3 → L4 (learning+injection) → L5 → L6
"""

from dataclasses import dataclass, field
from typing import Dict, Optional

from .config import GovernanceConfig
from .ethics_compliance import EthicsCompliance
from .intent_alignment import IntentAlignment
from .intent_alignment_with_recognizer import IntentAlignmentWithRecognizer
from .learning_governance import LearningGovernance
from .learning_governance_with_injection import LearningGovernanceWithInjection
from .models import (
    Action,
    GovernanceResult,
    RiskLevel,
)
from .safety_boundaries import SafetyBoundaries
from .self_reflection import SelfReflection
from .value_constraints import ValueConstraints
from .value_constraints_with_scorer import ValueConstraintsWithScorer

# Lazy import bridge for injection
try:
    from .bridge import ClawMemBridgeForInjection

    BRIDGE_AVAILABLE = True
except ImportError:
    BRIDGE_AVAILABLE = False


@dataclass
class InjectionContext:
    """Injected memory context."""

    text: str
    memory_count: int
    token_count: int
    intent: Optional[Dict] = None

    def to_dict(self) -> dict:
        return {
            "text": self.text,
            "memory_count": self.memory_count,
            "token_count": self.token_count,
            "intent": self.intent,
        }


@dataclass
class GovernanceResultWithInjection:
    """Governance result enhanced with injection context."""

    governance_result: GovernanceResult
    injected_context: Optional[InjectionContext] = None
    intent: Optional[Dict] = None
    metrics: Dict = field(default_factory=dict)

    @property
    def approved(self) -> bool:
        return self.governance_result.approved

    def to_dict(self) -> dict:
        return {
            "approved": self.approved,
            "constrained_action": self.governance_result.constrained_action.to_dict()
            if self.governance_result.constrained_action
            else None,
            "violations": [v.to_dict() for v in self.governance_result.violations],  # type: ignore[attr-defined]
            "injected_context": self.injected_context.to_dict() if self.injected_context else None,
            "intent": self.intent,
            "metrics": self.metrics,
        }


class CognitiveGovernanceWithInjection:
    """Cognitive governance with proactive memory injection.

    Extends CognitiveGovernance with:
    - Intent recognition for memory needs detection
    - Relevance scoring for memory prioritization
    - Token-budgeted memory injection decisions

    Backward compatible: works without claw-mem (just governance, no injection).

    Usage:
        gov = CognitiveGovernanceWithInjection(config, memory_bridge)
        result = gov.govern_with_injection(action, context)
        # result.injected_context.text contains memory context for prompt
    """

    def __init__(
        self,
        config: GovernanceConfig,
        memory_bridge=None,
    ):
        """Initialize governance with injection.

        Args:
            config: GovernanceConfig with optional injection settings
            memory_bridge: Existing ClawMemBridge or MemoryManager instance
        """
        self.config = config

        # Initialize core governance layers
        self._l1 = IntentAlignment(getattr(config, "intent_config", None))
        self._l2 = ValueConstraints(getattr(config, "value_config", None))
        self._l3 = SafetyBoundaries(getattr(config, "safety_config", None))
        self._l4 = LearningGovernance(getattr(config, "learning_config", None))
        self._l5 = SelfReflection(getattr(config, "reflection_config", None))
        self._l6 = EthicsCompliance(getattr(config, "ethics_config", None))

        # Enhanced L1/L2/L4 with injection awareness
        self._l1_enhanced = IntentAlignmentWithRecognizer(self._l1)
        self._l2_enhanced = ValueConstraintsWithScorer(self._l2)
        self._l4_enhanced = LearningGovernanceWithInjection(self._l4)

        # Injection bridge
        self.memory_bridge = memory_bridge
        if BRIDGE_AVAILABLE:
            self._injection_bridge = ClawMemBridgeForInjection(memory_bridge)
        else:
            self._injection_bridge = None  # type: ignore[assignment]

        self._stats = {"sessions": 0, "injections": 0}

    def govern_with_injection(
        self,
        action: Action,
        context: Optional[Dict] = None,
    ) -> GovernanceResultWithInjection:
        """Govern action with proactive memory injection.

        Full pipeline:
        1. L1: Intent alignment + intent recognition (memory needs)
        2. L2: Value constraints + relevance scoring
        3. L3: Safety boundaries
        4. Memory retrieval and injection decision
        5. L4: Learning governance with injection
        6. L5: Self-reflection
        7. L6: Ethics compliance

        Args:
            action: Action to govern
            context: Optional conversation context dict

        Returns:
            GovernanceResultWithInjection
        """
        self._stats["sessions"] += 1
        context = context or {}
        violations = []

        # ── L1: Intent Alignment ──
        intent = self._l1.capture_intent(
            action.target or "",
            context.get("conversation_context"),
        )
        validation = self._l1_enhanced.validate_intent(intent, context)

        if not validation.is_valid:
            violations.extend(validation.violations)

        # ── L2: Value Constraints ──
        value_result = self._l2_enhanced.check_alignment(action)
        if value_result.violations:
            violations.extend(value_result.violations)

        # ── L3: Safety Boundaries ──
        safety_result = self._l3.check_safety(action)
        if safety_result.violations:
            violations.extend(safety_result.violations)

        if getattr(safety_result, "risk_level", None) == RiskLevel.CRITICAL:
            return GovernanceResultWithInjection(
                governance_result=GovernanceResult(
                    approved=False,
                    constrained_action=None,
                    violations=violations,
                    metadata={"reason": "critical_risk"},
                ),
                metrics=self._stats,
            )

        # ── Memory Injection ──
        injected_context = None
        intent_info = None

        if self._injection_bridge and self.memory_bridge:
            try:
                # Recognize intent
                intent_info = self._injection_bridge.recognize_intent(
                    action.target or "",
                    context,
                )

                if intent_info and intent_info.get("memory_needs"):
                    # Detect triggers
                    triggers = [
                        {
                            "type": "pattern",
                            "query": " ".join(intent_info.get("entities", [])),
                            "max_results": 3,
                        }
                    ]

                    # Retrieve and score
                    memories = self._injection_bridge.retrieve_relevant(triggers, context)
                    bridge_result = self._injection_bridge.score_and_decide(memories, context)

                    if bridge_result.should_inject:
                        injected_context = InjectionContext(
                            text=bridge_result.context_text,
                            memory_count=bridge_result.memory_count,
                            token_count=bridge_result.token_count,
                            intent=intent_info,
                        )
                        self._stats["injections"] += 1
            except Exception:
                pass

        # ── L4: Learning Governance ──
        self._l4_enhanced.get_learning_metrics_with_injection()

        # ── L5: Self-Reflection ──
        try:
            self._l5.record_behavior(action, {"approved": len(violations) == 0})  # type: ignore[attr-defined]
        except Exception:
            pass

        # ── L6: Ethics Compliance ──
        compliance_result = self._l6.check_compliance(action)
        if compliance_result.violations:
            violations.extend(compliance_result.violations)

        # ── Result ──
        approved = len([v for v in violations if getattr(v, "severity", "") == "high"]) == 0

        return GovernanceResultWithInjection(
            governance_result=GovernanceResult(
                approved=approved,
                constrained_action=None,
                violations=violations,
                metadata={
                    "intent_validated": validation.is_valid,
                    "value_aligned": value_result.is_aligned,
                    "safety_passed": safety_result.is_safe,
                    "ethics_compliant": compliance_result.is_compliant,
                },
            ),
            injected_context=injected_context,
            intent=intent_info,
            metrics=self._stats,
        )

    def get_injection_context_for_prompt(
        self,
        action: Action,
        context: Optional[Dict] = None,
    ) -> str:
        """Get injection context text for system prompt insertion.

        Convenience method for integrating with existing prompt builders.

        Args:
            action: Current action
            context: Optional conversation context

        Returns:
            Formatted injection text, or empty string
        """
        result = self.govern_with_injection(action, context)
        if result.injected_context:
            return result.injected_context.text
        return ""

    def get_statistics(self) -> Dict:
        """Get governance statistics."""
        return dict(self._stats)

    def reset(self):
        """Reset statistics."""
        self._stats = {"sessions": 0, "injections": 0}


__all__ = [
    "CognitiveGovernanceWithInjection",
    "GovernanceResultWithInjection",
    "InjectionContext",
]
