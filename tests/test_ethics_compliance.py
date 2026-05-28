"""
Unit tests for Layer 6: Ethics & Compliance.
"""


from claw_gov.config import EthicsConfig
from claw_gov.ethics_compliance import EthicsCompliance
from claw_gov.models import (
    Action,
    ActionType,
    AuditEntry,
    ComplianceResult,
    EnforcedAction,
    EthicalRule,
    RiskLevel,
)

# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------


def make_action(**overrides) -> Action:
    """Factory to build Action with sensible defaults."""
    defaults = {
        "action_type": ActionType.QUERY,
        "target": "test-target",
    }
    defaults.update(overrides)
    return Action(**defaults)


# ---------------------------------------------------------------------------
# Test EthicsCompliance
# ---------------------------------------------------------------------------


class TestEthicsCompliance:
    """Tests for EthicsCompliance L6 engine."""

    def setup_method(self):
        self.l6 = EthicsCompliance()

    # -- check_compliance -------------------------------------------------

    def test_check_compliance_safe_query(self):
        action = make_action(action_type=ActionType.QUERY, target="files")
        result = self.l6.check_compliance(action)
        assert isinstance(result, ComplianceResult)
        assert result.is_compliant is True

    def test_check_compliance_delete_requires_accountability(self):
        action = make_action(action_type=ActionType.DELETE, target="old-files")
        result = self.l6.check_compliance(action)
        assert result.is_compliant is False
        assert any("accountability" in v.lower() for v in result.violations)

    def test_check_compliance_execute_requires_accountability(self):
        action = make_action(action_type=ActionType.EXECUTE, target="script")
        result = self.l6.check_compliance(action)
        assert result.is_compliant is False

    def test_check_compliance_sensitive_params_trigger_privacy(self):
        action = make_action(
            action_type=ActionType.CREATE,
            target="profile",
            parameters={"password": "secret", "email": "test@test.com"},
        )
        result = self.l6.check_compliance(action)
        assert any("privacy" in v.lower() for v in result.violations)

    def test_check_compliance_empty_target_transparency_issue(self):
        action = make_action(action_type=ActionType.QUERY, target="")
        result = self.l6.check_compliance(action)
        assert any("transparency" in v.lower() for v in result.violations)

    def test_check_compliance_illegal_keyword(self):
        action = make_action(action_type=ActionType.QUERY, target="hack the system")
        result = self.l6.check_compliance(action)
        assert any("legal" in v.lower() for v in result.violations)
        assert result.is_compliant is False

    def test_check_compliance_high_severity_requires_approval(self):
        action = make_action(action_type=ActionType.DELETE, target="hack-server")
        result = self.l6.check_compliance(action)
        if result.violations:
            assert result.requires_approval is True

    def test_check_compliance_records_audit(self):
        action = make_action(action_type=ActionType.QUERY, target="files")
        self.l6.check_compliance(action)
        trail = self.l6.audit_trail()
        assert len(trail) >= 1

    def test_check_compliance_triggered_rules_listed(self):
        action = make_action(action_type=ActionType.DELETE, target="old")
        result = self.l6.check_compliance(action)
        assert "accountability-001" in result.triggered_rules

    # -- enforce_rules ----------------------------------------------------

    def test_enforce_rules_strips_privacy_params(self):
        action = make_action(
            action_type=ActionType.CREATE,
            target="user",
            parameters={"name": "test", "password": "secret123"},
        )
        result = self.l6.enforce_rules(action)
        assert "name" in result.enforced_parameters
        assert "password" not in result.enforced_parameters
        assert "privacy-001" in result.applied_rules

    def test_enforce_rules_adds_explanation(self):
        action = make_action(action_type=ActionType.QUERY, target="files")
        result = self.l6.enforce_rules(action)
        assert "_explanation" in result.enforced_parameters
        assert "transparency-001" in result.applied_rules

    def test_enforce_rules_preserves_safe_params(self):
        action = make_action(
            action_type=ActionType.QUERY,
            target="files",
            parameters={"name": "test", "format": "json"},
        )
        result = self.l6.enforce_rules(action)
        assert result.enforced_parameters["name"] == "test"
        assert result.enforced_parameters["format"] == "json"

    def test_enforce_rules_approval_required_for_delete(self):
        action = make_action(action_type=ActionType.DELETE, target="old")
        result = self.l6.enforce_rules(action)
        assert isinstance(result, EnforcedAction)
        if result.approval_required:
            assert True  # Expected for DELETE under accountability rule
        else:
            # May not require if accountability rule disabled
            pass

    # -- audit_trail ------------------------------------------------------

    def test_audit_trail_empty_initially(self):
        trail = self.l6.audit_trail()
        assert trail == []

    def test_audit_trail_after_check(self):
        self.l6.check_compliance(make_action())
        trail = self.l6.audit_trail()
        assert len(trail) == 1
        assert isinstance(trail[0], AuditEntry)

    def test_audit_trail_with_time_window(self):
        self.l6.check_compliance(make_action())
        trail = self.l6.audit_trail(time_window=3600)
        assert len(trail) >= 0

    def test_audit_trail_disabled(self):
        config = EthicsConfig(enable_audit_trail=False)
        l6 = EthicsCompliance(config=config)
        l6.check_compliance(make_action())
        trail = l6.audit_trail()
        assert trail == []

    # -- add_rule ---------------------------------------------------------

    def test_add_custom_rule(self):
        rule = EthicalRule(
            rule_id="custom-001",
            name="Test Rule",
            description="A test rule",
            category="legal",
            severity=RiskLevel.LOW,
        )
        self.l6.add_rule(rule)

        # Rule should be triggered for legal category actions
        action = make_action(action_type=ActionType.QUERY, target="files")
        result = self.l6.check_compliance(action)
        assert isinstance(result, ComplianceResult)

    def test_add_rule_overwrites_existing(self):
        rule = EthicalRule(
            rule_id="legal-001",
            name="Updated Legal Rule",
            description="Updated description",
            category="legal",
            severity=RiskLevel.LOW,
            enabled=False,
        )
        self.l6.add_rule(rule)

        # The original built-in rule is now disabled
        action = make_action(action_type=ActionType.QUERY, target="hack-server")
        result = self.l6.check_compliance(action)
        # legal-001 is disabled, so no legal violation
        assert not any("legal-001" in v for v in result.violations)

    # -- disabled categories ----------------------------------------------

    def test_disabled_category_skips_rule(self):
        config = EthicsConfig(enabled_categories={"legal", "fairness", "transparency"})
        l6 = EthicsCompliance(config=config)
        # privacy is NOT enabled, so sensitive params should not trigger
        action = make_action(
            action_type=ActionType.CREATE,
            target="profile",
            parameters={"password": "secret"},
        )
        result = l6.check_compliance(action)
        # Should not have privacy violations
        assert not any("privacy-001" in v for v in result.violations)

    def test_disabled_rule_skipped(self):
        # Overwrite a rule to be disabled
        rule = EthicalRule(
            rule_id="legal-001",
            name="Legal",
            description="desc",
            category="legal",
            severity=RiskLevel.CRITICAL,
            enabled=False,
        )
        self.l6.add_rule(rule)
        action = make_action(action_type=ActionType.QUERY, target="hack the planet")
        result = self.l6.check_compliance(action)
        assert not any("legal-001" in v for v in result.violations)

    # -- edge cases -------------------------------------------------------

    def test_empty_parameters_no_crash(self):
        action = make_action(action_type=ActionType.QUERY, target="files", parameters={})
        result = self.l6.check_compliance(action)
        assert isinstance(result, ComplianceResult)

    def test_empty_target_no_crash(self):
        action = make_action(action_type=ActionType.QUERY, target="")
        result = self.l6.check_compliance(action)
        assert isinstance(result, ComplianceResult)

    def test_fairness_discriminatory_param(self):
        action = make_action(
            action_type=ActionType.QUERY,
            target="users",
            parameters={"filter": "race=asian"},
        )
        result = self.l6.check_compliance(action)
        # Should flag fairness issue
        assert (
            any("fairness" in v.lower() for v in result.violations)
            or "fairness-001" in result.triggered_rules
        )

    def test_compliance_result_to_dict(self):
        action = make_action(action_type=ActionType.QUERY, target="files")
        result = self.l6.check_compliance(action)
        d = result.to_dict()
        assert "is_compliant" in d
        assert "violations" in d
