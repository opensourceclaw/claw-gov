# Detailed Design: DevClaw v9.0.0-rc.12 — SubStage Skip Prevention

**Version**: v9.0.0-rc.12 | **Date**: 2026-08-07 | **Author**: Jarvis (CodeAgent)

## Phase 1: pipeline-state SubStage Tracking

### ProcessState extension (`src/process/types.ts`)
```typescript
type SubStageId = "plan-draft"|"plan-review"|"plan-approval"|
  "detailed-design"|"design-review"|"implementation"|"code-review"|"unit-test"|
  "build"|"build-verify"|"acceptance-test"|"regression-test"|"test-report"|
  "git-commit"|"release-approval"|"release-publish";
// ProcessState gets optional field: currentSubStage?: SubStageId
```

### ProcessOrchestrator (`src/process/ProcessOrchestrator.ts`)
- New method: `transitionToSubStage(subStageId: SubStageId): TransitionResult`
- Validates: nextSubStage matches expected order from SUBSTAGE_REQUIREMENTS
- Checks: prerequisite docs exist, prerequisite gates passed
- Updates: `this.state.currentSubStage = subStageId`

## Phase 2: InboxWriteInterceptor SubStage Check

### SubStageInboxMapping (`src/process/SubStageInboxMapping.ts` — new)
```typescript
export const SUBSTAGE_INBOX_MAP: Record<SubStageId, string> = {
  "detailed-design": "inbox-code", "implementation": "inbox-code", "unit-test": "inbox-code",
  "design-review": "inbox-code", "code-review": "inbox-code",
  "acceptance-test": "inbox-test", "regression-test": "inbox-test", "test-report": "inbox-test",
  "git-commit": "inbox-results", "release-approval": "inbox-friday", "release-publish": "inbox-results",
};
```

### InboxWriteInterceptor modification (`src/plugin/interceptors/InboxWriteInterceptor.ts`)
- After Stage check passes, also check SubStage match
- If ProcessState.currentSubStage is set → validate inbox matches SUBSTAGE_INBOX_MAP
- If not set → skip (backward compat)
- Error: "SubStage 'acceptance-test' requires writing to inbox-test, not inbox-results"

## Phase 3: SubStage Conversion Gate

### SubStageEnforcer (`src/process/SubStageEnforcer.ts`)
- New method: `validateSubStageOrder(from: SubStageId, to: SubStageId): boolean`
- Based on SUBSTAGE_REQUIREMENTS ordering per Stage
- Returns false if `to` is not the next expected SubStage after `from`

## Backward Compat

- `currentSubStage` is optional — null/undefined → InboxWriteInterceptor skips SubStage check
- Existing tests must continue to pass (no SubStage set → Stage-only behavior)
