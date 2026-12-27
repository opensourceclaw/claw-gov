// src/index.ts — claw-gov Tool Plugin (modern definePluginEntry interface)
// L1-L6 governance pipeline — intent alignment, value constraints,
// security, learning, reflection, ethics
// Architecture: Direct TypeScript (no Python subprocess)

import { Type } from "@sinclair/typebox";
import { definePluginEntry } from "openclaw/plugin-sdk/plugin-entry";
import { GovernanceCapability } from "../../dist/capability/index.js";
import { GitCommitLock } from "../../dist/locks/git-commit-lock.js";
import { TestStageEnforcer } from "../../dist/enforcers/test-stage-enforcer.js";
import { ReleaseStageEnforcer } from "../../dist/enforcers/release-stage-enforcer.js";
import type { IGovernanceCapability } from "../../dist/capability/index.js";
import type { AgentRole } from "../../dist/enforcers/types.js";

// Lazy shared governance state, used by the tool executors.
let state: {
  capability: IGovernanceCapability;
  gitCommitLock: GitCommitLock;
  testStageEnforcer: TestStageEnforcer;
  releaseStageEnforcer: ReleaseStageEnforcer;
} | null = null;
function getGovernance() {
  if (!state) {
    state = {
      capability: new GovernanceCapability(),
      gitCommitLock: new GitCommitLock(),
      testStageEnforcer: new TestStageEnforcer(),
      releaseStageEnforcer: new ReleaseStageEnforcer(),
    };
  }
  return state;
}

/**
 * Test-only: reset the shared governance singleton so each test starts clean.
 */
export function __resetForTests(): void {
  state = null;
}

/**
 * OpenClaw 2026.11.5 validates every plugin tool result as MCP content blocks:
 * `result.content` MUST be an array. A bare execute() return is dropped by the
 * marshaller (content: undefined). Same contract as claw-mem's toToolResult().
 */
export function toToolResult(payload: unknown): {
  content: Array<{ type: "text"; text: string }>;
} {
  return {
    content: [{ type: "text", text: JSON.stringify(payload ?? {}) }],
  };
}

/**
 * Registers the governance tools on the given plugin API.
 * Extracted so tests can drive registration with a mock API.
 */
export function registerTools(api: { registerTool(tool: Record<string, unknown>): void }): void {
  api.registerTool({
    name: "gov_check_permission",
    description: "Check if an agent has permission to perform an action",
    parameters: Type.Object({
      agentId: Type.String({ description: "Agent ID" }),
      resource: Type.String({ description: "Resource identifier" }),
      action: Type.String({ description: "Action to perform" }),
    }),
    async execute(_id: string, params: { agentId: string; resource: string; action: string }) {
      return toToolResult(await getGovernance().capability.checkPermission(params.action, {
        agentId: params.agentId,
        resource: params.resource,
      }));
    },
  });

  api.registerTool({
    name: "gov_audit",
    description: "Record governance audit events",
    parameters: Type.Object({
      events: Type.Array(Type.Object({}), { description: "Audit events to record" }),
    }),
    async execute(_id: string, params: { events: Array<Record<string, unknown>> }) {
      return toToolResult(await getGovernance().capability.logAudit(params.events as never));
    },
  });

  api.registerTool({
    name: "gov_git_commit_intercept",
    description: "Intercept and validate git commits for pipeline compliance",
    parameters: Type.Object({
      pipelineId: Type.String({ description: "Pipeline ID" }),
      committer: Type.String({ description: "Committer agent (Friday)" }),
      message: Type.String({ description: "Commit message" }),
    }),
    async execute(_id: string, params: { pipelineId: string; committer: string; message: string }) {
      return toToolResult(await getGovernance().gitCommitLock.interceptCommit({
        pipelineId: params.pipelineId,
        committer: params.committer as AgentRole,
        message: params.message,
      }));
    },
  });

  api.registerTool({
    name: "gov_test_stage_enforce",
    description: "Enforce TEST Stage executor requirements (must be Edith)",
    parameters: Type.Object({
      pipelineId: Type.String({ description: "Pipeline ID" }),
      claimedExecutor: Type.String({ description: "Claimed executor (should be Edith)" }),
      gateDocumentPath: Type.String({ description: "Path to TEST gate document" }),
    }),
    async execute(_id: string, params: { pipelineId: string; claimedExecutor: string; gateDocumentPath: string }) {
      return toToolResult(await getGovernance().testStageEnforcer.enforceTestExecutor({
        pipelineId: params.pipelineId,
        claimedExecutor: params.claimedExecutor as AgentRole,
        gateDocumentPath: params.gateDocumentPath,
      }));
    },
  });

  api.registerTool({
    name: "gov_release_stage_enforce",
    description: "Enforce RELEASE Stage approval requirements (must be Peter)",
    parameters: Type.Object({
      pipelineId: Type.String({ description: "Pipeline ID" }),
      claimedApprover: Type.String({ description: "Claimed approver (should be Peter)" }),
      gateDocumentPath: Type.String({ description: "Path to RELEASE gate document" }),
    }),
    async execute(_id: string, params: { pipelineId: string; claimedApprover: string; gateDocumentPath: string }) {
      return toToolResult(await getGovernance().releaseStageEnforcer.enforceReleaseApproval({
        pipelineId: params.pipelineId,
        claimedApprover: params.claimedApprover as AgentRole,
        gateDocumentPath: params.gateDocumentPath,
      }));
    },
  });
}

export default definePluginEntry({
  id: "claw-gov",
  name: "Claw Governance Pipeline",
  description:
    "L1-L6 governance pipeline — intent alignment, value constraints, security, learning, reflection, ethics",

  register(api: any) {
    registerTools(api);

    api.registerService({
      id: "claw-gov",
      start: async () => {
        // no-op: no subprocess to manage
      },
      stop: async () => {
        // no-op
      },
    });
  },
});
