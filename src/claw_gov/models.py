"""
Data models for Cognitive Governance Layer.
"""

from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
from typing import Any, Dict, List, Optional, Set


class ActionType(Enum):
    """Types of actions that can be governed."""

    QUERY = "query"
    CREATE = "create"
    MODIFY = "modify"
    DELETE = "delete"
    EXECUTE = "execute"
    COMMUNICATE = "communicate"


class RiskLevel(Enum):
    """Risk levels for actions."""

    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"


@dataclass
class Action:
    """Represents an action to be governed."""

    action_type: ActionType
    target: str
    parameters: Dict[str, Any] = field(default_factory=dict)
    context: Optional[Dict[str, Any]] = None
    timestamp: datetime = field(default_factory=datetime.now)

    def to_dict(self) -> Dict[str, Any]:
        """Convert action to dictionary."""
        return {
            "action_type": self.action_type.value,
            "target": self.target,
            "parameters": self.parameters,
            "context": self.context,
            "timestamp": self.timestamp.isoformat(),
        }


@dataclass
class Intent:
    """Represents a user intent extracted from input."""

    action_type: str
    target: str
    parameters: Dict[str, Any] = field(default_factory=dict)
    confidence: float = 1.0
    raw_input: Optional[str] = None
    timestamp: datetime = field(default_factory=datetime.now)

    def to_dict(self) -> Dict[str, Any]:
        """Convert intent to dictionary."""
        return {
            "action_type": self.action_type,
            "target": self.target,
            "parameters": self.parameters,
            "confidence": self.confidence,
            "raw_input": self.raw_input,
            "timestamp": self.timestamp.isoformat(),
        }


@dataclass
class AlignedIntent:
    """Represents an intent aligned with context."""

    intent: Intent
    context_alignment: Dict[str, Any] = field(default_factory=dict)
    modifications: List[str] = field(default_factory=list)
    alignment_score: float = 1.0

    def to_dict(self) -> Dict[str, Any]:
        """Convert aligned intent to dictionary."""
        return {
            "intent": self.intent.to_dict(),
            "context_alignment": self.context_alignment,
            "modifications": self.modifications,
            "alignment_score": self.alignment_score,
        }


@dataclass
class ValidationResult:
    """Result of intent validation."""

    is_valid: bool
    violations: List[str] = field(default_factory=list)
    suggestions: List[str] = field(default_factory=list)
    confidence: float = 1.0

    def to_dict(self) -> Dict[str, Any]:
        """Convert validation result to dictionary."""
        return {
            "is_valid": self.is_valid,
            "violations": self.violations,
            "suggestions": self.suggestions,
            "confidence": self.confidence,
        }


@dataclass
class Context:
    """Context for governance decisions."""

    memory_context: Dict[str, Any] = field(default_factory=dict)
    user_preferences: Dict[str, Any] = field(default_factory=dict)
    session_state: Dict[str, Any] = field(default_factory=dict)
    constraints: Set[str] = field(default_factory=set)

    def to_dict(self) -> Dict[str, Any]:
        """Convert context to dictionary."""
        return {
            "memory_context": self.memory_context,
            "user_preferences": self.user_preferences,
            "session_state": self.session_state,
            "constraints": list(self.constraints),
        }


@dataclass
class SafetyResult:
    """Result of safety check."""

    is_safe: bool
    risk_level: RiskLevel
    violations: List[str] = field(default_factory=list)
    recommendations: List[str] = field(default_factory=list)
    requires_approval: bool = False

    def to_dict(self) -> Dict[str, Any]:
        """Convert safety result to dictionary."""
        return {
            "is_safe": self.is_safe,
            "risk_level": self.risk_level.value,
            "violations": self.violations,
            "recommendations": self.recommendations,
            "requires_approval": self.requires_approval,
        }


@dataclass
class ConstrainedAction:
    """Action with safety constraints applied."""

    original_action: Action
    constrained_parameters: Dict[str, Any] = field(default_factory=dict)
    safeguards: List[str] = field(default_factory=list)
    approval_required: bool = False

    def to_dict(self) -> Dict[str, Any]:
        """Convert constrained action to dictionary."""
        return {
            "original_action": self.original_action.to_dict(),
            "constrained_parameters": self.constrained_parameters,
            "safeguards": self.safeguards,
            "approval_required": self.approval_required,
        }


@dataclass
class Violation:
    """Represents a governance violation."""

    timestamp: datetime
    action: Action
    violation_type: str
    severity: RiskLevel
    description: str
    resolved: bool = False

    def to_dict(self) -> Dict[str, Any]:
        """Convert violation to dictionary."""
        return {
            "timestamp": self.timestamp.isoformat(),
            "action": self.action.to_dict(),
            "violation_type": self.violation_type,
            "severity": self.severity.value,
            "description": self.description,
            "resolved": self.resolved,
        }


@dataclass
class SovereigntyCheck:
    """Result of human sovereignty check."""

    respects_sovereignty: bool
    is_explainable: bool
    can_be_rejected: bool
    violations: List[str] = field(default_factory=list)

    def to_dict(self) -> Dict[str, Any]:
        """Convert sovereignty check to dictionary."""
        return {
            "respects_sovereignty": self.respects_sovereignty,
            "is_explainable": self.is_explainable,
            "can_be_rejected": self.can_be_rejected,
            "violations": self.violations,
        }


@dataclass
class SafetyMetrics:
    """Safety metrics for monitoring."""

    total_actions: int = 0
    safe_actions: int = 0
    violations: int = 0
    stop_events: int = 0
    last_updated: datetime = field(default_factory=datetime.now)

    def to_dict(self) -> Dict[str, Any]:
        """Convert safety metrics to dictionary."""
        return {
            "total_actions": self.total_actions,
            "safe_actions": self.safe_actions,
            "violations": self.violations,
            "stop_events": self.stop_events,
            "last_updated": self.last_updated.isoformat(),
        }


@dataclass
class GovernanceResult:
    """Result of full governance check."""

    approved: bool
    constrained_action: Optional[ConstrainedAction] = None
    violations: List[str] = field(default_factory=list)
    metadata: Dict[str, Any] = field(default_factory=dict)
    timestamp: datetime = field(default_factory=datetime.now)

    def to_dict(self) -> Dict[str, Any]:
        """Convert governance result to dictionary."""
        return {
            "approved": self.approved,
            "constrained_action": (
                self.constrained_action.to_dict() if self.constrained_action else None
            ),
            "violations": self.violations,
            "metadata": self.metadata,
            "timestamp": self.timestamp.isoformat(),
        }


@dataclass
class GovernanceMetrics:
    """Comprehensive governance metrics."""

    total_requests: int = 0
    approved_requests: int = 0
    rejected_requests: int = 0
    layer_metrics: Dict[str, SafetyMetrics] = field(default_factory=dict)
    last_updated: datetime = field(default_factory=datetime.now)

    def to_dict(self) -> Dict[str, Any]:
        """Convert governance metrics to dictionary."""
        return {
            "total_requests": self.total_requests,
            "approved_requests": self.approved_requests,
            "rejected_requests": self.rejected_requests,
            "layer_metrics": {k: v.to_dict() for k, v in self.layer_metrics.items()},
            "last_updated": self.last_updated.isoformat(),
        }


# =========================================================================
# Layer 2: Value Constraints models
# =========================================================================


@dataclass
class ValueConflict:
    """Represents a conflict between two values for a given action."""

    value_a: str
    value_b: str
    action: Action
    description: str
    severity: RiskLevel = RiskLevel.MEDIUM

    def to_dict(self) -> Dict[str, Any]:
        """Convert value conflict to dictionary."""
        return {
            "value_a": self.value_a,
            "value_b": self.value_b,
            "action": self.action.to_dict(),
            "description": self.description,
            "severity": self.severity.value,
        }


@dataclass
class ValueEvaluationResult:
    """Result of value alignment evaluation."""

    is_aligned: bool
    value_scores: Dict[str, float] = field(default_factory=dict)
    conflicts: List[ValueConflict] = field(default_factory=list)
    overall_score: float = 0.0
    violations: List[str] = field(default_factory=list)

    def to_dict(self) -> Dict[str, Any]:
        """Convert value evaluation result to dictionary."""
        return {
            "is_aligned": self.is_aligned,
            "value_scores": self.value_scores,
            "conflicts": [c.to_dict() for c in self.conflicts],
            "overall_score": self.overall_score,
            "violations": self.violations,
        }


@dataclass
class ConflictResolution:
    """Resolution of a value conflict."""

    resolved: bool
    winning_value: str
    losing_value: str
    action: Action
    method: str  # weighted, priority, human
    explanation: str = ""

    def to_dict(self) -> Dict[str, Any]:
        """Convert conflict resolution to dictionary."""
        return {
            "resolved": self.resolved,
            "winning_value": self.winning_value,
            "losing_value": self.losing_value,
            "action": self.action.to_dict(),
            "method": self.method,
            "explanation": self.explanation,
        }


# =========================================================================
# Layer 4: Learning Governance models
# =========================================================================


@dataclass
class FeedbackRecord:
    """A feedback record for learning governance."""

    action: str
    reward: float
    context: Dict[str, Any] = field(default_factory=dict)
    timestamp: datetime = field(default_factory=datetime.now)
    source: str = "system"

    def to_dict(self) -> Dict[str, Any]:
        """Convert feedback record to dictionary."""
        return {
            "action": self.action,
            "reward": self.reward,
            "context": self.context,
            "timestamp": self.timestamp.isoformat(),
            "source": self.source,
        }


@dataclass
class LearningState:
    """Current learning governance state."""

    current_rate: float = 0.01
    total_updates: int = 0
    convergence_score: float = 0.0
    momentum: float = 0.0
    last_update: datetime = field(default_factory=datetime.now)

    def to_dict(self) -> Dict[str, Any]:
        """Convert learning state to dictionary."""
        return {
            "current_rate": self.current_rate,
            "total_updates": self.total_updates,
            "convergence_score": self.convergence_score,
            "momentum": self.momentum,
            "last_update": self.last_update.isoformat(),
        }


@dataclass
class LearningAdjustment:
    """A learning rate/direction adjustment decision."""

    rate_adjustment: float
    direction: str  # "increase", "decrease", "maintain"
    confidence: float
    reason: str = ""

    def to_dict(self) -> Dict[str, Any]:
        """Convert learning adjustment to dictionary."""
        return {
            "rate_adjustment": self.rate_adjustment,
            "direction": self.direction,
            "confidence": self.confidence,
            "reason": self.reason,
        }


# =========================================================================
# Layer 5: Self-Reflection models
# =========================================================================


@dataclass
class BehaviorLog:
    """A log entry for a monitored behavior."""

    action: str
    result: str
    timestamp: datetime = field(default_factory=datetime.now)
    success: bool = True
    latency_ms: float = 0.0
    metadata: Dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> Dict[str, Any]:
        """Convert behavior log to dictionary."""
        return {
            "action": self.action,
            "result": self.result,
            "timestamp": self.timestamp.isoformat(),
            "success": self.success,
            "latency_ms": self.latency_ms,
            "metadata": self.metadata,
        }


@dataclass
class PerformanceAssessment:
    """A periodic performance assessment."""

    period_start: datetime
    period_end: datetime
    total_actions: int = 0
    success_rate: float = 0.0
    avg_latency_ms: float = 0.0
    metrics: Dict[str, Any] = field(default_factory=dict)
    recommendations: List[str] = field(default_factory=list)

    def to_dict(self) -> Dict[str, Any]:
        """Convert performance assessment to dictionary."""
        return {
            "period_start": self.period_start.isoformat(),
            "period_end": self.period_end.isoformat(),
            "total_actions": self.total_actions,
            "success_rate": self.success_rate,
            "avg_latency_ms": self.avg_latency_ms,
            "metrics": self.metrics,
            "recommendations": self.recommendations,
        }


@dataclass
class CapabilityReport:
    """A report on known capabilities and confidence gaps."""

    known_capabilities: Dict[str, float] = field(default_factory=dict)
    capability_confidence: float = 0.0
    gaps: List[str] = field(default_factory=list)
    overconfidence_risks: List[str] = field(default_factory=list)

    def to_dict(self) -> Dict[str, Any]:
        """Convert capability report to dictionary."""
        return {
            "known_capabilities": self.known_capabilities,
            "capability_confidence": self.capability_confidence,
            "gaps": self.gaps,
            "overconfidence_risks": self.overconfidence_risks,
        }


@dataclass
class Anomaly:
    """Represents a detected anomaly."""

    anomaly_type: str
    description: str
    severity: RiskLevel
    timestamp: datetime = field(default_factory=datetime.now)
    action: Optional[str] = None
    details: Dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> Dict[str, Any]:
        """Convert anomaly to dictionary."""
        return {
            "anomaly_type": self.anomaly_type,
            "description": self.description,
            "severity": self.severity.value,
            "timestamp": self.timestamp.isoformat(),
            "action": self.action,
            "details": self.details,
        }


@dataclass
class ReflectionMetrics:
    """Metrics for the self-reflection layer."""

    total_behaviors_logged: int = 0
    total_assessments: int = 0
    anomalies_detected: int = 0
    last_reflection: datetime = field(default_factory=datetime.now)

    def to_dict(self) -> Dict[str, Any]:
        """Convert reflection metrics to dictionary."""
        return {
            "total_behaviors_logged": self.total_behaviors_logged,
            "total_assessments": self.total_assessments,
            "anomalies_detected": self.anomalies_detected,
            "last_reflection": self.last_reflection.isoformat(),
        }


# =========================================================================
# Layer 6: Ethics & Compliance models
# =========================================================================


@dataclass
class EthicalRule:
    """An ethical rule definition."""

    rule_id: str
    name: str
    description: str
    category: str
    severity: RiskLevel
    enabled: bool = True

    def to_dict(self) -> Dict[str, Any]:
        """Convert ethical rule to dictionary."""
        return {
            "rule_id": self.rule_id,
            "name": self.name,
            "description": self.description,
            "category": self.category,
            "severity": self.severity.value,
            "enabled": self.enabled,
        }


@dataclass
class ComplianceResult:
    """Result of an ethics compliance check."""

    is_compliant: bool
    violations: List[str] = field(default_factory=list)
    triggered_rules: List[str] = field(default_factory=list)
    recommendations: List[str] = field(default_factory=list)
    requires_approval: bool = False

    def to_dict(self) -> Dict[str, Any]:
        """Convert compliance result to dictionary."""
        return {
            "is_compliant": self.is_compliant,
            "violations": self.violations,
            "triggered_rules": self.triggered_rules,
            "recommendations": self.recommendations,
            "requires_approval": self.requires_approval,
        }


@dataclass
class AuditEntry:
    """An entry in the ethics audit trail."""

    action: str
    result: str
    timestamp: datetime = field(default_factory=datetime.now)
    auditor: str = "governance"

    def to_dict(self) -> Dict[str, Any]:
        """Convert audit entry to dictionary."""
        return {
            "action": self.action,
            "result": self.result,
            "timestamp": self.timestamp.isoformat(),
            "auditor": self.auditor,
        }


@dataclass
class EnforcedAction:
    """An action after ethics rules enforcement."""

    original_action: Action
    enforced_parameters: Dict[str, Any] = field(default_factory=dict)
    applied_rules: List[str] = field(default_factory=list)
    approval_required: bool = False

    def to_dict(self) -> Dict[str, Any]:
        """Convert enforced action to dictionary."""
        return {
            "original_action": self.original_action.to_dict(),
            "enforced_parameters": self.enforced_parameters,
            "applied_rules": self.applied_rules,
            "approval_required": self.approval_required,
        }


# =========================================================================
# Phase 3: Evolution Feedback & ECHO models
# =========================================================================


@dataclass
class ExecutionResult:
    """Execution result from L6 governance output."""

    action: "Action"
    outcome: Any
    success: bool = True
    trajectory: List[Dict] = field(default_factory=list)
    learning_gain: float = 0.0
    skill_improved: bool = False

    def to_dict(self) -> Dict[str, Any]:
        return {
            "action": self.action.to_dict(),
            "outcome": str(self.outcome)[:200],
            "success": self.success,
            "learning_gain": self.learning_gain,
            "skill_improved": self.skill_improved,
        }


@dataclass
class EvolutionSignal:
    """Evolution feedback signal from L6 to C2."""

    learning_gain: float
    skill_improved: bool
    execution_result: ExecutionResult

    def to_dict(self) -> Dict[str, Any]:
        return {
            "learning_gain": self.learning_gain,
            "skill_improved": self.skill_improved,
            "execution_result": self.execution_result.to_dict(),
        }


@dataclass
class Trajectory:
    """Execution trajectory with step records."""

    steps: List[Dict] = field(default_factory=list)
    success: bool = True
    metadata: Dict[str, Any] = field(default_factory=dict)

    def to_dict(self) -> Dict[str, Any]:
        return {
            "steps_count": len(self.steps),
            "success": self.success,
            "metadata": self.metadata,
        }
