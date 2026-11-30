# Changelog

All notable changes to claw-gov will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

## [7.9.0] - 2026-11-30

### Added

- **reload.turnHandover (#9)** — the manifest opts into OpenClaw 2026.11.5 turn handover on reload.

### Fixed

- **Source install: nested plugin build (#8)** — root `npm run build` now builds `claw_gov_plugin` and `postinstall` installs its dependencies, so `openclaw.extensions` resolves after a fresh clone.

## [7.8.2] - 2026-10-30

### Fixed

- **`PermissionMatrix.checkPermission` actor normalization (Edith P3-1)** — the matrix now resolves the actor face at its boundary, so untyped hosts passing devclaw's lowercase executors (`friday`, `jarvis`, …) are no longer misblocked; denial reasons use the canonical role.
- **Unknown `resolveRole` values are trimmed (Edith P3-3)** — `resolveRole("  mystery  ")` now returns `"mystery"` instead of the padded string.

### Notes

- **Ledger value semantics (Edith P3-2)** — v7.8.1's normalization means delegation ledger `actor`/`delegationTarget` values are canonical roles; queries accept either the alias or the canonical value. The record structure and event face are unchanged.
- No changes to hard exclusions, delegation rules, or `exportConfig().version` (frozen `7.5.0`).
- Full suite 270 passed / 0 failed; `tsc --noEmit` and plugin build clean.

## [7.8.1] - 2026-10-29

### Fixed

- **Spawn-gate alias casing (Edith F1/P2)** — `resolveRole()` is now case-insensitive and accepts the lowercase executor face used by devclaw (`friday`/`jarvis`/`test`/`karen`/`peter`/`system`). Without this, the future host wiring would have rejected legitimate `friday → jarvis` delegations as unknown targets. Canonical names are case-insensitive too; hard exclusions still fire for every casing.
- **`AuditLog.query()` without arguments (Edith F3/P3)** — the filter object now defaults to `{}` instead of throwing a TypeError.
- Corrects Edith F2 wording: `Peter` (capitalized) hits the hard-exclusion branch; pre-fix lowercase `peter` was an unknown target. Post-fix both resolve to ProductOwner and are hard-excluded.

### Notes

- Existing file/tool rule evaluation is unchanged (`exportConfig().version` remains the frozen `7.5.0`).
- Full suite 270 passed / 0 failed; `tsc --noEmit` and the plugin build are clean.

## [7.8.0] - 2026-10-28

### Added

- **Spawn gate — actor-binding dimension** (`src/permissions/delegation-policy.ts`, `src/interceptors/spawn-interceptor.ts`): runtime spawn is governed as `spawn:<targetAgentId>` with action `spawn`. Seeded whitelist: `ArchitectAgent` → `CodeAgent` / `TestAgent`; everything else is default-deny with a reason. `evaluateSpawn(actor, target, scope)` is pure and alias-aware (Friday/Jarvis/Edith/Peter/Karen).
- **Governance hard exclusions**: `ArchitectAgent`, `ProductOwner`, `Releaser`, `System` can never be spawn targets — checked before any rule, so neither an explicit allow nor a wildcard can override them. Unknown targets are denied before wildcards match.
- **Delegation ledger** (`src/permissions/delegation-ledger.ts`): append-only audit store in claw-gov's own `AuditLog`, recording actor / target / granted scope / time with additive `delegationTarget` and `grantedScope` fields; query by actor, target, outcome, since, repo identity and limit.
- **Repository identity resolver** (`src/permissions/repo-identity.ts`): resolves a linked worktree to its main worktree via `git rev-parse --git-common-dir` + `git worktree list --porcelain` (never `--show-toplevel`); unresolvable identity fails closed.

### Notes

- Runtime spawn only. Inbox file delivery to a named agent is the sanctioned path and deliberately bypasses this gate (no double control); the boundary is written into every seeded delegation rule.
- Existing file/tool permission rules are untouched and regression-locked; the frozen `exportConfig().version` stays `7.5.0`.
- The devclaw `before_tool_call` hook wiring and host-side ledger fields are a follow-up cross-repo task.

## [7.7.3] - 2026-09-09

### Security

- **Dependabot sweep 30 → 0** (both locks clean, `npm audit` reports 0 vulnerabilities on root and `claw_gov_plugin/`):
  - `openclaw` pinned to **2026.9.2** (root `devDependencies`; plugin gains the same dev pin — peer range `>=2026.3.28` unchanged). Root lock refreshed 2026.7.1 → 2026.9.2; plugin lock 2026.5.27 → 2026.9.2, collapsing the stale transitive trees (fast-uri, hono, undici, ip-address, tar, qs, brace-expansion, protobufjs, @hono/node-server).
  - **Not 2026.9.3** (Peter-ruled 2026-09-09): 2026.9.3 raises its Node requirement to >=24.16.0 while this repo's CI and local toolchain run Node 22 — pinning it would break `npm ci` in CI. 2026.9.2 supports Node >=22.22.3.
  - `vitest` / `@vitest/coverage-v8` → ^4.1.11 (fixes GHSA-82fw-gwwq-j7x9 via @vitest/mocker; coverage-v8 also moved out of `dependencies` into `devDependencies` where it belongs).
  - Transitive pins via `overrides` (patched minimums): `vite ^8.0.16` (GHSA-v6wh-96g9-6wx3, GHSA-fx2h-pf6j-xcff — resolves to 8.2.2), `postcss ^8.5.23` (GHSA source-map path traversal — resolves to 8.5.28), `nanoid ^3.3.18` (GHSA-2v37-7h3g-55p8).
- Zero source changes: `openclaw` is a dev/peer dependency; `tsc --noEmit` clean on root and plugin; full suite 243/243 unchanged.
- Toolchain note: `npm install` in this repo currently needs `--legacy-peer-deps` (npm arborist bug triggered by vitest 4.1.11's peer set); `npm ci` is unaffected (reads the lock as-is).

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
