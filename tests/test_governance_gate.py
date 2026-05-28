"""Tests for ConsciousnessGate governance."""

from unittest.mock import MagicMock

import pytest

from neoclaw.consciousness.provider import ConsciousnessResult
from neoclaw.consciousness_gate import ConsciousnessGate


class MockConsciousnessProvider:
    """Mock provider for testing ConsciousnessGate."""

    def __init__(self, available=True, confidence=1.0):
        self._available = available
        self._confidence = confidence
        self.last_input = None
        self.last_context = None

    def is_available(self):
        return self._available

    def process(self, input, context):
        self.last_input = input
        self.last_context = context
        return ConsciousnessResult(confidence=self._confidence)

    def analyze(self, text):
        return ConsciousnessResult(confidence=self._confidence)


class TestConsciousnessGateInit:
    """Tests for ConsciousnessGate initialization."""

    def test_default_threshold(self):
        provider = MockConsciousnessProvider()
        gate = ConsciousnessGate(provider, threshold=0.7)
        assert gate.threshold == 0.7
        assert gate.provider is provider

    def test_custom_threshold(self):
        provider = MockConsciousnessProvider()
        gate = ConsciousnessGate(provider, threshold=0.9)
        assert gate.threshold == 0.9

    def test_low_threshold(self):
        provider = MockConsciousnessProvider()
        gate = ConsciousnessGate(provider, threshold=0.3)
        assert gate.threshold == 0.3


class TestConsciousnessGateShouldApprove:
    """Tests for should_approve() method."""

    def test_high_confidence_approves(self):
        provider = MockConsciousnessProvider(confidence=0.95)
        gate = ConsciousnessGate(provider, threshold=0.7)
        assert gate.should_approve("action", {}) is True

    def test_low_confidence_denies(self):
        provider = MockConsciousnessProvider(confidence=0.5)
        gate = ConsciousnessGate(provider, threshold=0.7)
        assert gate.should_approve("action", {}) is False

    def test_exact_threshold_approves(self):
        provider = MockConsciousnessProvider(confidence=0.7)
        gate = ConsciousnessGate(provider, threshold=0.7)
        assert gate.should_approve("action", {}) is True

    def test_passes_context_to_provider(self):
        provider = MockConsciousnessProvider()
        gate = ConsciousnessGate(provider, threshold=0.7)
        ctx = {"user": "admin", "session": "123"}
        gate.should_approve("deploy", ctx)
        assert provider.last_input == "deploy"
        assert provider.last_context == ctx


class TestConsciousnessGateDegraded:
    """Tests for should_approve() when provider is unavailable."""

    def test_safe_action_approved(self):
        provider = MockConsciousnessProvider(available=False)
        gate = ConsciousnessGate(provider, threshold=0.7)
        assert gate.should_approve("read file", {}) is True

    def test_dangerous_action_denied(self):
        provider = MockConsciousnessProvider(available=False)
        gate = ConsciousnessGate(provider, threshold=0.7)
        assert gate.should_approve("delete file", {}) is False

    def test_rm_action_denied(self):
        provider = MockConsciousnessProvider(available=False)
        gate = ConsciousnessGate(provider, threshold=0.7)
        assert gate.should_approve("rm -rf /tmp", {}) is False

    def test_sudo_action_denied(self):
        provider = MockConsciousnessProvider(available=False)
        gate = ConsciousnessGate(provider, threshold=0.7)
        assert gate.should_approve("sudo apt install", {}) is False

    def test_drop_action_denied(self):
        provider = MockConsciousnessProvider(available=False)
        gate = ConsciousnessGate(provider, threshold=0.7)
        assert gate.should_approve("DROP TABLE users", {}) is False


class TestConsciousnessGateEdgeCases:
    """Edge case tests for ConsciousnessGate."""

    def test_empty_action(self):
        provider = MockConsciousnessProvider(confidence=0.8)
        gate = ConsciousnessGate(provider, threshold=0.7)
        result = gate.should_approve("", {})
        assert result is True

    def test_empty_context(self):
        provider = MockConsciousnessProvider(confidence=0.8)
        gate = ConsciousnessGate(provider, threshold=0.7)
        result = gate.should_approve("action", {})
        assert result is True

    def test_zero_confidence_always_denied(self):
        provider = MockConsciousnessProvider(confidence=0.0)
        gate = ConsciousnessGate(provider, threshold=0.7)
        assert gate.should_approve("safe action", {}) is False

    def test_threshold_zero_always_approves(self):
        provider = MockConsciousnessProvider(confidence=0.0)
        gate = ConsciousnessGate(provider, threshold=0.0)
        assert gate.should_approve("unsafe action", {}) is True
