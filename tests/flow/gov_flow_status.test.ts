import { describe, it, expect } from "vitest";
import { gov_flow_status, getFlowVisualizer } from "../../src/tools/flow-status/index";

describe("gov_flow_status", () => {
  it("returns null for unknown pipeline", () => {
    expect(gov_flow_status({ pipelineId: "unknown" })).toBeNull();
  });

  it("returns flow status after creation", () => {
    const fv = getFlowVisualizer();
    fv.createFlow("p-test","1.0.0",[{stage:"PLAN",status:"completed",subStages:[],gates:[]}]);
    const result = gov_flow_status({ pipelineId: "p-test" });
    expect(result).toBeDefined();
    expect((result as any).version).toBe("1.0.0");
  });

  it("returns markdown format", () => {
    const fv = getFlowVisualizer();
    fv.createFlow("p-md","1.0.0",[{stage:"PLAN",status:"completed",subStages:[],gates:[]}]);
    const md = gov_flow_status({ pipelineId: "p-md" }, "markdown");
    expect(typeof md).toBe("string");
    expect(md).toContain("Pipeline");
  });
});
