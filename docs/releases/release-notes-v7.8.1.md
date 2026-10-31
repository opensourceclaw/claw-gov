# claw-gov v7.8.1 Release Notes

**Theme**: Normalize delegation aliases and make audit queries safe by default.

## What changed

- **Spawn-gate alias casing (Edith F1/P2)** — `resolveRole()` is now
  case-insensitive and accepts devclaw's lowercase executor face (`friday`,
  `jarvis`, `test`, `karen`, `peter`, and `system`). This prevents the future host
  wiring from rejecting legitimate delegations such as `friday -> jarvis` as
  unknown targets. Canonical names are also matched case-insensitively, while hard
  exclusions still fire for every casing.
- **`AuditLog.query()` without arguments (Edith F3/P3)** — the filter object now
  defaults to `{}` rather than throwing a `TypeError`.
- **F2 wording correction** — `Peter` with capital letters hits the hard-exclusion
  branch. Before this fix, lowercase `peter` was treated as an unknown target; both
  now resolve to `ProductOwner` and are hard-excluded.

## Compatibility and limits

- Existing file and tool rule evaluation is unchanged.
- `exportConfig().version` remains the frozen `7.5.0`.

## Verification

- Full suite: 270 passed / 0 failed.
- `tsc --noEmit` clean.
- Plugin build clean.
