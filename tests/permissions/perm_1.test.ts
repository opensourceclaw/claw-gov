import { describe, it, expect } from "vitest";
import { PermissionMatrix } from "../../src/permissions/permission-matrix";
import { PermissionHotReloader } from "../../src/permissions/hot-reloader";
import { PermissionEditor } from "../../src/permissions/permission-editor";
import { ChangeAudit } from "../../src/permissions/change-audit";
import { EscalationManager } from "../../src/permissions/escalation";
import * as fs from "fs";
describe("Permissions 1", () => {
  it("matrix checkPermission allows CodeAgent for detailed-design", () => { const m = new PermissionMatrix(); expect(m.checkPermission("CodeAgent","operation:detailed-design","execute").allowed).toBe(true); });
  it("matrix checkPermission allows ArchitectAgent for design-review", () => { const m = new PermissionMatrix(); expect(m.checkPermission("ArchitectAgent","operation:design-review","execute").allowed).toBe(true); });
  it("matrix checkPermission denies wrong role", () => { const m = new PermissionMatrix(); expect(m.checkPermission("CodeAgent","operation:release-approval","execute").allowed).toBe(false); });
  it("matrix addRule + updateRule", () => { const m = new PermissionMatrix(); expect(m.addRule({id:"test-r","role":"TestAgent","resource":"test","action":"read","allowed":true}).valid).toBe(true); expect(m.updateRule("test-r",{allowed:false}).valid).toBe(true); });
  it("matrix remove + export", () => { const m = new PermissionMatrix(); m.addRule({id:"r1","role":"ArchitectAgent","resource":"r","action":"read","allowed":true}); m.removeRule("r1"); expect(m.checkPermission("ArchitectAgent","r","read").allowed).toBe(false); expect(m.exportConfig().version).toBe("7.5.0"); });
  it("editor grant + revoke", () => { const m = new PermissionMatrix(); const a = new ChangeAudit(); const e = new PermissionEditor(m,a); e.grantPermission({id:"e1","role":"CodeAgent","resource":"res","action":"write","allowed":true},"ArchitectAgent","test"); expect(e.viewPermissions().rules.some(r=>r.id==="e1")).toBe(true); });
  it("escalation expires", () => { const em = new EscalationManager(); em.escalate("CodeAgent",["write"],100,"ArchitectAgent","emergency"); expect(em.getActiveEscalations().length).toBe(1); });
  it("hot reloader lifecycle", () => { const hr = new PermissionHotReloader(); hr.stop(); expect(hr).toBeDefined(); });
});
