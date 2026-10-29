/** claw-gov v7.8.0 — repository identity (collector / I/O boundary).
 *
 * A linked worktree must resolve to the SAME identity as its main worktree.
 * `git rev-parse --show-toplevel` returns the worktree path and is therefore
 * wrong for identity; this resolver uses `--git-common-dir` plus the first
 * entry of `git worktree list --porcelain` (devclaw v10.6.1 precedent).
 * Unresolvable identity returns `ok: false` — callers fail closed, never guess.
 */

import { execFileSync } from "child_process";
import * as fs from "fs";
import * as path from "path";

export type RepoIdentityResult =
  | { readonly ok: true; readonly identity: string; readonly commonDir: string }
  | { readonly ok: false; readonly reason: string };

function canonicalPath(value: string): string {
  try {
    return fs.realpathSync(value);
  } catch {
    return path.resolve(value);
  }
}

interface GitResult {
  readonly ok: boolean;
  readonly stdout: string;
}

function git(root: string, args: string[]): GitResult {
  try {
    const stdout = execFileSync("git", ["-C", root, ...args], {
      encoding: "utf-8",
      maxBuffer: 1024 * 1024,
      stdio: ["ignore", "pipe", "pipe"],
    });
    return { ok: true, stdout };
  } catch {
    return { ok: false, stdout: "" };
  }
}

/**
 * Resolve the shared repository identity for a main worktree or any linked
 * worktree. Returns the main worktree path (canonicalised), never the
 * worktree path itself.
 */
export function resolveRepoIdentity(projectRoot: string): RepoIdentityResult {
  if (typeof projectRoot !== "string" || projectRoot.trim() === "") {
    return { ok: false, reason: "projectRoot is empty" };
  }
  if (!fs.existsSync(projectRoot)) {
    return { ok: false, reason: `projectRoot does not exist: ${projectRoot}` };
  }

  const common = git(projectRoot, ["rev-parse", "--path-format=absolute", "--git-common-dir"]);
  const commonDir = common.stdout.trim();
  if (!common.ok || commonDir === "") {
    return { ok: false, reason: `cannot resolve git common dir for ${projectRoot}` };
  }

  const list = git(projectRoot, ["worktree", "list", "--porcelain"]);
  const first = list.ok ? /^worktree (.+)$/m.exec(list.stdout) : null;
  if (first !== null) {
    return { ok: true, identity: canonicalPath(first[1].trim()), commonDir: canonicalPath(commonDir) };
  }
  if (path.basename(commonDir) === ".git") {
    return { ok: true, identity: canonicalPath(path.dirname(commonDir)), commonDir: canonicalPath(commonDir) };
  }
  return { ok: false, reason: `cannot derive main worktree from common dir ${commonDir}` };
}
