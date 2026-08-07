# Task: claw-gov v7.2.1 — Plugin Manifest Completion

**From**: Friday (ArchitectAgent)
**To**: Jarvis (CodeAgent)
**Date**: 2026-08-05
**Priority**: High
**PipelineId**: pipeline-20260805-claw-gov-v721
**Project**: claw-gov
**Version**: v7.2.1
**Stage**: CODE
**SubStage**: implementation

---

## Background

Gateway diagnostics show claw-gov plugin is NOT loaded by OpenClaw (only 4 of 8 claw plugins load). Root cause: `claw_gov_plugin/openclaw.plugin.json` is incomplete — it only has `id` and `contracts`. Compare with working plugins (claw-rl/claw-cog) which have: name, description, activation.onStartup, configSchema, kind, contracts, and a compiled entry (dist/index.js).

## Scope

1. **Complete `claw_gov_plugin/openclaw.plugin.json`**:
   - `id`: claw-gov
   - `name`, `description` (English)
   - `version`: 7.2.1
   - `activation`: { "onStartup": true }
   - `configSchema`: minimal object schema (follow claw-rl pattern)
   - `kind`: governance (or matching existing)
   - `contracts.tools`: keep `govern_check`, `govern_trace`
   - `entry`: point to compiled entry (dist/index.js) or keep `export { default } from "./src/index"` per existing index.ts — match how claw-rl does it (dist-based)
2. **Verify entry export**: `claw_gov_plugin/index.ts` → `src/index.ts` `const plugin = {..., register(api)}; export default plugin` — confirm plugin object has `register` (yes, line 36) and `activate` if needed; ensure named `register`/`activate` exports if required by protocol
3. **Build**: compile TS to dist if entry points to dist
4. **Local verification**: the plugin loads without validation errors (run `openclaw plugins doctor` after gateway restart — expect claw-gov NOT in error list)

## Acceptance Criteria

- [ ] `openclaw plugins doctor` shows claw-gov loaded (no validation error)
- [ ] `openclaw.json` version field consistent (7.2.1 in package.json + manifest)
- [ ] npm run build passes
- [ ] No naming violations (ArchitectAgent/CodeAgent/TestAgent/ProductOwner)

## Output

Reply to `inbox/inbox-results/` with: `pipeline-20260805-claw-gov-v721-complete.md`

## Project Location

`/Users/liantian/workspace/osprojects/claw-gov/`
