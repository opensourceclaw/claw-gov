# claw-gov v7.8.2 Release Notes

**Theme**: Close the remaining permission-boundary and role-resolution edge cases.

## What changed

- **`PermissionMatrix.checkPermission` actor normalization (Edith P3-1)** — the
  matrix resolves the actor face at its boundary. Untyped hosts that pass devclaw's
  lowercase executors (`friday`, `jarvis`, and others) are no longer misblocked,
  and denial reasons use the canonical role.
- **Unknown `resolveRole` values are trimmed (Edith P3-3)** —
  `resolveRole("  mystery  ")` now returns `"mystery"` rather than the padded
  string.

## Compatibility and limits

- **Ledger value semantics (Edith P3-2)** — v7.8.1's normalization makes delegation
  ledger `actor` and `delegationTarget` values canonical roles. Queries accept
  either the alias or the canonical value; the record structure and event face are
  unchanged.
- Hard exclusions, delegation rules, and `exportConfig().version` are unchanged;
  the config version remains frozen at `7.5.0`.

## Verification

- Full suite: 270 passed / 0 failed.
- `tsc --noEmit` clean.
- Plugin build clean.
