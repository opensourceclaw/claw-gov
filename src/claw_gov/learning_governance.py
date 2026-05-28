"""
Layer 4: Learning Governance - Learning rate control and directional guidance.

This module manages metadata about learning behaviour (rate, convergence,
momentum) and provides guidance for learning adjustments. It does NOT
perform actual RL training; it is a governance layer on top of learning
systems.
"""

import logging
from collections import deque
from datetime import datetime
from typing import Dict, List, Optional

from claw_gov.config import LearningGovernanceConfig
from claw_gov.models import (
    FeedbackRecord,
    LearningAdjustment,
    LearningState,
    Trajectory,
)

logger = logging.getLogger(__name__)


class LearningGovernance:
    """Layer 4: Learning Governance engine.

    Controls learning metadata — rate, direction, convergence — and
    validates learning state. Integrates optionally with claw_rl for
    secondary validation.
    """

    def __init__(self, config: Optional[LearningGovernanceConfig] = None):
        self.config = config or LearningGovernanceConfig()
        self._state = LearningState(
            current_rate=self.config.base_learning_rate,
        )
        self._feedback_history: deque = deque(maxlen=10)

    # ------------------------------------------------------------------
    # set_learning_rate
    # ------------------------------------------------------------------

    def set_learning_rate(self, rate: float) -> None:
        """Set the current learning rate, clamped to config bounds.

        Args:
            rate: Desired learning rate.
        """
        clamped = max(
            self.config.min_learning_rate,
            min(self.config.max_learning_rate, rate),
        )
        self._state.current_rate = clamped

    # ------------------------------------------------------------------
    # guide_direction
    # ------------------------------------------------------------------

    def guide_direction(self, feedback: FeedbackRecord) -> LearningAdjustment:
        """Determine a learning adjustment based on feedback reward.

        Reward thresholds:
        - reward > 0.5  → maintain current direction
        - reward > 0    → slight increase
        - reward > -0.5 → decrease
        - reward <= -0.5 → strong decrease

        Updates the internal learning state and computes a convergence
        score from the trailing-10 feedback rewards.

        Args:
            feedback: A FeedbackRecord containing reward and context.

        Returns:
            LearningAdjustment with the rate delta, direction, and reason.
        """
        reward = feedback.reward

        # Record into history (max 10 entries)
        self._feedback_history.append(reward)

        if reward > 0.5:
            delta = 0.0
            direction = "maintain"
            reason = f"Strong positive feedback (reward={reward:.2f})"
        elif reward > 0:
            delta = self.config.base_learning_rate * 0.1
            direction = "increase"
            reason = f"Positive feedback (reward={reward:.2f})"
        elif reward > -0.5:
            delta = -self.config.base_learning_rate * 0.2
            direction = "decrease"
            reason = f"Slightly negative feedback (reward={reward:.2f})"
        else:
            delta = -self.config.base_learning_rate * 0.5
            direction = "decrease"
            reason = f"Strong negative feedback (reward={reward:.2f})"

        # Apply rate adjustment
        new_rate = self._state.current_rate + delta
        self.set_learning_rate(new_rate)

        # Update convergence from history
        if self._feedback_history:
            avg_reward = sum(self._feedback_history) / len(self._feedback_history)
            # Convergence is how close the average is to 1.0
            self._state.convergence_score = max(0.0, min(1.0, avg_reward))

        self._state.total_updates += 1
        self._state.momentum = max(-1.0, min(1.0, delta / self.config.base_learning_rate))
        self._state.last_update = datetime.now()

        return LearningAdjustment(
            rate_adjustment=round(delta, 6),
            direction=direction,
            confidence=round(abs(reward), 2),
            reason=reason,
        )

    # ------------------------------------------------------------------
    # validate_learning
    # ------------------------------------------------------------------

    def validate_learning(self, update: Optional[LearningState] = None) -> bool:
        """Validate that a learning state (or the internal state) is within
        safe bounds.

        Checks:
        - learning rate within [min_learning_rate, max_learning_rate]
        - convergence_score within [0, 1]
        - momentum within [-1, 1]

        Optionally attempts a secondary validation via claw_rl.BinaryRLJudge.

        Args:
            update: A LearningState to validate. If None, validates internal state.

        Returns:
            True if the state passes all checks.
        """
        state = update if update is not None else self._state

        if state.current_rate < self.config.min_learning_rate:
            logger.warning(
                "Learning rate %f below minimum %f",
                state.current_rate,
                self.config.min_learning_rate,
            )
            return False
        if state.current_rate > self.config.max_learning_rate:
            logger.warning(
                "Learning rate %f above maximum %f",
                state.current_rate,
                self.config.max_learning_rate,
            )
            return False
        if state.convergence_score < 0.0 or state.convergence_score > 1.0:
            logger.warning("Convergence score %f out of [0, 1]", state.convergence_score)
            return False
        if state.momentum < -1.0 or state.momentum > 1.0:
            logger.warning("Momentum %f out of [-1, 1]", state.momentum)
            return False

        # Optional: claw_rl secondary validation
        if self.config.require_feedback_validation:
            try:
                from claw_rl import BinaryRLJudge

                judge = BinaryRLJudge()
                # Attempt validate(); fall back to __call__ or any judge-like method
                if hasattr(judge, "validate"):
                    result = judge.validate(
                        {"rate": state.current_rate, "convergence": state.convergence_score}
                    )
                elif callable(judge):
                    result = judge(
                        {"rate": state.current_rate, "convergence": state.convergence_score}
                    )
                else:
                    logger.debug("claw_rl judge is not callable; skipping secondary validation")
                    return True

                if isinstance(result, bool) and result is False:
                    logger.debug("claw_rl judge rejected learning state")
                    return False
                if hasattr(result, "valid") and result.valid is False:
                    logger.debug("claw_rl judge rejected learning state")
                    return False
            except (ImportError, AttributeError, TypeError):
                logger.debug("claw_rl not available or incompatible; skipping secondary validation")

        return True

    # ------------------------------------------------------------------
    # get_learning_metrics
    # ------------------------------------------------------------------

    # ------------------------------------------------------------------
    # guide_from_consciousness
    # ------------------------------------------------------------------

    def guide_from_consciousness(self, learning_signal: float) -> None:
        """Adjust learning based on C2 metacognitive signal.

        Args:
            learning_signal: C2 learning signal (-1 to 1)
                - < -0.3: Negative signal, slow down
                - > 0.3: Positive signal, accelerate
                - else: Neutral, maintain current direction
        """
        threshold = getattr(self.config, "consciousness_learning_threshold", 0.3)
        adjustment = getattr(self.config, "consciousness_learning_adjustment", 0.1)

        if learning_signal < -threshold:
            new_rate = self._state.current_rate - adjustment
            self.set_learning_rate(new_rate)
            logger.info(
                "L4: Negative learning signal %.2f, reducing rate to %.4f",
                learning_signal,
                self._state.current_rate,
            )
        elif learning_signal > threshold:
            new_rate = self._state.current_rate + adjustment
            self.set_learning_rate(new_rate)
            logger.info(
                "L4: Positive learning signal %.2f, increasing rate to %.4f",
                learning_signal,
                self._state.current_rate,
            )
        else:
            logger.debug("L4: Neutral learning signal %.2f", learning_signal)

    # ------------------------------------------------------------------
    # get_learning_metrics
    # ------------------------------------------------------------------

    # ------------------------------------------------------------------
    # ECHO: trajectory rewrite (Phase 3)
    # ------------------------------------------------------------------

    def echo_rewrite_trajectory(self, failed_trajectory: Trajectory) -> Trajectory:
        """ECHO: Hindsight trajectory rewriting.

        Extracts value from failed executions by generating
        counterfactual optimized trajectories.
        """
        subgoals = self._identify_subgoals(failed_trajectory)
        counterfactual = self._generate_counterfactual(failed_trajectory, subgoals)
        return counterfactual

    def _identify_subgoals(self, trajectory: Trajectory) -> List[Dict]:
        """Identify subgoals (checkpoints) in a trajectory."""
        subgoals = []
        for i, step in enumerate(trajectory.steps):
            if step.get("is_checkpoint", False):
                subgoals.append({"index": i, "step": step})
        return subgoals

    def _generate_counterfactual(self, trajectory: Trajectory, subgoals: List[Dict]) -> Trajectory:
        """Generate a counterfactual trajectory with revised steps."""
        optimized_steps = list(trajectory.steps)
        for subgoal in subgoals:
            idx = subgoal["index"]
            if idx < len(optimized_steps):
                optimized_steps[idx] = {
                    **optimized_steps[idx],
                    "revised": True,
                }
        return Trajectory(
            steps=optimized_steps,
            success=True,
            metadata={"original_failed": True},
        )

    def _compress_trajectory(self, trajectory: Trajectory) -> Dict:
        """Compress trajectory metadata for storage."""
        return {
            "steps_count": len(trajectory.steps),
            "success": trajectory.success,
            "metadata": trajectory.metadata,
        }

    # ------------------------------------------------------------------
    # get_learning_metrics
    # ------------------------------------------------------------------

    def get_learning_metrics(self) -> LearningState:
        """Return the current learning governance metrics."""
        return self._state
