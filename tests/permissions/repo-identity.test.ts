/** claw-gov v7.8.0 — worktree identity parity (git-common-dir, 10.6.1 root). */
import { describe, it, expect, afterEach } from "vitest";
import { execFileSync } from "child_process";
import * as fs from "fs";
import * as os from "os";
import * as path from "path";
import { resolveRepoIdentity } from "../../src/permissions/repo-identity";
import { DelegationLedger } from "../../src/permissions/delegation-ledger";
import { evaluateSpawn } from "../../src/interceptors/spawn-interceptor";

const tempRoots: string[] = [];

function git(cwd: string, args: string[]): void {
  execFileSync("git", args, {
    cwd,
    encoding: "utf-8",
    stdio: ["ignore", "pipe", "pipe"],
  });
}

function makeRepoWithWorktree(): { repo: string; worktree: string } {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "claw-gov-wt-"));
  tempRoots.push(base);
  const repo = path.join(base, "repo");
  fs.mkdirSync(repo);
  git(repo, ["init", "-q"]);
  git(repo, ["config", "user.email", "test@example.com"]);
  git(repo, ["config", "user.name", "Test"]);
  fs.writeFileSync(path.join(repo, "README.md"), "init\n", "utf-8");
  git(repo, ["add", "-A"]);
  git(repo, ["commit", "-q", "--no-verify", "-m", "init"]);
  const worktree = path.join(base, "worktree");
  git(repo, ["worktree", "add", "-q", worktree, "-b", "wt-branch"]);
  return { repo, worktree };
}

afterEach(() => {
  while (tempRoots.length > 0) {
    fs.rmSync(tempRoots.pop()!, { recursive: true, force: true });
  }
});

describe("repository identity", () => {
  it("a linked worktree resolves to the main worktree identity", () => {
    const { repo, worktree } = makeRepoWithWorktree();
    const main = resolveRepoIdentity(repo);
    const linked = resolveRepoIdentity(worktree);

    expect(main.ok).toBe(true);
    expect(linked.ok).toBe(true);
    if (!main.ok || !linked.ok) return;
    expect(main.identity).toBe(fs.realpathSync(repo));
    expect(linked.identity).toBe(main.identity);
    expect(linked.identity).not.toBe(fs.realpathSync(worktree));
  });

  it("same spawn decision + same identity across main and worktree", () => {
    const { repo, worktree } = makeRepoWithWorktree();
    const main = resolveRepoIdentity(repo);
    const linked = resolveRepoIdentity(worktree);
    expect(main.ok && linked.ok).toBe(true);
    if (!main.ok || !linked.ok) return;

    const decision = evaluateSpawn("ArchitectAgent", "CodeAgent", {
      grantedScope: "implementation",
      repoIdentity: main.identity,
    });
    const linkedDecision = evaluateSpawn("ArchitectAgent", "CodeAgent", {
      grantedScope: "implementation",
      repoIdentity: linked.identity,
    });
    expect(linkedDecision).toEqual(decision);

    const ledger = new DelegationLedger();
    ledger.record(
      {
        actor: decision.actor,
        delegationTarget: decision.target,
        grantedScope: decision.grantedScope,
        allowed: decision.allowed,
        reason: decision.reason,
        hardExcluded: decision.hardExcluded,
        resource: decision.resource,
      },
      { repoIdentity: main.identity, now: 1000 }
    );
    ledger.record(
      {
        actor: linkedDecision.actor,
        delegationTarget: linkedDecision.target,
        grantedScope: linkedDecision.grantedScope,
        allowed: linkedDecision.allowed,
        reason: linkedDecision.reason,
        hardExcluded: linkedDecision.hardExcluded,
        resource: linkedDecision.resource,
      },
      { repoIdentity: linked.identity, now: 2000 }
    );

    expect(ledger.query({ repoIdentity: main.identity })).toHaveLength(2);
    expect(ledger.query().every((record) => record.repoIdentity === main.identity)).toBe(true);
  });

  it("fails closed on non-repos / missing roots and never guesses", () => {
    const base = fs.mkdtempSync(path.join(os.tmpdir(), "claw-gov-nonrepo-"));
    tempRoots.push(base);

    expect(resolveRepoIdentity(base).ok).toBe(false);
    expect(resolveRepoIdentity(path.join(base, "does-not-exist")).ok).toBe(false);
    expect(resolveRepoIdentity("").ok).toBe(false);
    const result = resolveRepoIdentity(base);
    if (!result.ok) expect(result.reason).toContain("cannot resolve git common dir");
  });
});
