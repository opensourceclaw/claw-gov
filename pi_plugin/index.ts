/**
 * claw-gov v1.x — pi agent Runtime Plugin Entry
 *
 * Wraps the 5 governance tools as pi agent AgentTool definitions.
 * Executes via core classes (GovernanceCapability, GitCommitLock,
 * TestStageEnforcer, ReleaseStageEnforcer) — same business path as the
 * OpenClaw plugin.
 */

import type { AgentTool, AgentToolResult } from "@earendil-works/pi-agent-core";
import { Type } from "@sinclair/typebox";
import { GovernanceCapability } from "../src/capability/governance-capability";
import { GitCommitLock } from "../src/locks/git-commit-lock";
import { TestStageEnforcer } from "../src/enforcers/test-stage-enforcer";
import { ReleaseStageEnforcer } from "../src/enforcers/release-stage-enforcer";

const capability = new GovernanceCapability();
const gitCommitLock = new GitCommitLock();
const testStageEnforcer = new TestStageEnforcer();
const releaseStageEnforcer = new ReleaseStageEnforcer();

// ── Run helper ───────────────────────────────────────────────────────────
async function run<T>(fn: () => Promise<T>): Promise<AgentToolResult<T>> {
  try {
    const result = await fn();
    return { content: [{ type: "text", text: JSON.stringify(result ?? {}) }], details: {} as T };
  } catch (e) {
    return {
      content: [{ type: "text", text: JSON.stringify({ error: String(e) }) }],
      details: {} as T,
    };
  }
}

// ── Tool definitions ─────────────────────────────────────────────────────

export const govTools: AgentTool[] = [
  {
    name: "gov_check_permission",
    label: "Governance Check Permission",
    description: "Check if an agent has permission to perform an action",
    parameters: Type.Object({
      agentId: Type.String({ description: "Agent ID" }),
      resource: Type.String({ description: "Resource identifier" }),
      action: Type.String({ description: "Action to perform" }),
    }),
    execute: async (id, params) =>
      run(() => {
        const p = params as { agentId: string; resource: string; action: string };
        return capability.checkPermission(p.action, { agentId: p.agentId, resource: p.resource });
      }),
  },
  {
    name: "gov_audit",
    label: "Governance Audit",
    description: "Record governance audit events",
    parameters: Type.Object({
      events: Type.Array(Type.Object({}), { description: "Audit events to record" }),
    }),
    execute: async (id, params) =>
      run(() => {
        const p = params as { events: unknown[] };
        return capability.logAudit(p.events as never);
      }),
  },
  {
    name: "gov_git_commit_intercept",
    label: "Git Commit Intercept",
    description: "Intercept and validate git commits for pipeline compliance",
    parameters: Type.Object({
      pipelineId: Type.String({ description: "Pipeline ID" }),
      committer: Type.String({ description: "Committer agent (Friday)" }),
      message: Type.String({ description: "Commit message" }),
    }),
    execute: async (id, params) =>
      run(() => {
        const p = params as { pipelineId: string; committer: string; message: string };
        return gitCommitLock.interceptCommit({
          pipelineId: p.pipelineId,
          committer: p.committer as never,
          message: p.message,
        });
      }),
  },
  {
    name: "gov_test_stage_enforce",
    label: "Test Stage Enforce",
    description: "Enforce TEST Stage executor requirements (must be Edith)",
    parameters: Type.Object({
      claimedExecutor: Type.String({ description: "Claimed executor (should be Edith)" }),
      gateDocumentPath: Type.String({ description: "Path to TEST gate document" }),
    }),
    execute: async (id, params) =>
      run(() => {
        const p = params as { claimedExecutor: string; gateDocumentPath: string };
        return testStageEnforcer.enforceTestExecutor({
          claimedExecutor: p.claimedExecutor as never,
          gateDocumentPath: p.gateDocumentPath,
          pipelineId: "",
        });
      }),
  },
  {
    name: "gov_release_stage_enforce",
    label: "Release Stage Enforce",
    description: "Enforce RELEASE Stage approval requirements (must be Peter)",
    parameters: Type.Object({
      claimedApprover: Type.String({ description: "Claimed approver (should be Peter)" }),
      gateDocumentPath: Type.String({ description: "Path to RELEASE gate document" }),
    }),
    execute: async (id, params) =>
      run(() => {
        const p = params as { claimedApprover: string; gateDocumentPath: string };
        return releaseStageEnforcer.enforceReleaseApproval({
          claimedApprover: p.claimedApprover as never,
          gateDocumentPath: p.gateDocumentPath,
          pipelineId: "",
        });
      }),
  },
];

export default govTools;
