// src/index.ts — claw-gov Tool Plugin (Direct TypeScript)
// L1-L6 governance pipeline — intent alignment, value constraints,
// security, learning, reflection, ethics
// Architecture: Direct TypeScript (no Python subprocess)

import { governCheck, governTrace } from "../../../dist/bridge";

// ── TsBridge — direct wrapper (replaces Python subprocess) ─────────

class TsBridge {
  async call(method: string, params: Record<string, any> = {}): Promise<any> {
    switch (method) {
      case "govern_check": {
        const result = governCheck(params.action, params.context || {});
        return result;
      }
      case "govern_trace": {
        const result = governTrace(params.action);
        return result;
      }
      default:
        throw new Error(`Unknown method: ${method}`);
    }
  }
}

// ── Plugin ──────────────────────────────────────────────────────

const plugin = {
  id: "claw-gov",
  name: "Claw Governance Pipeline",
  description:
    "L1-L6 governance pipeline — intent alignment, value constraints, security, learning, reflection, ethics",
  version: "5.2.0",

  register(api: any) {
    const bridge = new TsBridge();

    api.registerService({
      id: "claw-gov",
      start: async () => {
        // no-op: no subprocess to manage
      },
      stop: async () => {
        // no-op
      },
    });

    api.registerTool(
      () => ({
        name: "govern_check",
        description: "Check if an action passes all governance gates (L1-L6)",
        parameters: {
          type: "object",
          properties: {
            action: {
              type: "string",
              description: "The action or code change to check",
            },
            context: {
              type: "object",
              description: "Optional context for governance evaluation",
            },
          },
          required: ["action"],
        },
        execute: async (_id: string, params: any) =>
          bridge.call("govern_check", params),
      }),
      { names: ["govern_check"] }
    );

    api.registerTool(
      () => ({
        name: "govern_trace",
        description:
          "Trace governance decision path showing each level's evaluation",
        parameters: {
          type: "object",
          properties: {
            action: {
              type: "string",
              description: "The action to trace",
            },
          },
          required: ["action"],
        },
        execute: async (_id: string, params: any) =>
          bridge.call("govern_trace", params),
      }),
      { names: ["govern_trace"] }
    );
  },
};

export default plugin;
