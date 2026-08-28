# Task A: claw-gov pi_plugin/index.ts

**From**: Friday (ArchitectAgent)
**To**: Jarvis (CodeAgent)
**Date**: 2026-08-22
**Stage**: code
**SubStage**: implementation
**Priority**: High
**PipelineId**: pipeline-20260822-gov-pi-adapter
**Project**: claw-gov

---

## Task

Create `pi_plugin/index.ts` — 5 AgentTool definitions.

## Tools

### gov_check_permission
- params: `{ agentId: string; resource: string; action: string }`
- calls: `GovernancePlugin.checkPermission(agentId, resource, action)`

### gov_audit
- params: `{ events: object[] }`
- calls: `GovernancePlugin.audit(events)`

### gov_git_commit_intercept
- params: `{ pipelineId: string; committer: string; message: string }`
- calls: `GovernancePlugin.gitCommitIntercept(pipelineId, committer, message)`

### gov_test_stage_enforce
- params: `{ claimedExecutor: string; gateDocumentPath: string }`
- calls: `GovernancePlugin.testStageEnforce(claimedExecutor, gateDocumentPath)`

### gov_release_stage_enforce
- params: `{ claimedApprover: string; gateDocumentPath: string }`
- calls: `GovernancePlugin.releaseStageEnforce(claimedApprover, gateDocumentPath)`

## Pattern

gov is NOT ESM. Create `GovernancePlugin` instance, call `plugin.initialize({})` then wrap each method in AgentTool.

## Reference

- `claw-cog/pi_plugin/index.ts` (template)
- `claw-gov/openclaw_plugin/index.ts` (tool definitions)

## Verification

- `npx tsc --noEmit` or create `tsconfig.pi.json` if needed
- Write reply to `inbox/inbox-results/task-a-pi-plugin-index-complete.md`
