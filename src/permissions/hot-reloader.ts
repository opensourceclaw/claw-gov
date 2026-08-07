/** claw-gov v7.5.0 — Permission Hot Reloader */
import * as fs from "fs";
import type { PermissionMatrix } from "./permission-matrix";
export class PermissionHotReloader {
  private watcher: fs.FSWatcher | null = null;
  start(watchPath: string, matrix: PermissionMatrix): void {
    this.stop();
    let timeout: ReturnType<typeof setTimeout>;
    this.watcher = fs.watch(watchPath, () => { clearTimeout(timeout); timeout = setTimeout(() => matrix.loadFromConfig(watchPath), 500); });
  }
  stop(): void { if (this.watcher) { this.watcher.close(); this.watcher = null; } }
}
