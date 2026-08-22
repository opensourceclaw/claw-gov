/**
 * claw-gov v7.5.0 — OpenClaw Plugin Entry Point
 *
 * Standardized OpenClaw Plugin interface for the Governance Module.
 * Wraps existing GovernanceCapability for L1-L6 governance operations.
 */

import { GovernanceCapability } from "../src/capability/index";
import { GitCommitLock } from "../src/locks/git-commit-lock";
import { TestStageEnforcer } from "../src/enforcers/test-stage-enforcer";
import { ReleaseStageEnforcer } from "../src/enforcers/release-stage-enforcer";
import type {
  IGovernanceCapability,
  PermissionResult,
  AuditRecord,
  AuditResult,
} from "../src/capability/index";
import type { GitCommitInterceptResult } from "../src/locks/types";
import type { AgentRole, EnforcementResult } from "../src/enforcers/types";

// ── Plugin Interface Types ──────────────────────────────────────────────

export interface OpenClawPlugin {
  id: string;
  version: string;
  kind: string;
  initialize(config: PluginConfig): Promise<void>;
  shutdown(): Promise<void>;
}

export interface PluginConfig {
  enabled?: boolean;
  auditEnabled?: boolean;
  strictMode?: boolean;
}

// ── GovernancePlugin Implementation ─────────────────────────────────────

export class GovernancePlugin implements OpenClawPlugin {
  readonly id = "claw-gov";
  readonly version = "7.7.0";
  readonly kind = "governance";

  private config: PluginConfig = {};
  private capability: IGovernanceCapability;
  private gitCommitLock: GitCommitLock;
  private testStageEnforcer: TestStageEnforcer;
  private releaseStageEnforcer: ReleaseStageEnforcer;
  private initialized = false;

  constructor() {
    this.capability = new GovernanceCapability();
    this.gitCommitLock = new GitCommitLock();
    this.testStageEnforcer = new TestStageEnforcer();
    this.releaseStageEnforcer = new ReleaseStageEnforcer();
  }

  async initialize(config: PluginConfig): Promise<void> {
    this.config = {
      enabled: config.enabled ?? true,
      auditEnabled: config.auditEnabled ?? true,
      strictMode: config.strictMode ?? false,
    };
    this.initialized = true;
  }

  async shutdown(): Promise<void> {
    this.initialized = false;
  }

  // ── Governance Operations ────────────────────────────────────────────

  async checkPermission(
    agentId: string,
    resource: string,
    action: string
  ): Promise<PermissionResult> {
    this.ensureInit();
    return this.capability.checkPermission(action, { agentId, resource });
  }

  async audit(events: AuditRecord[]): Promise<AuditResult> {
    this.ensureInit();
    return this.capability.logAudit(events);
  }

  // ── Gate System Operations ─────────────────────────────────────────

  async gitCommitIntercept(
    pipelineId: string,
    committer: string,
    message: string
  ): Promise<GitCommitInterceptResult> {
    this.ensureInit();
    return this.gitCommitLock.interceptCommit({
      pipelineId,
      committer: committer as any,
      message,
    });
  }

  async testStageEnforce(
    claimedExecutor: string,
    gateDocumentPath: string,
    pipelineId = ""
  ): Promise<EnforcementResult> {
    this.ensureInit();
    return this.testStageEnforcer.enforceTestExecutor({
      claimedExecutor: claimedExecutor as AgentRole,
      gateDocumentPath,
      pipelineId,
    });
  }

  async releaseStageEnforce(
    claimedApprover: string,
    gateDocumentPath: string,
    pipelineId = ""
  ): Promise<EnforcementResult> {
    this.ensureInit();
    return this.releaseStageEnforcer.enforceReleaseApproval({
      claimedApprover: claimedApprover as AgentRole,
      gateDocumentPath,
      pipelineId,
    });
  }

  private ensureInit(): void {
    if (!this.initialized) {
      throw new Error("GovernancePlugin not initialized. Call initialize() first.");
    }
  }
}

// ── OpenClaw Plugin Registration ────────────────────────────────────────

export function register(api: any): void {
  const plugin = new GovernancePlugin();
  // initialize is synchronous (no awaits); runs to completion on call
  plugin.initialize(api.pluginConfig ?? {}).catch(() => {});

  api.registerPlugin({
    id: plugin.id,
    version: plugin.version,
    kind: plugin.kind,
  });

  // Register governance tools
  api.registerTool({
    name: "gov_check_permission",
    description: "Check if an agent has permission to perform an action",
    inputSchema: {
      type: "object",
      properties: {
        agentId: { type: "string", description: "Agent ID" },
        resource: { type: "string", description: "Resource identifier" },
        action: { type: "string", description: "Action to perform" },
      },
      required: ["agentId", "resource", "action"],
    },
    execute: async (params: any) => {
      const result = await plugin.checkPermission(params.agentId, params.resource, params.action);
      return { content: JSON.stringify(result) };
    },
  });

  api.registerTool({
    name: "gov_audit",
    description: "Record governance audit events",
    inputSchema: {
      type: "object",
      properties: {
        events: {
          type: "array",
          items: { type: "object" },
          description: "Audit events to record",
        },
      },
      required: ["events"],
    },
    execute: async (params: any) => {
      const result = await plugin.audit(params.events);
      return { content: JSON.stringify(result) };
    },
  });

  // Gate System Tools (v9.0.0-beta.2)
  api.registerTool({
    name: "gov_git_commit_intercept",
    description: "Intercept and validate git commits for pipeline compliance",
    inputSchema: {
      type: "object",
      properties: {
        pipelineId: { type: "string", description: "Pipeline ID" },
        committer: { type: "string", description: "Committer agent (Friday)" },
        message: { type: "string", description: "Commit message" },
      },
      required: ["pipelineId", "committer", "message"],
    },
    execute: async (params: any) => {
      const result = await plugin.gitCommitIntercept(params.pipelineId, params.committer, params.message);
      return { content: JSON.stringify(result) };
    },
  });

  api.registerTool({
    name: "gov_test_stage_enforce",
    description: "Enforce TEST Stage executor requirements (must be Edith)",
    inputSchema: {
      type: "object",
      properties: {
        claimedExecutor: { type: "string", description: "Claimed executor (should be Edith)" },
        gateDocumentPath: { type: "string", description: "Path to TEST gate document" },
      },
      required: ["claimedExecutor", "gateDocumentPath"],
    },
    execute: async (params: any) => {
      const result = await plugin.testStageEnforce(params.claimedExecutor, params.gateDocumentPath);
      return { content: JSON.stringify(result) };
    },
  });

  api.registerTool({
    name: "gov_release_stage_enforce",
    description: "Enforce RELEASE Stage approval requirements (must be Peter)",
    inputSchema: {
      type: "object",
      properties: {
        claimedApprover: { type: "string", description: "Claimed approver (should be Peter)" },
        gateDocumentPath: { type: "string", description: "Path to RELEASE gate document" },
      },
      required: ["claimedApprover", "gateDocumentPath"],
    },
    execute: async (params: any) => {
      const result = await plugin.releaseStageEnforce(params.claimedApprover, params.gateDocumentPath);
      return { content: JSON.stringify(result) };
    },
  });
}

export async function activate(context: any): Promise<void> {
  // Activation logic if needed
}

export default GovernancePlugin;
