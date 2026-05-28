"""
Intent Alignment with Recognizer (P1-2, L1 Enhancement)

Enhanced L1 governance layer that integrates claw-mem's
IntentRecognizer for proactive memory needs detection.
"""

from typing import Dict, Optional

from .models import (
    Intent,
    ValidationResult,
)

# Lazy import IntentRecognizer from claw-mem
try:
    from claw_mem.proactive_injection import IntentRecognizer, IntentResult

    RECOGNIZER_AVAILABLE = True
except ImportError:
    RECOGNIZER_AVAILABLE = False


class IntentAlignmentWithRecognizer:
    """L1 governance with IntentRecognizer integration.

    Extends standard IntentAlignment with proactive intent recognition
    and memory needs detection.

    Usage:
        l1 = IntentAlignmentWithRecognizer(original_l1, recognizer)
        result = l1.validate_intent(intent, context)
        # result.metadata includes "memory_needs" and "entities"
    """

    def __init__(self, original_l1=None, recognizer=None):
        """Initialize enhanced L1.

        Args:
            original_l1: Original IntentAlignment instance (for delegation)
            recognizer: Optional IntentRecognizer from claw-mem
        """
        self._l1 = original_l1
        self._recognizer = recognizer

        if self._recognizer is None and RECOGNIZER_AVAILABLE:
            try:
                self._recognizer = IntentRecognizer()
            except Exception:
                self._recognizer = None

    def validate_intent(
        self,
        intent: Intent,
        context: Optional[Dict] = None,
    ) -> ValidationResult:
        """Validate intent with memory needs detection.

        Args:
            intent: Governance Intent object
            context: Optional conversation context dict

        Returns:
            ValidationResult with memory needs in metadata
        """
        # Delegate to original L1 if available
        if self._l1:
            result = self._l1.validate_intent(intent)
        else:
            result = ValidationResult(
                is_valid=True,
                violations=[],
                suggestions=[],
                confidence=0.8,
            )

        # Enhanced: detect memory needs from intent
        if self._recognizer and context:
            try:
                recognized = self._recognizer.recognize(
                    message=intent.target or "",
                    context=context.get("conversation_context"),
                )

                result.metadata["memory_needs"] = (
                    [n.value for n in recognized.memory_needs] if recognized.memory_needs else []
                )
                result.metadata["entities"] = recognized.entities
                result.metadata["recognition_confidence"] = recognized.confidence
            except Exception:
                result.metadata["memory_needs"] = []
                result.metadata["entities"] = []

        return result  # type: ignore[no-any-return]

    def has_recognizer(self) -> bool:
        """Check if intent recognizer is available."""
        return self._recognizer is not None


__all__ = ["IntentAlignmentWithRecognizer"]
