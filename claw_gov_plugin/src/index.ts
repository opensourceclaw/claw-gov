// src/index.ts — claw-gov Tool Plugin
// L1-L6 governance pipeline — intent alignment, value constraints,
// security, learning, reflection, ethics

import { spawn, ChildProcess } from "child_process";

// ── Bridge ──────────────────────────────────────────────────────

function createBridge(config: Record<string, any>) {
  const pythonPath = config.pythonPath || "python3";
  const bridgePath = config.bridgePath || "-m";
  const modulePath = config.bridgeModule || "claw_gov.bridge";
  const workspaceDir = config.workspaceDir || process.cwd();

  let proc: ChildProcess | null = null;
  let requestId = 0;
  const pending = new Map<number, { resolve: Function; reject: Function }>();
  let buffer = "";

  function connect() {
    const args =
      bridgePath === "-m"
        ? [bridgePath, modulePath]
        : [bridgePath];
    proc = spawn(pythonPath, args, {
      cwd: workspaceDir,
      stdio: ["pipe", "pipe", "pipe"],
      env: { ...process.env, PYTHONUNBUFFERED: "1" },
    });

    proc.stdout!.on("data", (data: Buffer) => {
      buffer += data.toString();
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";
      for (const line of lines) {
        if (!line.trim()) continue;
        try {
          const resp = JSON.parse(line);
          const id = resp.id;
          if (pending.has(id)) {
            if (resp.error) pending.get(id)!.reject(new Error(resp.error.message));
            else pending.get(id)!.resolve(resp.result);
            pending.delete(id);
          }
        } catch (_e) {
          // skip incomplete JSON
        }
      }
    });

    proc.stderr!.on("data", (_data: Buffer) => {
      // Python stderr — diagnostics only
    });

    proc.on("exit", () => {
      proc = null;
      for (const [, p] of pending) p.reject(new Error("Bridge exited"));
      pending.clear();
    });
  }

  async function call(method: string, params: Record<string, any> = {}): Promise<any> {
    if (!proc) connect();
    const id = ++requestId;
    return new Promise((resolve, reject) => {
      pending.set(id, { resolve, reject });
      proc!.stdin!.write(JSON.stringify({ jsonrpc: "2.0", id, method, params }) + "\n");
    });
  }

  function disconnect() {
    if (proc) {
      proc.kill();
      proc = null;
    }
  }

  return { call, disconnect, connect };
}

// ── Plugin ──────────────────────────────────────────────────────

const plugin = {
  id: "claw-gov",
  name: "Claw Governance Pipeline",
  description:
    "L1-L6 governance pipeline — intent alignment, value constraints, security, learning, reflection, ethics",
  version: "1.0.0",

  register(api: any) {
    const config = api.pluginConfig || {};
    const bridge = createBridge(config);

    api.registerService({
      id: "claw-gov",
      start: async () => {
        bridge.connect();
      },
      stop: async () => {
        bridge.disconnect();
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
