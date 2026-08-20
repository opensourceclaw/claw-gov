# claw-gov Performance Baseline

> Generated: 2026-08-20 · macOS Darwin 20.6.0 · Node v22.23.1
> Run: `node scripts/perf-baseline.mjs`

## Paths measured

1. **Plugin cold load** — require(compiled `openclaw_plugin/index.js`) + `new GovernancePlugin()` + `initialize({})` (10 subprocess samples)
2. **Tool calls** — `gov_check_permission` (500) + `gov_git_commit_intercept` (200 in-process samples)

## Numbers

| Path | n | mean (ms) | p95 (ms) | p99 (ms) | min (ms) | max (ms) |
|------|---|-----------|----------|----------|----------|----------|
| pluginColdLoad | 10 | 33.206 | 40.592 | 40.592 | — | — |
| gov_check_permission | 500 | 0.017 | 0.020 | 0.133 | — | — |
| gov_git_commit_intercept | 200 | 0.006 | 0.009 | 0.113 | — | — |

## Method notes

- `openclaw_plugin/` is not in `tsconfig include`; the script compiles it with
  `npx tsc` to a tmp dir before measuring (no new npm dependencies).
- Cold load mean is dominated by the governance capability graph
  (CognitiveGovernance + ActionValidator + SafetyBoundaries + AuditLog).
- Baseline date: 2026-08-20 (MDT B-ALL-3).

## Latent fixes surfaced by the perf compile (openclaw_plugin/ only)

| Issue | Fix |
|-------|-----|
| `checkPermission(agentId, resource, action)` called capability with wrong arity/semantics (agentId passed as `action`) | now `checkPermission(action, { agentId, resource })` |
| `audit()` called non-existent `capability.audit` (runtime TypeError) | now `capability.logAudit(events)` |
| `register()` created an instance that was never initialized → every tool threw "not initialized" | now `plugin.initialize(api.pluginConfig ?? {})` at registration (synchronous) |
| `claimedExecutor`/`claimedApprover` string → `AgentRole` (TS2353), missing `pipelineId` (TS2345) | typed casts + optional param |
