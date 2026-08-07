import { describe, it, expect } from "vitest";
import { FlowVisualizer } from "../../src/flow/visualizer";
describe("Visualizer 4", () => {
  it("creates flow", () => {
    const f = new FlowVisualizer();
    f.createFlow("p1","1.0.0",[{stage:"PLAN",status:"completed",subStages:[],gates:[],startedAt:"t1",completedAt:"t2"},{stage:"CODE",status:"active",subStages:[],gates:[]}]);
    expect(f.getFlowStatus("p1")!.version).toBe("1.0.0");
  });
  it("records gate events", () => {
    const f = new FlowVisualizer();
    f.createFlow("p1","1.0.0",[{stage:"PLAN",status:"completed",subStages:[],gates:[]}]);
    f.recordGate("p1","plan-approval","passed");
    expect(f.getFlowStatus("p1")!.gateHistory.length).toBe(1);
  });
  it("advances stage", () => {
    const f = new FlowVisualizer();
    f.createFlow("p1","1.0.0",[{stage:"PLAN",status:"completed",subStages:[],gates:[]},{stage:"CODE",status:"pending",subStages:[],gates:[]}]);
    f.advanceStage("p1","CODE");
    expect(f.getFlowStatus("p1")!.currentStage).toBe("CODE");
  });
  it("exports JSON history", () => {
    const f = new FlowVisualizer();
    f.createFlow("p1","1.0.0",[{stage:"PLAN",status:"completed",subStages:[],gates:[]}]);
    f.recordGate("p1","gate1","passed");
    expect(()=>JSON.parse(f.exportHistory("p1","json")!)).not.toThrow();
  });
  it("exports markdown history", () => {
    const f = new FlowVisualizer();
    f.createFlow("p1","1.0.0",[{stage:"PLAN",status:"completed",subStages:[],gates:[]}]);
    expect(f.exportHistory("p1","markdown")).toContain("Pipeline");
  });
  it("getFlowStatus null for unknown", () => expect(new FlowVisualizer().getFlowStatus("unk")).toBeNull());
  it("export null for unknown", () => expect(new FlowVisualizer().exportHistory("unk")).toBeNull());
  it("gate on unknown returns early", () => { const f = new FlowVisualizer(); expect(()=>f.recordGate("unk","g","passed")).not.toThrow(); });
});
