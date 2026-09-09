# claw-gov v7.7.3 Release Notes

**Theme**: Security sweep — Dependabot open alerts 30 → 0, zero source changes.

## What changed

- **`openclaw` dev dependency pinned to 2026.9.2** in both `package.json`
  (root) and `claw_gov_plugin/` (new dev pin; the peer range `>=2026.3.28`
  is unchanged). Both lockfiles were regenerated: root 2026.7.1 → 2026.9.2,
  plugin 2026.5.27 → 2026.9.2 — collapsing the stale transitive dependency
  trees that carried the bulk of the alerts (fast-uri, hono, undici,
  ip-address, tar, qs, brace-expansion, protobufjs, @hono/node-server).
- **Why not 2026.9.3**: that release raises its Node requirement to
  >=24.16.0 while this repository's CI and local toolchain run Node 22;
  pinning it would break `npm ci` in CI. 2026.9.2 supports Node >=22.22.3.
- **`vitest` / `@vitest/coverage-v8` → ^4.1.11**, pulling a patched
  `@vitest/mocker` (GHSA-82fw-gwwq-j7x9). `@vitest/coverage-v8` also moved
  from `dependencies` to `devDependencies`, where it belongs.
- **Transitive pins via `overrides`** (patched minimums, resolve to latest
  compatible): `vite ^8.0.16` → 8.2.2 (GHSA-v6wh-96g9-6wx3,
  GHSA-fx2h-pf6j-xcff), `postcss ^8.5.23` → 8.5.28 (source-map path
  traversal), `nanoid ^3.3.18` (infinite loop on zero-size generators).

## Verification

- `npm audit`: **0 vulnerabilities** on both the root and the plugin lock.
- `npx tsc --noEmit`: clean on root and plugin (no type-surface adaptation
  needed for openclaw 2026.9.2).
- Full test suite: **243 passed / 0 failed** (29 files) — identical to the
  pre-sweep baseline; no test or source file was touched.

## Toolchain note

`npm install` in this repository currently requires `--legacy-peer-deps`
(npm arborist bug triggered by vitest 4.1.11's peer set). `npm ci` is
unaffected — it installs straight from the lockfile.
