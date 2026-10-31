# claw-gov v7.8.0 Release Notes

**Theme**: Introduce a runtime spawn gate for delegation policy, delegated scope, and auditability.

## What's new

- **Spawn gate actor-binding dimension** — `src/permissions/delegation-policy.ts` and
  `src/interceptors/spawn-interceptor.ts` govern runtime spawn as
  `spawn:<targetAgentId>` with the action `spawn`. The seeded whitelist permits
  `ArchitectAgent` to spawn `CodeAgent` and `TestAgent`; every other target is
  default-denied with a reason. `evaluateSpawn(actor, target, scope)` is pure and
  alias-aware for Friday, Jarvis, Edith, Peter, and Karen.
- **Governance hard exclusions** — `ArchitectAgent`, `ProductOwner`, `Releaser`, and
  `System` can never be spawn targets. The exclusion is checked before every rule,
  so neither an explicit allow nor a wildcard can override it. Unknown targets are
  denied before wildcard matching.
- **Delegation ledger** — `src/permissions/delegation-ledger.ts` stores append-only
  delegation records in claw-gov's own `AuditLog`. Each record captures the actor,
  target, granted scope, and time, with additive `delegationTarget` and
  `grantedScope` fields. Queries support actor, target, outcome, since, repository
  identity, and limit.
- **Repository identity resolver** — `src/permissions/repo-identity.ts` resolves a
  linked worktree to its main worktree through `git rev-parse --git-common-dir` and
  `git worktree list --porcelain`, never `--show-toplevel`. An unresolvable identity
  fails closed.

## Compatibility and limits

- The gate covers runtime spawn only. Inbox file delivery to a named agent remains
  the sanctioned path and deliberately bypasses the gate, avoiding duplicate
  controls; the boundary is recorded in every seeded delegation rule.
- Existing file and tool permission rules are untouched and regression-locked. The
  frozen `exportConfig().version` remains `7.5.0`.
- Devclaw's `before_tool_call` hook wiring and host-side ledger fields remain a
  follow-up cross-repository task.

## Verification

- The source `[7.8.0]` changelog entry does not record a test total.
- Each published tag runs `npm ci`, the build, and the full test suite through the
  Release workflow before publishing.
