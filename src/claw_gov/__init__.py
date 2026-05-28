"""
Cognitive Governance Layer for claw-gov.

This module implements a 6-layer cognitive governance framework:
- Layer 1: Intent Alignment
- Layer 2: Value Constraints
- Layer 3: Safety Boundaries
- Layer 4: Learning Governance
- Layer 5: Self-Reflection
- Layer 6: Ethics & Compliance
"""

from claw_gov.cognitive_governance import CognitiveGovernance

# P1-2: Governance with Injection
from claw_gov.cognitive_governance_with_injection import (
    CognitiveGovernanceWithInjection,
    GovernanceResultWithInjection,
    InjectionContext,
)

# L1+: Intent Alignment with Recognizer
from claw_gov.intent_alignment_with_recognizer import IntentAlignmentWithRecognizer

# L2+: Value Constraints with Scorer
from claw_gov.value_constraints_with_scorer import ValueConstraintsWithScorer

# L4+: Learning Governance with Injection
from claw_gov.learning_governance_with_injection import (
    LearningGovernanceWithInjection,
    LearningMetricsWithInjection,
)

# Bridge (optional claw-mem integration)
from claw_gov.bridge import (
    BridgeMemory,
    ClawMemBridgeForInjection,
    InjectionBridgeResult,
)

# Config
from claw_gov.config import (
    EthicsConfig,
    GovernanceConfig,
    IntentConfig,
    LearningGovernanceConfig,
    ReflectionConfig,
    SafetyConfig,
    ValueConfig,
)

# L6: Ethics & Compliance
from claw_gov.ethics_compliance import EthicsCompliance

# L1: Intent Alignment
from claw_gov.intent_alignment import (
    IntentAlignment,
)

# L4: Learning Governance
from claw_gov.learning_governance import LearningGovernance

# Shared models
from claw_gov.models import (
    # Core
    Action,
    ActionType,
    AlignedIntent,
    Anomaly,
    AuditEntry,
    # L5 models
    BehaviorLog,
    CapabilityReport,
    ComplianceResult,
    ConflictResolution,
    ConstrainedAction,
    Context,
    EnforcedAction,
    # L6 models
    EthicalRule,
    # L4 models
    FeedbackRecord,
    GovernanceMetrics,
    # Pipeline
    GovernanceResult,
    Intent,
    LearningAdjustment,
    LearningState,
    PerformanceAssessment,
    ReflectionMetrics,
    RiskLevel,
    SafetyMetrics,
    # L3 models
    SafetyResult,
    SovereigntyCheck,
    ValidationResult,
    # L1 models
    ValueConflict,
    ValueEvaluationResult,
    Violation,
)

# L3: Safety Boundaries
from claw_gov.safety_boundaries import (
    SafetyBoundaries,
)

# L5: Self-Reflection
from claw_gov.self_reflection import SelfReflection

# L2: Value Constraints
from claw_gov.value_constraints import ValueConstraints

__all__ = [
    # Main orchestrator
    "CognitiveGovernance",
    "CognitiveGovernanceWithInjection",
    "GovernanceResultWithInjection",
    "InjectionContext",
    # Enhanced variants
    "IntentAlignmentWithRecognizer",
    "ValueConstraintsWithScorer",
    "LearningGovernanceWithInjection",
    "LearningMetricsWithInjection",
    # Bridge
    "ClawMemBridgeForInjection",
    "BridgeMemory",
    "InjectionBridgeResult",
    # Config
    "GovernanceConfig",
    "IntentConfig",
    "SafetyConfig",
    "ValueConfig",
    "LearningGovernanceConfig",
    "ReflectionConfig",
    "EthicsConfig",
    # L1
    "IntentAlignment",
    "Intent",
    "AlignedIntent",
    "ValidationResult",
    "SovereigntyCheck",
    # L2
    "ValueConstraints",
    "ValueConflict",
    "ValueEvaluationResult",
    "ConflictResolution",
    # L3
    "SafetyBoundaries",
    "SafetyResult",
    "ConstrainedAction",
    "Violation",
    "SafetyMetrics",
    # L4
    "LearningGovernance",
    "FeedbackRecord",
    "LearningState",
    "LearningAdjustment",
    # L5
    "SelfReflection",
    "BehaviorLog",
    "PerformanceAssessment",
    "CapabilityReport",
    "Anomaly",
    "ReflectionMetrics",
    # L6
    "EthicsCompliance",
    "EthicalRule",
    "ComplianceResult",
    "AuditEntry",
    "EnforcedAction",
    # Core models
    "Action",
    "ActionType",
    "RiskLevel",
    "Context",
    # Pipeline
    "GovernanceResult",
    "GovernanceMetrics",
]
