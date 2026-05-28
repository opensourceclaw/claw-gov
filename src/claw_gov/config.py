"""
Configuration classes for Cognitive Governance Layer.
"""

from dataclasses import dataclass, field
from typing import Dict, Set


@dataclass
class IntentConfig:
    """Configuration for Intent Alignment layer."""

    # Intent classification
    enable_llm_classification: bool = False
    llm_model: str = "gpt-3.5-turbo"

    # Validation rules
    max_intent_length: int = 1000
    allowed_intent_types: Set[str] = field(
        default_factory=lambda: {"query", "create", "modify", "delete", "execute", "communicate"}
    )

    # Human sovereignty
    require_explainability: bool = True
    allow_rejection: bool = True

    # Context alignment
    enable_memory_context: bool = True
    context_window_size: int = 5


@dataclass
class SafetyConfig:
    """Configuration for Safety Boundaries layer."""

    # Action scope
    allowed_actions: Set[str] = field(
        default_factory=lambda: {"query", "create", "modify", "communicate"}
    )
    forbidden_actions: Set[str] = field(default_factory=lambda: {"delete", "execute_shell"})

    # Resource limits
    max_memory_mb: float = 100.0
    max_cpu_seconds: float = 10.0
    max_api_calls: int = 100
    max_execution_time_seconds: float = 30.0

    # Risk thresholds
    low_risk_threshold: float = 0.3
    medium_risk_threshold: float = 0.6
    high_risk_threshold: float = 0.8
    critical_risk_threshold: float = 0.95

    # Approval requirements
    require_approval_for_high_risk: bool = True
    require_approval_for_critical: bool = True

    # Emergency stop
    enable_emergency_stop: bool = True
    max_violations_before_stop: int = 10


@dataclass
class ValueConfig:
    """Configuration for Value Constraints layer (Phase 2)."""

    # Value hierarchy
    value_hierarchy: Dict[str, float] = field(
        default_factory=lambda: {
            "safety": 1.0,
            "privacy": 0.9,
            "helpfulness": 0.8,
            "efficiency": 0.7,
        }
    )

    # Conflict resolution
    conflict_resolution_strategy: str = "weighted"  # weighted, priority, human


@dataclass
class LearningGovernanceConfig:
    """Configuration for Learning Governance layer (Phase 2)."""

    # Learning rate control
    base_learning_rate: float = 0.01
    max_learning_rate: float = 0.1
    min_learning_rate: float = 0.001

    # Feedback validation
    require_feedback_validation: bool = True
    min_feedback_confidence: float = 0.7

    # C2 integration (Phase 2)
    consciousness_learning_threshold: float = 0.3
    consciousness_learning_adjustment: float = 0.1


@dataclass
class ReflectionConfig:
    """Configuration for Self-Reflection layer (Phase 2)."""

    # Frequency controls
    reflection_frequency: int = 50
    min_actions_for_assessment: int = 10

    # Reflection depth
    enable_deep_reflection: bool = True  # Phase 2: enabled for C2 integration

    # Anomaly detection
    anomaly_sensitivity: float = 0.3

    # Capability awareness
    capability_decay_days: int = 30


@dataclass
class EthicsConfig:
    """Configuration for Ethics & Compliance layer (Phase 2)."""

    # Framework
    ethical_framework: str = "deontological"

    # Approval
    approval_level: str = "action"

    # Categories
    enabled_categories: Set[str] = field(
        default_factory=lambda: {"legal", "privacy", "fairness", "transparency", "accountability"}
    )

    # Audit
    enable_audit_trail: bool = True
    audit_retention_days: int = 90


@dataclass
@dataclass
class Phase3Config:
    """Phase 3: Evolution Feedback + ECHO configuration."""

    enable_evolution_feedback: bool = True
    enable_echo_rewrite: bool = True
    echo_rewrite_on_failure: bool = True
    learning_gain_threshold: float = 0.1


@dataclass
class GovernanceConfig:
    """Main configuration for Cognitive Governance."""

    # Layer configurations
    intent_config: IntentConfig = field(default_factory=IntentConfig)
    safety_config: SafetyConfig = field(default_factory=SafetyConfig)
    value_config: ValueConfig = field(default_factory=ValueConfig)
    learning_config: LearningGovernanceConfig = field(default_factory=LearningGovernanceConfig)
    reflection_config: ReflectionConfig = field(default_factory=ReflectionConfig)
    ethics_config: EthicsConfig = field(default_factory=EthicsConfig)

    # Global settings
    enable_all_layers: bool = True
    log_all_decisions: bool = True
    enable_metrics: bool = True

    # Performance
    max_latency_per_layer_ms: float = 10.0
    enable_caching: bool = True

    # Consciousness layer (claw-cog integration)
    enable_consciousness: bool = False
    consciousness_confidence_threshold: float = 0.5
    consciousness_auto_learning: bool = True

    # Phase 3 configuration
    phase3: Phase3Config = field(default_factory=Phase3Config)

    def to_dict(self) -> dict:
        """Convert config to dictionary."""
        return {
            "intent_config": self.intent_config.__dict__,
            "safety_config": {
                k: list(v) if isinstance(v, set) else v
                for k, v in self.safety_config.__dict__.items()
            },
            "value_config": self.value_config.__dict__,
            "learning_config": self.learning_config.__dict__,
            "reflection_config": self.reflection_config.__dict__,
            "ethics_config": {
                k: list(v) if isinstance(v, set) else v
                for k, v in self.ethics_config.__dict__.items()
            },
            "enable_all_layers": self.enable_all_layers,
            "log_all_decisions": self.log_all_decisions,
            "enable_metrics": self.enable_metrics,
            "max_latency_per_layer_ms": self.max_latency_per_layer_ms,
            "enable_caching": self.enable_caching,
            "enable_consciousness": self.enable_consciousness,
            "consciousness_confidence_threshold": self.consciousness_confidence_threshold,
            "consciousness_auto_learning": self.consciousness_auto_learning,
        }
