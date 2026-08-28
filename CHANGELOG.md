# Changelog

All notable changes to claw-gov will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [7.7.0] - 2026-08-22

### Added

- **pi agent adapter** (`pi_plugin/`): tools wrapped as pi `AgentTool` definitions (TypeBox schema); `package.json` exports `./pi`; `tsconfig.pi.json` isolates type checking. Depends on `@earendil-works/pi-agent-core >= 0.84.2` (peer) and `@sinclair/typebox`.

## [7.0.0] - 2026-08-01

### Added
- **Capability Layer** — `IGovernanceCapability` for OpenClaw Runtime
  - `evaluatePolicy(action)` — Full L1-L6 governance pipeline
  - `checkPermission(action, params?)` — Action validation + safety check
  - `logAudit(entries)` — Audit log recording
  - `getMetrics()` — Governance metrics
  - `dispose()` — Resource cleanup
- **GovernanceCapability** class wrapping CognitiveGovernance + ActionValidator + SafetyBoundaries + AuditLog

### Changed
- All v6.3.1 public API remains backward-compatible

## [5.2.0] - 2026-06-02

### Changed

- Sync package.json version to 5.2.0 (internal maintenance update)

## [5.1.0] - 2026-05-31

### Added

- **Plugin TS Native Bridge**: Switch from Python subprocess to direct TypeScript bridge
- **Full L1-L6 Governance Pipeline**: Cognitive Governance with Injection
- **L1**: Intent Alignment — input/output intent validation
- **L2**: Value Constraints — constitutional rule enforcement
- **L3**: Safety Boundaries — input/output safety filtering
- **L4**: Learning Governance — RL learning constraints
- **L5**: Self-Reflection — metacognitive self-assessment
- **L6**: Ethics & Compliance — ethical boundary enforcement

## [0.1.1] - 2026-05-26

### Added

- Initial release: Cognitive Governance layer for OpenClaw
- GovernanceGate, CognitiveGovernance core modules
- Integration with neoclaw dispatcher
