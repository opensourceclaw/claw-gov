"""
ClawMemBridge for Proactive Injection (P1-2)

Bridge between neoclaw and claw-mem for proactive memory injection.
Wraps claw-mem components (IntentRecognizer, RelevanceScorer, InjectionManager)
for use within neoclaw's six-layer governance pipeline.
"""

from dataclasses import dataclass, field
from typing import Dict, List, Optional

# Lazy import claw-mem components (optional dependency)
try:
    from claw_mem.proactive_injection import (
        ConversationContext as MemConversationContext,
    )
    from claw_mem.proactive_injection import (
        InjectionConfig,
        InjectionDecision,
        InjectionManager,
        IntentRecognizer,
        IntentResult,
        MemoryTrigger,
        MemoryTriggerDetector,
        RelevanceScorer,
        ScoredMemory,
    )

    CLAW_MEM_AVAILABLE = True
except ImportError:
    CLAW_MEM_AVAILABLE = False


@dataclass
class BridgeMemory:
    """Memory representation for the bridge."""

    memory_id: str
    content: str
    score: float = 0.0
    timestamp: Optional[str] = None
    memory_type: str = "episodic"
    tags: List[str] = field(default_factory=list)

    def to_dict(self) -> dict:
        return {
            "memory_id": self.memory_id,
            "content": self.content,
            "score": self.score,
            "timestamp": self.timestamp,
            "memory_type": self.memory_type,
            "tags": self.tags,
        }


@dataclass
class InjectionBridgeResult:
    """Result from the injection bridge."""

    should_inject: bool
    context_text: str
    memory_count: int
    token_count: int
    memories: List[BridgeMemory] = field(default_factory=list)

    def to_dict(self) -> dict:
        return {
            "should_inject": self.should_inject,
            "context_text": self.context_text,
            "memory_count": self.memory_count,
            "token_count": self.token_count,
        }


class ClawMemBridgeForInjection:
    """Bridge to claw-mem for proactive memory injection.

    Integrates claw-mem's P0 Proactive Injection components into
    neoclaw's governance pipeline. Gracefully degrades if claw-mem
    is not available.

    Usage:
        bridge = ClawMemBridgeForInjection(existing_memory_bridge)
        result = bridge.retrieve_and_score(triggers, context)
    """

    def __init__(
        self,
        memory_bridge=None,
        config: Optional[Dict] = None,
    ):
        """Initialize injection bridge.

        Args:
            memory_bridge: Existing ClawMemBridge or MemoryManager instance
            config: Optional configuration dict
        """
        self.memory_bridge = memory_bridge
        self._config = config or {}

        # Initialize claw-mem components if available
        if CLAW_MEM_AVAILABLE:
            self.intent_recognizer = IntentRecognizer()
            self.trigger_detector = MemoryTriggerDetector()
            self.relevance_scorer = RelevanceScorer()

            injection_config = InjectionConfig(
                token_budget=self._config.get("token_budget", 500),
                relevance_threshold=self._config.get("relevance_threshold", 0.7),
                max_memories=self._config.get("max_memories", 5),
            )
            self.injection_manager = InjectionManager(injection_config)
        else:
            self.intent_recognizer = None
            self.trigger_detector = None
            self.relevance_scorer = None
            self.injection_manager = None

        self._stats = {"retrievals": 0, "injections": 0}

    def is_available(self) -> bool:
        """Check if claw-mem injection is available."""
        return CLAW_MEM_AVAILABLE

    def recognize_intent(self, message: str, context: Optional[Dict] = None) -> Optional[Dict]:
        """Recognize user intent from message.

        Args:
            message: User message text
            context: Optional conversation context

        Returns:
            Intent result dict or None if unavailable
        """
        if not CLAW_MEM_AVAILABLE or not self.intent_recognizer:
            return None

        try:
            mem_context = MemConversationContext(
                current_message=message,
                active_project=context.get("active_project") if context else None,
            )
            result = self.intent_recognizer.recognize(message, mem_context)
            return {
                "intent_type": result.intent_type.value,
                "entities": result.entities,
                "memory_needs": [n.value for n in result.memory_needs],
                "confidence": result.confidence,
            }
        except Exception:
            return None

    def retrieve_relevant(
        self,
        triggers: List[Dict],
        context: Optional[Dict] = None,
    ) -> List[BridgeMemory]:
        """Retrieve relevant memories based on triggers.

        Args:
            triggers: List of trigger dicts with type/query/max_results
            context: Optional conversation context

        Returns:
            List of BridgeMemory objects
        """
        self._stats["retrievals"] += 1

        if not self.memory_bridge:
            return []

        all_memories = []

        for trigger in triggers:
            trigger_type = trigger.get("type", "pattern")
            query = trigger.get("query", "*")
            limit = trigger.get("max_results", 5)

            try:
                if trigger_type == "pattern":
                    raw = self.memory_bridge.search(query, limit=limit)
                elif trigger_type == "context":
                    raw = self.memory_bridge.search(query, limit=limit)
                else:
                    raw = []

                for mem in raw or []:
                    bridge_mem = BridgeMemory(
                        memory_id=mem.get("id", mem.get("memory_id", "")),
                        content=mem.get("content", ""),
                        score=mem.get("score", 0.0),
                        timestamp=mem.get("timestamp", ""),
                        memory_type=mem.get("memory_type", "episodic"),
                        tags=mem.get("tags", []),
                    )
                    all_memories.append(bridge_mem)
            except Exception:
                continue

        return all_memories

    def score_and_decide(
        self,
        memories: List[BridgeMemory],
        context: Optional[Dict] = None,
    ) -> InjectionBridgeResult:
        """Score memories and decide what to inject.

        Args:
            memories: Retrieved memories
            context: Optional conversation context

        Returns:
            InjectionBridgeResult with injection decision
        """
        if not memories:
            return InjectionBridgeResult(
                should_inject=False,
                context_text="",
                memory_count=0,
                token_count=0,
            )

        if not CLAW_MEM_AVAILABLE or not self.injection_manager:
            # Fallback: inject top-scored memories
            sorted_mems = sorted(memories, key=lambda m: m.score, reverse=True)[:3]
            context_parts = []
            for mem in sorted_mems:
                context_parts.append(f"[{mem.memory_type}] {mem.content[:200]}")
            text = "\n".join(context_parts) if context_parts else ""

            return InjectionBridgeResult(
                should_inject=bool(text),
                context_text=text,
                memory_count=len(sorted_mems),
                token_count=len(text) // 4,
                memories=sorted_mems,
            )

        try:
            # Convert to ScoredMemory
            scored = [
                ScoredMemory(
                    memory_id=m.memory_id,
                    content=m.content,
                    score=m.score,
                    timestamp=m.timestamp,
                    memory_type=m.memory_type,
                    tags=m.tags,
                )
                for m in memories
            ]

            # Score and decide
            mem_context = MemConversationContext(
                current_message=context.get("message", "") if context else "",
            )

            for mem in scored:
                mem.score = self.relevance_scorer.score(mem, mem_context)

            decision = self.injection_manager.should_inject(scored, mem_context)

            if decision.should_inject:
                self._stats["injections"] += 1

            bridge_mems = [
                BridgeMemory(
                    memory_id=m.memory_id,
                    content=m.content,
                    score=m.score,
                )
                for m in decision.memories
            ]

            return InjectionBridgeResult(
                should_inject=decision.should_inject,
                context_text=decision.formatted_text,
                memory_count=len(decision.memories),
                token_count=decision.token_count,
                memories=bridge_mems,
            )

        except Exception:
            return InjectionBridgeResult(
                should_inject=False,
                context_text="",
                memory_count=0,
                token_count=0,
            )

    def get_statistics(self) -> Dict:
        """Get bridge statistics."""
        return dict(self._stats)


# ── JSON-RPC Bridge Server ─────────────────────────────────────────

def handle_govern_check(params: Dict) -> Dict:
    """Check if an action passes governance gates L1-L6."""
    action_text = params.get("action", "")
    context = params.get("context", {})
    try:
        from claw_gov.cognitive_governance import CognitiveGovernance
        from claw_gov.models import Action, ActionType

        gov = CognitiveGovernance()
        action = Action(
            action_type=ActionType.MODIFY,
            target=action_text,
            context=context,
        )
        result = gov.govern_action(action)
        return {
            "passed": result.approved,
            "violations": result.violations,
            "metadata": result.metadata.get("layers_executed", []),
            "timestamp": result.timestamp.isoformat() if result.timestamp else "",
        }
    except Exception as e:
        return {
            "passed": False,
            "violations": [str(e)[:200]],
            "metadata": [],
            "timestamp": "",
        }


def handle_govern_trace(params: Dict) -> Dict:
    """Trace governance decision path for an action."""
    action_text = params.get("action", "")
    try:
        from claw_gov.cognitive_governance import CognitiveGovernance
        from claw_gov.models import Action, ActionType

        gov = CognitiveGovernance()
        action = Action(
            action_type=ActionType.MODIFY,
            target=action_text,
        )
        result = gov.govern_action(action)
        trace_steps = result.metadata.get("layers_executed", [])
        return {
            "trace": [{"level": l, "evaluated": True} for l in trace_steps],
            "steps": len(trace_steps),
            "approved": result.approved,
        }
    except Exception as e:
        return {"trace": [], "steps": 0, "approved": False, "error": str(e)[:200]}


def _bridge_main():
    """JSON-RPC stdin/stdout bridge server."""
    import json as _json
    import sys as _sys

    dispatch = {
        "govern_check": handle_govern_check,
        "govern_trace": handle_govern_trace,
    }

    _sys.stderr.write("[claw-gov bridge] started\n")
    _sys.stderr.flush()

    for line in _sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            req = _json.loads(line)
            method = req.get("method")
            req_id = req.get("id")
            params = req.get("params", {})
            handler = dispatch.get(method)
            if handler:
                resp = {"jsonrpc": "2.0", "id": req_id, "result": handler(params)}
            else:
                resp = {
                    "jsonrpc": "2.0",
                    "id": req_id,
                    "error": {"code": -32601, "message": f"Method '{method}' not found"},
                }
            _sys.stdout.write(_json.dumps(resp, ensure_ascii=False) + "\n")
            _sys.stdout.flush()
        except _json.JSONDecodeError:
            pass


if __name__ == "__main__":
    _bridge_main()


__all__ = [
    "ClawMemBridgeForInjection",
    "BridgeMemory",
    "InjectionBridgeResult",
    "handle_govern_check",
    "handle_govern_trace",
]
