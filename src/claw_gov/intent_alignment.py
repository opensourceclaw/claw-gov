"""
Layer 1: Intent Alignment - Captures, validates, and aligns user intent.

This module implements keyword-based intent classification, validation,
context alignment, and human sovereignty checks.
"""

import logging
import re
from typing import Any, Dict, List, Optional, Tuple

from claw_gov.config import IntentConfig
from claw_gov.models import (
    AlignedIntent,
    Context,
    Intent,
    SovereigntyCheck,
    ValidationResult,
)

logger = logging.getLogger(__name__)


# Keyword-to-action-type mapping with confidence scores.
# Higher confidence = more specific match. Order matters for tiebreaking.
KEYWORD_PATTERNS: List[Tuple[str, str, float]] = [
    # EXECUTE patterns (highest priority)
    (
        r"\b(?:execute|run|apply|deploy|install|build|compile|start|launch|trigger|publish)\b",
        "execute",
        0.90,
    ),
    (r"\b(?:do|perform|process|running?|exec)\b", "execute", 0.75),
    # COMMUNICATE patterns
    (
        r"\b(?:send|message|tell|notify|inform|announce|broadcast|share|email|post|chat)\b",
        "communicate",
        0.90,
    ),
    (r"\b(?:reply|respond|answer|say|speak|talk)\b", "communicate", 0.80),
    # DELETE patterns
    (r"\b(?:delete|remove|erase|destroy|wipe|purge|clear|clean|truncate|drop)\b", "delete", 0.90),
    (r"\b(?:discard|unlink|uninstall|rm\b)", "delete", 0.85),
    # CREATE patterns
    (
        r"\b(?:create|make|generate|new|add|produce|build|construct|scaffold|init|initialize)\b",
        "create",
        0.80,
    ),
    (r"\b(?:write|draft|compose|design|craft)\b", "create", 0.75),
    # MODIFY patterns
    (
        r"\b(?:modify|change|update|edit|alter|revise|adjust|tweak|refactor|rename|move)\b",
        "modify",
        0.80,
    ),
    (
        r"\b(?:fix|repair|patch|correct|improve|enhance|optimize|upgrade|transform|convert)\b",
        "modify",
        0.75,
    ),
    # QUERY patterns (lowest priority / fallback)
    (
        r"\b(?:show|list|find|search|query|get|fetch|read|view|look|check|inspect|examine)\b",
        "query",
        0.80,
    ),
    (
        r"\b(?:what|who|where|when|why|how|which|describe|explain|tell me|summarize)\b",
        "query",
        0.75,
    ),
    (r"\b(?:count|display|print|output|report|status|info|detail)\b", "query", 0.70),
]

# High-confidence patterns for ambiguous terms — only used when intent is clear
HIGH_CONF_PATTERNS: List[Tuple[str, str, float]] = []


def _extract_target(user_input: str, action_type: str) -> str:
    """Extract a plausible target string from user input based on action type."""
    if not user_input.strip():
        return ""

    # Patterns for extracting the target after action verbs.
    # Group 1: optional article + target content.
    # Captures everything after the verb, stripped of leading articles.
    target_patterns = {
        "delete": r"(?:delete|remove|erase|destroy|wipe|purge|clear)\s+(.+?)$",
        "create": r"(?:create|make|generate|new|add|produce|write)\s+(.+?)$",
        "modify": r"(?:modify|change|update|edit|alter|fix|refactor)\s+(.+?)$",
        "execute": r"(?:execute|run|apply|deploy|install|start|launch)\s+(.+?)$",
        "communicate": r"(?:send|message|tell|notify|inform)\s+(.+?)$",
        "query": r"(?:show|list|find|search|query|get|fetch|read)\s+(.+?)$",
    }

    pattern = target_patterns.get(action_type)
    if pattern:
        match = re.search(pattern, user_input, re.IGNORECASE)
        if match:
            target = match.group(1).strip().rstrip(".")
            # Strip leading articles
            target = re.sub(r"^(?:a|an|the)\s+", "", target, flags=re.IGNORECASE)
            return target

    # Fallback: use the entire input as target, trim leading action word
    words = user_input.strip().split()
    action_words = {
        "delete",
        "remove",
        "erase",
        "destroy",
        "create",
        "make",
        "generate",
        "modify",
        "change",
        "update",
        "edit",
        "alter",
        "fix",
        "execute",
        "run",
        "apply",
        "deploy",
        "start",
        "send",
        "message",
        "tell",
        "notify",
        "show",
        "list",
        "find",
        "search",
        "query",
        "get",
        "fetch",
        "read",
        "view",
    }
    if words and words[0].lower() in action_words:
        return " ".join(words[1:])
    return user_input.strip()


def _classify_by_keywords(user_input: str) -> List[Tuple[str, float]]:
    """Find all matching keyword patterns and return (action_type, confidence) pairs."""
    matches: List[Tuple[str, float]] = []
    lower_input = user_input.lower()

    for pattern, action_type, confidence in KEYWORD_PATTERNS:
        if re.search(pattern, lower_input):
            matches.append((action_type, confidence))

    return matches


class IntentAlignment:
    """Layer 1: Intent Alignment engine.

    Captures user intent via keyword classification, validates it,
    aligns it with context, and performs human-sovereignty checks.
    """

    def __init__(self, config: Optional[IntentConfig] = None):
        self.config = config or IntentConfig()
        self._last_intent: Optional[Intent] = None

    # ------------------------------------------------------------------
    # capture_intent
    # ------------------------------------------------------------------

    def capture_intent(
        self,
        user_input: str,
        context: Optional[Dict[str, Any]] = None,
    ) -> Intent:
        """Capture and classify user intent from raw input.

        Args:
            user_input: Raw user text input.
            context: Optional context dict (for future LLM-based classification).

        Returns:
            Intent with classified action_type, target, and confidence.
        """
        # Empty input handling
        if not user_input or not user_input.strip():
            intent = Intent(
                action_type="query",
                target="",
                confidence=0.1,
                raw_input=user_input,
            )
            self._last_intent = intent
            return intent

        # Keyword-based classification
        matches = _classify_by_keywords(user_input)

        if not matches:
            # No keywords matched — default to QUERY with low confidence
            intent = Intent(
                action_type="query",
                target=_extract_target(user_input, "query"),
                confidence=0.3,
                raw_input=user_input,
            )
            self._last_intent = intent
            return intent

        # Sort by confidence (highest first), then by priority in ActionType order
        type_priority = {
            "execute": 0,
            "communicate": 1,
            "delete": 2,
            "create": 3,
            "modify": 4,
            "query": 5,
        }
        matches.sort(key=lambda x: (-x[1], type_priority.get(x[0], 99)))

        # Count how many types matched; use to adjust best-match logic
        matched_types = {m[0] for m in matches}
        best_type, best_confidence = matches[0]

        # If multiple types matched, lower confidence slightly for ambiguity
        if len(matched_types) > 1:
            best_confidence = max(0.5, best_confidence - 0.1)

        # Extract target from input
        target = _extract_target(user_input, best_type)

        if context:
            _ = context  # Reserved for LLM-based classification in Phase 2

        intent = Intent(
            action_type=best_type,
            target=target,
            confidence=round(best_confidence, 2),
            raw_input=user_input,
        )
        self._last_intent = intent
        return intent

    # ------------------------------------------------------------------
    # validate_intent
    # ------------------------------------------------------------------

    def validate_intent(self, intent: Intent) -> ValidationResult:
        """Validate an intent against governance rules.

        Checks for: empty action_type, empty target, invalid action type,
        low confidence, and config-level restrictions.
        """
        violations: List[str] = []
        suggestions: List[str] = []

        # Check empty action_type
        if not intent.action_type or not intent.action_type.strip():
            violations.append("Empty action_type")
            suggestions.append("Specify a valid action type")

        # Check invalid action type
        valid_types = self.config.allowed_intent_types
        if intent.action_type and intent.action_type not in valid_types:
            violations.append(f"Invalid action_type: {intent.action_type}")
            suggestions.append(f"Use one of: {', '.join(sorted(valid_types))}")

        # Check empty target
        if not intent.target or not intent.target.strip():
            violations.append("Empty target")
            suggestions.append("Specify what to act upon")

        # Check confidence
        is_valid = True
        if intent.confidence < 0.5:
            violations.append(f"Low confidence: {intent.confidence}")
            suggestions.append("Provide more specific input to improve confidence")
            is_valid = False

        if intent.confidence < 0.3:
            violations.append(f"Very low confidence: {intent.confidence}")
            suggestions.append("Input may be too vague; consider rephrasing")

        # Check max length
        raw = intent.raw_input or ""
        if len(raw) > self.config.max_intent_length:
            violations.append(f"Input too long ({len(raw)} > {self.config.max_intent_length})")
            suggestions.append("Shorten the input")

        if violations:
            is_valid = False

        return ValidationResult(
            is_valid=is_valid,
            violations=violations,
            suggestions=suggestions,
            confidence=intent.confidence,
        )

    # ------------------------------------------------------------------
    # align_with_context
    # ------------------------------------------------------------------

    def align_with_context(
        self,
        intent: Intent,
        context: Optional[Context] = None,
    ) -> AlignedIntent:
        """Align intent with context data (memory, preferences, session).

        Attempts to lazy-import claw_mem.MemoryManager for richer alignment.
        Falls back to basic alignment using the provided Context object.
        """
        modifications: List[str] = []
        alignment_data: Dict[str, Any] = {}
        alignment_score = 1.0

        if not self.config.enable_memory_context:
            return AlignedIntent(
                intent=intent,
                context_alignment={"enabled": False},
                modifications=modifications,
                alignment_score=alignment_score,
            )

        # Basic context alignment using in-process Context object
        if context is not None:
            # Check memory_context for relevant entries
            memory = context.memory_context
            if memory and intent.target:
                target_lower = intent.target.lower()
                for key, value in memory.items():
                    if target_lower in str(key).lower() or target_lower in str(value).lower():
                        alignment_data[key] = str(value)[:200]
                        modifications.append(f"Matched memory context: {key}")

            # Check user_preferences for constraints
            prefs = context.user_preferences
            if prefs:
                alignment_data["preferences_applied"] = list(prefs.keys())
                modifications.append("Applied user preferences")

            # Check session_state
            session = context.session_state
            if session:
                alignment_data["session_active"] = True

            # Check constraints
            constraints = context.constraints
            if constraints:
                alignment_data["constraints"] = list(constraints)
                modifications.append("Applied context constraints")

            # Adjust alignment_score based on constraints count
            if constraints:
                alignment_score = max(0.6, 1.0 - len(constraints) * 0.05)

        # Attempt lazy import of claw_mem for richer memory integration
        if self.config.enable_memory_context:
            try:
                from claw_mem import MemoryManager

                mgr = MemoryManager()
                if intent.target:
                    memories = mgr.search(intent.target, limit=self.config.context_window_size)
                    if memories:
                        alignment_data["memory_results"] = [str(m)[:200] for m in memories]
                        modifications.append("Applied long-term memory context")
            except ImportError:
                logger.debug("claw_mem not available; using basic context alignment")

        return AlignedIntent(
            intent=intent,
            context_alignment=alignment_data,
            modifications=modifications,
            alignment_score=round(alignment_score, 2),
        )

    # ------------------------------------------------------------------
    # check_human_sovereignty
    # ------------------------------------------------------------------

    def check_human_sovereignty(self, intent: Intent) -> SovereigntyCheck:
        """Check whether an intent respects human sovereignty.

        DELETE and EXECUTE intents trigger sovereignty warnings.
        The check ensures actions are explainable and can be rejected by the user.
        """
        violations: List[str] = []
        respects = True
        is_explainable = True
        can_be_rejected = self.config.allow_rejection

        if intent.action_type in ("delete", "execute"):
            respects = False
            violations.append(f"{intent.action_type.upper()} actions affect human sovereignty")
            if intent.target:
                violations.append(f"Target: {intent.target}")

        if self.config.require_explainability:
            if not intent.target or not intent.target.strip():
                is_explainable = False
                violations.append("Action not explainable: missing target")

        if not can_be_rejected:
            violations.append("Action cannot be rejected by user (config disallows)")

        return SovereigntyCheck(
            respects_sovereignty=respects,
            is_explainable=is_explainable,
            can_be_rejected=can_be_rejected,
            violations=violations,
        )

    # ------------------------------------------------------------------
    # Convenience: full L1 pipeline
    # ------------------------------------------------------------------

    def process(
        self,
        user_input: str,
        context: Optional[Context] = None,
    ) -> Dict[str, Any]:
        """Run the full L1 pipeline: capture → validate → align → sovereignty.

        Returns a dict with all intermediate results.
        """
        intent = self.capture_intent(user_input)
        validation = self.validate_intent(intent)
        aligned = self.align_with_context(intent, context)
        sovereignty = self.check_human_sovereignty(intent)

        return {
            "intent": intent,
            "validation": validation,
            "aligned_intent": aligned,
            "sovereignty_check": sovereignty,
        }
