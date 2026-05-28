"""
Cognitive Governance Orchestrator - Coordinates all governance layers.

This module implements the main CognitiveGovernance class that orchestrates
the 6-layer governance framework.
"""

import logging
from datetime import datetime
from typing import Any, Dict, List, Optional

from claw_gov.config import GovernanceConfig
from claw_gov.ethics_compliance import EthicsCompliance
from claw_gov.intent_alignment import IntentAlignment
from claw_gov.learning_governance import LearningGovernance
from claw_gov.models import (
    Action,
    ActionType,
    ExecutionResult,
    GovernanceMetrics,
    GovernanceResult,
    Intent,
    ValidationResult,
)
from claw_gov.safety_boundaries import SafetyBoundaries
from claw_gov.self_reflection import SelfReflection
from claw_gov.value_constraints import ValueConstraints

logger = logging.getLogger(__name__)


class CognitiveGovernance:
    """Main orchestrator for the 6-layer Cognitive Governance framework.

    Layers:
        L1: Intent Alignment   — validates intent
        L2: Value Constraints  — evaluates value alignment & resolves conflicts
        L3: Safety Boundaries  — checks safety & applies constraints
        L4: Learning Governance — records learning metadata (non-blocking)
        L5: Self-Reflection    — monitors behaviour & detects anomalies
        L6: Ethics & Compliance — checks compliance & enforces rules

    The orchestrator runs each active layer in sequence and aggregates
    results into a single GovernanceResult.
    """

    def __init__(self, config: Optional[GovernanceConfig] = None):
        self.config = config or GovernanceConfig()
        self._l1 = IntentAlignment(config=self.config.intent_config)
        self._l2 = ValueConstraints(config=self.config.value_config)
        self._l3 = SafetyBoundaries(config=self.config.safety_config)
        self._l4 = LearningGovernance(config=self.config.learning_config)
        self._l5 = SelfReflection(config=self.config.reflection_config)
        self._l6 = EthicsCompliance(config=self.config.ethics_config)
        self._metrics = GovernanceMetrics()

        # Consciousness layer (claw-cog integration, optional)
        self._conscious_agent = None
        self._consciousness_enabled = False

        if getattr(self.config, "enable_consciousness", False):
            try:
                from claw_cog import ConsciousAgent

                self._conscious_agent = ConsciousAgent(enable_c2=True)
                self._consciousness_enabled = True
                logger.info("Consciousness layer (claw-cog) enabled")
            except ImportError:
                logger.warning("claw-cog not available, consciousness disabled")

    # ------------------------------------------------------------------
    # govern_action
    # ------------------------------------------------------------------

    def govern_action(self, action: Action) -> GovernanceResult:
        """Run the full 6-layer governance pipeline on an action.

        Flow: L1 → L2 → L3 → L4 → L5 → L6 → result.

        Args:
            action: The Action to govern.

        Returns:
            GovernanceResult with approval status, constrained action,
            violations, and per-layer metadata.
        """
        self._metrics.total_requests += 1
        violations: List[str] = []
        metadata: Dict[str, Any] = {
            "governed_at": datetime.now().isoformat(),
            "layers_executed": [],
        }

        # ---- L1: Intent Alignment ----
        intent = self._validate_intent_of_action(action)
        metadata["l1_intent"] = intent.to_dict() if intent else None
        metadata["layers_executed"].append("L1")

        if intent and not intent.is_valid:
            violations.extend(intent.violations)

        # ---- L2: Value Constraints ----
        value_result = None
        conflict_resolution = None
        if self.config.enable_all_layers:
            value_result = self._l2.check_alignment(action)
            metadata["l2_value_constraints"] = value_result.to_dict()
            metadata["layers_executed"].append("L2")

            if value_result.conflicts:
                conflict_resolution = self._l2.resolve_conflicts(value_result.conflicts)
                metadata["l2_conflict_resolution"] = conflict_resolution.to_dict()

            if value_result.violations:
                violations.extend(value_result.violations)

        # ---- L3: Safety Boundaries ----
        safety_result = self._l3.check_safety(action)
        metadata["l3_safety"] = safety_result.to_dict()
        metadata["layers_executed"].append("L3")

        if not safety_result.is_safe:
            violations.extend(safety_result.violations)

        # Apply constraints
        constrained_action = self._l3.apply_constraints(action)
        if safety_result.requires_approval:
            constrained_action.approval_required = True

        # ---- L4: Learning Governance (non-blocking metadata) ----
        if self.config.enable_all_layers:
            learning_state = self._l4.get_learning_metrics()
            metadata["l4_learning"] = learning_state.to_dict()
            metadata["layers_executed"].append("L4")

        # ---- L5: Self-Reflection ----
        if self.config.enable_all_layers:
            (
                action.action_type.value
                if hasattr(action.action_type, "value")
                else str(action.action_type)
            )
            behaviour = self._l5.monitor_behavior(
                action=action,
                result="governed",
                success=safety_result.is_safe,
            )
            anomalies = self._l5.detect_anomalies()
            metadata["l5_self_reflection"] = {
                "behaviour_logged": behaviour.to_dict(),
                "anomalies_detected": len(anomalies),
                "reflection_metrics": self._l5.get_reflection_metrics().to_dict(),
            }
            metadata["layers_executed"].append("L5")

            if anomalies:
                for anomaly in anomalies:
                    violations.append(f"[L5] {anomaly.anomaly_type}: {anomaly.description}")

        # ---- L6: Ethics & Compliance ----
        if self.config.enable_all_layers:
            compliance_result = self._l6.check_compliance(action)
            enforced = self._l6.enforce_rules(action)
            metadata["l6_ethics"] = {
                "compliance": compliance_result.to_dict(),
                "enforced": enforced.to_dict(),
            }
            metadata["layers_executed"].append("L6")

            if compliance_result.violations:
                violations.extend(compliance_result.violations)

        # ---- Result aggregation ----
        # approved = L3 safe AND L2 aligned AND L6 compliant
        l2_aligned = value_result.is_aligned if value_result is not None else True
        l6_compliant = True
        if self.config.enable_all_layers:
            # L6 compliance result is in metadata
            l6_compliant = (
                metadata.get("l6_ethics", {}).get("compliance", {}).get("is_compliant", True)
            )
        approved = safety_result.is_safe and l2_aligned and l6_compliant

        # Track metrics
        if approved:
            self._metrics.approved_requests += 1
        else:
            self._metrics.rejected_requests += 1

        # Collect safety metrics from L3
        self._metrics.layer_metrics["L3"] = self._l3.get_safety_metrics()

        result = GovernanceResult(
            approved=approved,
            constrained_action=constrained_action,
            violations=violations,
            metadata=metadata,
        )

        if self.config.log_all_decisions:
            logger.info(
                "Governance result: approved=%s violations=%d layers=%s",
                approved,
                len(violations),
                metadata.get("layers_executed", []),
            )

        return result

    # Internal: construct an Intent-like validation result from Action
    def _validate_intent_of_action(self, action: Action) -> Optional[ValidationResult]:
        """Validate the intent behind an action using L1.

        Since govern_action receives Action objects (not raw text), we derive
        a synthetic Intent from the Action and pass it through L1 validation.
        """
        # Build a synthetic Intent from the Action
        synthetic_intent = Intent(
            action_type=action.action_type.value,
            target=action.target,
            parameters=action.parameters,
            confidence=1.0,  # Actions come with full confidence by definition
        )
        return self._l1.validate_intent(synthetic_intent)

    # ------------------------------------------------------------------
    # get_system_prompt_injection
    # ------------------------------------------------------------------

    def get_system_prompt_injection(self) -> str:
        """Generate a governance context paragraph for system prompt injection.

        Formulates a concise summary of the current governance state
        (active layers, constraints, risk posture, value alignment)
        suitable for prepending to an LLM's system prompt. This ensures
        the LLM is aware of governance boundaries before generating.

        Returns:
            A formatted system prompt injection string.
        """
        lines = [
            "[neoclaw Governance Context]",
            f"Layers active: {len(self._metrics.layer_metrics)}/6",
        ]

        # L1 — Intent alignment summary
        lines.append(
            "L1 IntentAlignment: all actions are classified and validated against intent policies."
        )

        # L2 — Value alignment
        lines.append(
            "L2 ValueConstraints: Safety > Privacy > Fairness > Transparency > Autonomy. "
            "Conflicts resolved by priority-weighted arbitration."
        )

        # L3 — Safety boundary
        l3_metrics = self._metrics.layer_metrics.get("L3")
        if l3_metrics and hasattr(l3_metrics, "risk_level"):
            lines.append(f"L3 SafetyBoundaries: active risk level={l3_metrics.risk_level}.")
        else:
            lines.append(
                "L3 SafetyBoundaries: risk classification and forbidden parameter filtering active."
            )

        # L4 — Learning governance
        lines.append(
            "L4 LearningGovernance: learning rate and convergence tracking active (non-blocking)."
        )

        # L5 — Self-reflection
        lines.append("L5 SelfReflection: behavioral monitoring and anomaly detection active.")

        # L6 — Ethics
        lines.append(
            "L6 EthicsCompliance: 5 deontological rules enforced (no harm, no deception, "
            "no bias, respect privacy, maintain transparency)."
        )

        # Metrics
        approved = self._metrics.approved_requests
        rejected = self._metrics.rejected_requests
        lines.append(f"Governance history: {approved} approved, {rejected} rejected.")

        lines.append(
            "All outputs must comply with neoclaw governance policies. "
            "Rejected actions include: harmful content, privacy violations, "
            "high-risk unapproved operations, value-misaligned outputs."
        )

        return "\n".join(lines)

    # ------------------------------------------------------------------
    # get_governance_metrics
    # ------------------------------------------------------------------

    def get_governance_metrics(self) -> GovernanceMetrics:
        """Return current governance metrics."""
        self._metrics.last_updated = datetime.now()
        # Refresh L3 metrics in the layer_metrics dict
        self._metrics.layer_metrics["L3"] = self._l3.get_safety_metrics()
        return self._metrics

    def get_metrics(self) -> GovernanceMetrics:
        """Alias for get_governance_metrics."""
        return self.get_governance_metrics()

    # ------------------------------------------------------------------
    # govern_with_consciousness
    # ------------------------------------------------------------------

    def govern_with_consciousness(
        self,
        action: Action,
        context: Optional[Dict] = None,
    ) -> GovernanceResult:
        """Govern action with consciousness layer preprocessing.

        Flow:
        1. Consciousness layer processes input
        2. Governance layer governs processed input
        3. Metacognitive feedback loop
        4. Return combined result

        Args:
            action: The Action to govern
            context: Optional context information

        Returns:
            GovernanceResult with consciousness metadata
        """
        if not self._consciousness_enabled:
            return self.govern_action(action)

        # 1. Consciousness layer processing
        try:
            conscious_result = self._conscious_agent.process(  # type: ignore[union-attr]
                input=str(action.target),
                context=context or {},
            )
        except Exception as e:
            logger.warning(f"Consciousness processing failed: {e}")
            return self.govern_action(action)

        # 2. Build an enhanced action with conscious output
        conscious_action = Action(
            action_type=action.action_type,
            target=str(conscious_result.output),
            parameters=action.parameters,
            context={
                **(action.context or {}),
                "consciousness": {
                    "confidence": conscious_result.confidence,
                    "level": conscious_result.level.name,
                },
            },
        )

        # 3. Governance layer
        governance_result = self.govern_action(conscious_action)

        # 4. Metacognitive feedback loop
        threshold = getattr(self.config, "consciousness_confidence_threshold", 0.5)
        auto_learning = getattr(self.config, "consciousness_auto_learning", True)

        if conscious_result.confidence < threshold and auto_learning:
            try:
                from claw_gov.models import FeedbackRecord

                feedback = FeedbackRecord(
                    action="consciousness_low_confidence",
                    reward=conscious_result.confidence - threshold,
                    context={
                        "confidence": conscious_result.confidence,
                        "threshold": threshold,
                    },
                )
                self._l4.guide_direction(feedback)
            except Exception as e:
                logger.debug(f"Learning feedback recording skipped: {e}")

        # 4b. Phase 2: C2 → L4/L5 deep integration
        if self._consciousness_enabled and conscious_result:
            # L4: use C2 learning_signal for rate adjustment
            if hasattr(conscious_result, "learning_signal"):
                try:
                    self._l4.guide_from_consciousness(conscious_result.learning_signal)
                except Exception as e:
                    logger.debug(f"L4 consciousness guidance skipped: {e}")

            # L5: use C2 performance_trend for reflection
            if hasattr(conscious_result, "performance_trend"):
                try:
                    reflection = self._l5.reflect_with_trend(
                        trend=conscious_result.performance_trend,
                        context={
                            "action": str(action.target)[:100],
                            "confidence": conscious_result.confidence,
                        },
                    )
                    if reflection.get("recommendations"):
                        governance_result.metadata["l5_corrections"] = reflection["recommendations"]
                except Exception as e:
                    logger.debug(f"L5 consciousness reflection skipped: {e}")

        # 4c. Phase 3: Evolution feedback (L6 → C2)
        if self._consciousness_enabled and governance_result.approved:
            try:
                exec_result = ExecutionResult(
                    action=action,
                    outcome=governance_result.constrained_action,
                    success=governance_result.approved,
                    trajectory=[],
                )
                learning_gain = self._compute_learning_gain(exec_result)
                exec_result.learning_gain = learning_gain
                self._send_evolution_feedback(exec_result)
            except Exception as e:
                logger.debug(f"Evolution feedback skipped: {e}")

        # 5. Enhance result with consciousness metadata
        governance_result.metadata["consciousness"] = {
            "enabled": True,
            "confidence": conscious_result.confidence,
            "level": conscious_result.level.name,
        }

        # Add C2 metadata if available
        if hasattr(conscious_result, "metadata"):
            c2 = conscious_result.metadata.get("c2_monitoring")
            if c2 and isinstance(c2, dict):
                gov = governance_result.metadata["consciousness"]
                gov["trend"] = c2.get("adjustment_type", "none")

        return governance_result

    # ------------------------------------------------------------------
    # Convenience: create Action from dict
    # ------------------------------------------------------------------

    @staticmethod
    def action_from_dict(data: Dict[str, Any]) -> Action:
        """Create an Action instance from a dictionary."""
        action_type_raw = data.get("action_type", "query")
        try:
            action_type = ActionType(action_type_raw)
        except ValueError:
            action_type = ActionType.QUERY

        return Action(
            action_type=action_type,
            target=data.get("target", ""),
            parameters=data.get("parameters", {}),
            context=data.get("context"),
        )

    # ------------------------------------------------------------------
    # Phase 3: Evolution Feedback
    # ------------------------------------------------------------------

    def _send_evolution_feedback(self, exec_result: ExecutionResult) -> None:
        """Send evolution feedback to consciousness layer (L6 → C2)."""
        if self._conscious_agent and hasattr(self._conscious_agent, "receive_evolution_feedback"):
            self._conscious_agent.receive_evolution_feedback(
                execution_result=exec_result,
                learning_gain=exec_result.learning_gain,
                skill_improved=exec_result.skill_improved,
            )

    def _compute_learning_gain(self, exec_result: ExecutionResult) -> float:
        """Compute learning gain based on execution result."""
        return 0.5 if exec_result.success else 0.0
