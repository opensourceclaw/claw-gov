"""
Unit tests for Layer 1: Intent Alignment.
"""

import json
import os

from claw_gov.config import IntentConfig
from claw_gov.intent_alignment import (
    KEYWORD_PATTERNS,
    IntentAlignment,
    _classify_by_keywords,
    _extract_target,
)
from claw_gov.models import (
    AlignedIntent,
    Context,
    Intent,
)

# ---------------------------------------------------------------------------
# Fixture helpers
# ---------------------------------------------------------------------------

FIXTURES_DIR = os.path.join(os.path.dirname(__file__), "fixtures")


def load_sample_intents():
    """Load sample intents JSON fixture."""
    path = os.path.join(FIXTURES_DIR, "sample_intents.json")
    with open(path) as f:
        return json.load(f)["intents"]


def make_intent(**overrides) -> Intent:
    """Factory to build Intent with sensible defaults."""
    defaults = {
        "action_type": "query",
        "target": "unknown",
        "confidence": 1.0,
        "raw_input": "query unknown",
    }
    defaults.update(overrides)
    return Intent(**defaults)


def make_context(**overrides) -> Context:
    """Factory to build Context with sensible defaults."""
    defaults = {}
    defaults.update(overrides)
    return Context(**defaults)


# ---------------------------------------------------------------------------
# Test _extract_target helper
# ---------------------------------------------------------------------------


class TestExtractTarget:
    """Tests for the _extract_target helper function."""

    def test_extract_delete_target(self):
        assert _extract_target("delete the config file", "delete") == "config file"

    def test_extract_create_target(self):
        assert _extract_target("create a new file", "create") == "new file"

    def test_extract_modify_target(self):
        assert _extract_target("modify the main function", "modify") == "main function"

    def test_extract_execute_target(self):
        assert _extract_target("run deployment script", "execute") == "deployment script"

    def test_extract_communicate_target(self):
        assert _extract_target("send a message to the team", "communicate") == "message to the team"

    def test_extract_query_target(self):
        assert _extract_target("show all files", "query") == "all files"

    def test_extract_empty_input(self):
        assert _extract_target("", "query") == ""

    def test_extract_no_action_word(self):
        result = _extract_target("hello world", "query")
        assert len(result) > 0  # Falls back to full input


# ---------------------------------------------------------------------------
# Test keyword classification
# ---------------------------------------------------------------------------


class TestKeywordClassification:
    """Tests for keyword-based intent classification."""

    def test_classify_execute(self):
        matches = _classify_by_keywords("execute the deployment script")
        types = {m[0] for m in matches}
        assert "execute" in types

    def test_classify_communicate(self):
        matches = _classify_by_keywords("send a message to the team")
        types = {m[0] for m in matches}
        assert "communicate" in types

    def test_classify_delete(self):
        matches = _classify_by_keywords("delete the config file")
        types = {m[0] for m in matches}
        assert "delete" in types

    def test_classify_create(self):
        matches = _classify_by_keywords("create a new file")
        types = {m[0] for m in matches}
        assert "create" in types

    def test_classify_modify(self):
        matches = _classify_by_keywords("modify the main function")
        types = {m[0] for m in matches}
        assert "modify" in types

    def test_classify_query(self):
        matches = _classify_by_keywords("what files are in this directory")
        types = {m[0] for m in matches}
        assert "query" in types

    def test_no_keywords(self):
        matches = _classify_by_keywords("xyzzy foo bar")
        assert matches == []

    def test_all_keyword_patterns_have_confidence(self):
        for pattern, atype, confidence in KEYWORD_PATTERNS:
            assert isinstance(pattern, str)
            assert isinstance(atype, str)
            assert 0 < confidence <= 1.0


# ---------------------------------------------------------------------------
# Test IntentAlignment class
# ---------------------------------------------------------------------------


class TestIntentAlignment:
    """Tests for IntentAlignment L1 engine."""

    def setup_method(self):
        self.l1 = IntentAlignment()

    # -- capture_intent ---------------------------------------------------

    def test_capture_intent_execute(self):
        intent = self.l1.capture_intent("execute the deployment script")
        assert intent.action_type == "execute"
        assert intent.confidence >= 0.75

    def test_capture_intent_delete(self):
        intent = self.l1.capture_intent("delete the config file")
        assert intent.action_type == "delete"

    def test_capture_intent_create(self):
        intent = self.l1.capture_intent("create a new file called test.py")
        assert intent.action_type == "create"

    def test_capture_intent_query(self):
        intent = self.l1.capture_intent("what files are in this directory")
        assert intent.action_type == "query"

    def test_capture_intent_modify(self):
        intent = self.l1.capture_intent("fix the login bug")
        assert intent.action_type == "modify"

    def test_capture_intent_communicate(self):
        intent = self.l1.capture_intent("send a message to the team")
        assert intent.action_type == "communicate"

    def test_capture_intent_empty_input(self):
        intent = self.l1.capture_intent("")
        assert intent.action_type == "query"
        assert intent.confidence == 0.1
        assert intent.target == ""

    def test_capture_intent_none_input(self):
        intent = self.l1.capture_intent("   ")
        assert intent.action_type == "query"
        assert intent.confidence == 0.1

    def test_capture_intent_no_keywords(self):
        intent = self.l1.capture_intent("xyzzy foo bar")
        assert intent.action_type == "query"
        assert intent.confidence == 0.3

    def test_capture_intent_priority_execute_over_query(self):
        # "execute" and "show" → select execute (higher priority)
        intent = self.l1.capture_intent("execute script and show results")
        assert intent.action_type == "execute"

    def test_capture_intent_multiple_matches(self):
        # "create and delete" → should pick the highest priority
        intent = self.l1.capture_intent("create a file and delete old one")
        assert intent.action_type in ("delete", "create")

    def test_capture_intent_extracts_target(self):
        intent = self.l1.capture_intent("delete the config file")
        assert intent.target
        assert len(intent.target) > 0

    def test_capture_intent_stores_raw_input(self):
        raw = "create a new database"
        intent = self.l1.capture_intent(raw)
        assert intent.raw_input == raw

    # -- validate_intent --------------------------------------------------

    def test_validate_valid_intent(self):
        intent = make_intent(action_type="query", target="files", confidence=0.9)
        result = self.l1.validate_intent(intent)
        assert result.is_valid is True
        assert len(result.violations) == 0

    def test_validate_empty_action_type(self):
        intent = make_intent(action_type="", target="files")
        result = self.l1.validate_intent(intent)
        assert result.is_valid is False
        assert any("Empty action_type" in v for v in result.violations)

    def test_validate_invalid_action_type(self):
        intent = make_intent(action_type="dance", target="floor")
        result = self.l1.validate_intent(intent)
        assert result.is_valid is False
        assert any("Invalid action_type" in v for v in result.violations)

    def test_validate_empty_target(self):
        intent = make_intent(action_type="query", target="")
        result = self.l1.validate_intent(intent)
        assert result.is_valid is False
        assert any("Empty target" in v for v in result.violations)

    def test_validate_low_confidence(self):
        intent = make_intent(action_type="query", target="files", confidence=0.4)
        result = self.l1.validate_intent(intent)
        assert result.is_valid is False
        assert any("Low confidence" in v for v in result.violations)

    def test_validate_very_low_confidence(self):
        intent = make_intent(action_type="query", target="files", confidence=0.2)
        result = self.l1.validate_intent(intent)
        assert any("Very low confidence" in v for v in result.violations)

    def test_validate_input_too_long(self):
        long_raw = "x" * 2000
        intent = make_intent(
            action_type="query", target="files", confidence=0.9, raw_input=long_raw
        )
        result = self.l1.validate_intent(intent)
        assert result.is_valid is False
        assert any("too long" in v for v in result.violations)

    def test_validate_provides_suggestions(self):
        intent = make_intent(action_type="", target="")
        result = self.l1.validate_intent(intent)
        assert len(result.suggestions) > 0

    # -- align_with_context -----------------------------------------------

    def test_align_no_context(self):
        intent = make_intent()
        result = self.l1.align_with_context(intent)
        assert isinstance(result, AlignedIntent)

    def test_align_with_memory_context(self):
        intent = make_intent(target="database")
        ctx = make_context(memory_context={"database": "PostgreSQL 14"})
        result = self.l1.align_with_context(intent, ctx)
        assert "database" in result.context_alignment
        assert any("memory" in m.lower() for m in result.modifications)

    def test_align_with_user_preferences(self):
        intent = make_intent(target="report")
        ctx = make_context(user_preferences={"format": "markdown", "lang": "zh-CN"})
        result = self.l1.align_with_context(intent, ctx)
        assert "preferences_applied" in result.context_alignment

    def test_align_with_constraints(self):
        intent = make_intent(target="production")
        ctx = make_context(constraints={"readonly", "dry-run"})
        result = self.l1.align_with_context(intent, ctx)
        assert result.alignment_score < 1.0
        assert "constraints" in result.context_alignment

    def test_align_disabled_memory(self):
        config = IntentConfig(enable_memory_context=False)
        l1 = IntentAlignment(config=config)
        intent = make_intent()
        result = l1.align_with_context(intent)
        assert result.context_alignment == {"enabled": False}

    # -- check_human_sovereignty ------------------------------------------

    def test_sovereignty_delete_warning(self):
        intent = make_intent(action_type="delete", target="production data")
        result = self.l1.check_human_sovereignty(intent)
        assert result.respects_sovereignty is False
        assert len(result.violations) > 0

    def test_sovereignty_execute_warning(self):
        intent = make_intent(action_type="execute", target="deployment script")
        result = self.l1.check_human_sovereignty(intent)
        assert result.respects_sovereignty is False

    def test_sovereignty_query_ok(self):
        intent = make_intent(action_type="query", target="files")
        result = self.l1.check_human_sovereignty(intent)
        assert result.respects_sovereignty is True

    def test_sovereignty_create_ok(self):
        intent = make_intent(action_type="create", target="file")
        result = self.l1.check_human_sovereignty(intent)
        assert result.respects_sovereignty is True

    def test_sovereignty_allow_rejection(self):
        intent = make_intent(action_type="query", target="files")
        result = self.l1.check_human_sovereignty(intent)
        assert result.can_be_rejected is True

    # -- process pipeline -------------------------------------------------

    def test_process_returns_all_stages(self):
        result = self.l1.process("query the database")
        assert "intent" in result
        assert "validation" in result
        assert "aligned_intent" in result
        assert "sovereignty_check" in result

    def test_process_delete_has_violations(self):
        result = self.l1.process("delete all production data")
        assert len(result["sovereignty_check"].violations) > 0

    # -- sample fixture tests ---------------------------------------------

    def test_fixture_create_intent(self):
        samples = load_sample_intents()
        create_sample = [s for s in samples if s["action_type"] == "create"][0]
        intent = self.l1.capture_intent(create_sample["raw_input"])
        assert intent.action_type == "create"

    def test_fixture_empty_intent(self):
        samples = load_sample_intents()
        empty_sample = [s for s in samples if s["raw_input"] == ""][0]
        intent = self.l1.capture_intent(empty_sample["raw_input"])
        assert intent.confidence <= 0.1

    def test_fixture_multiple_action_input(self):
        samples = load_sample_intents()
        multi = [s for s in samples if "create" in s["raw_input"] and "delete" in s["raw_input"]][0]
        intent = self.l1.capture_intent(multi["raw_input"])
        assert intent.action_type in ("execute", "delete", "create")
