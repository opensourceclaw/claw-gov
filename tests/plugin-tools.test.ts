/**
 * claw-gov — openclaw tool registration tests (modern registerTools interface)
 */
import { describe, it, expect, beforeEach } from "vitest";
import { registerTools, __resetForTests } from "../claw_gov_plugin/src/index";

interface RegisteredTool {
  name: string;
  description: string;
  parameters: Record<string, unknown>;
  execute(callId: string, params: Record<string, unknown>): Promise<unknown>;
}

/** Unwrap the MCP content envelope the host requires from every tool result. */
function payloadOf(result: unknown): any {
  const envelope = result as { content?: Array<{ type?: string; text?: string }> };
  expect(Array.isArray(envelope.content), "result.content must be an array").toBe(true);
  expect(envelope.content![0]?.type).toBe("text");
  return JSON.parse(envelope.content![0]!.text!);
}

function collectApi(): { api: { registerTool(tool: RegisteredTool): void }; tools: Map<string, RegisteredTool> } {
  const tools = new Map<string, RegisteredTool>();
  const api = {
    registerTool(tool: RegisteredTool) {
      tools.set(tool.name, tool);
    },
  };
  return { api, tools };
}

describe("claw-gov tool registration", () => {
  let tools: Map<string, RegisteredTool>;

  beforeEach(() => {
    __resetForTests();
    const collected = collectApi();
    registerTools(collected.api);
    tools = collected.tools;
  });

  it("registers exactly 5 tools with manifest names", () => {
    expect([...tools.keys()].sort()).toEqual([
      "gov_audit",
      "gov_check_permission",
      "gov_git_commit_intercept",
      "gov_release_stage_enforce",
      "gov_test_stage_enforce",
    ]);
  });

  it("gov_check_permission returns a permission verdict", async () => {
    const tool = tools.get("gov_check_permission")!;
    const result = payloadOf(await tool.execute("id-1", {
      agentId: "edith",
      resource: "pipeline",
      action: "test-acceptance",
    }));
    expect(result).toHaveProperty("allowed");
    expect(result).toHaveProperty("action");
  });

  it("gov_audit records events", async () => {
    const tool = tools.get("gov_audit")!;
    const result = payloadOf(await tool.execute("id-2", {
      events: [{ action: "test-acceptance", outcome: "success" }],
    }));
    expect(result).toHaveProperty("recorded");
  });

  it("gov_git_commit_intercept validates commit compliance", async () => {
    const tool = tools.get("gov_git_commit_intercept")!;
    const result = payloadOf(await tool.execute("id-3", {
      pipelineId: "pipeline-20260828-001",
      committer: "Friday",
      message: "chore: release",
    }));
    expect(result).toHaveProperty("allowed");
    expect(result).toHaveProperty("reason");
  });

  it("gov_test_stage_enforce requires Edith", async () => {
    const tool = tools.get("gov_test_stage_enforce")!;
    const result = payloadOf(await tool.execute("id-4", {
      pipelineId: "pipeline-20260828-001",
      claimedExecutor: "Edith",
      gateDocumentPath: "gates/test.md",
    }));
    expect(result).toHaveProperty("enforced");
    expect(result).toHaveProperty("allowed");
  });

  it("gov_release_stage_enforce requires Peter", async () => {
    const tool = tools.get("gov_release_stage_enforce")!;
    const result = payloadOf(await tool.execute("id-5", {
      pipelineId: "pipeline-20260828-001",
      claimedApprover: "Peter",
      gateDocumentPath: "gates/release.md",
    }));
    expect(result).toHaveProperty("enforced");
    expect(result).toHaveProperty("allowed");
  });

  it("every execute returns MCP content blocks (host marshalling contract)", async () => {
    const calls: Array<[string, Record<string, unknown>]> = [
      ["gov_check_permission", { agentId: "edith", resource: "pipeline", action: "test-acceptance" }],
      ["gov_audit", { events: [] }],
      ["gov_git_commit_intercept", { pipelineId: "shape", committer: "Friday", message: "shape" }],
      ["gov_test_stage_enforce", { pipelineId: "shape", claimedExecutor: "Edith", gateDocumentPath: "gates/t.md" }],
      ["gov_release_stage_enforce", { pipelineId: "shape", claimedApprover: "Peter", gateDocumentPath: "gates/r.md" }],
    ];
    for (const [name, params] of calls) {
      const envelope = (await tools.get(name)!.execute("shape", params)) as {
        content?: Array<{ type?: string; text?: string }>;
      };
      expect(Array.isArray(envelope.content), `${name}.content`).toBe(true);
      expect(envelope.content![0].type).toBe("text");
      expect(() => JSON.parse(envelope.content![0].text!)).not.toThrow();
    }
  });
});

describe("claw-gov tool registration guards", () => {
  it("__resetForTests isolates capability state between registrations", () => {
    __resetForTests();
    const { api, tools } = collectApi();
    registerTools(api);
    expect(tools.size).toBe(5);
    __resetForTests();
    expect(registerTools(collectApi().api)).toBeUndefined();
  });
});
