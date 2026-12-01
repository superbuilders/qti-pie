/**
 * The recorded gitlink (`#checks/gitlink.ts`) in an archive-like tree: a superproject whose HEAD
 * records a gitlink for `vendor/sub`, with the submodule's files present and no `.git` of their
 * own, as the qti-pie gate's checkout and a tarball's extraction leave them. The gitlink read is
 * the one HEAD records, never the superproject's own commit, and a path HEAD records no gitlink for
 * reads none.
 *
 * @module
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { recordedGitlinkOf } from "#checks/gitlink.ts";

/**
 * A commit id the superproject records as its submodule's gitlink, which names no object it holds.
 */
const pinned = "26760a212ce0f81e3bbc65e0fd942cd19b4bc1b3";

/**
 * Run git in a folder, as an identity of its own.
 */
const git = (cwd: string, args: readonly string[]): string =>
  execFileSync("git", ["-C", cwd, "-c", "user.name=t", "-c", "user.email=t@t", ...args])
    .toString()
    .trim();

describe("the recorded gitlink", () => {
  it("reads the commit HEAD records for the submodule, though the submodule holds no .git", () => {
    const root = mkdtempSync(path.join(tmpdir(), "gitlink-"));

    try {
      git(root, ["init", "-q"]);
      writeFileSync(path.join(root, "a.txt"), "a");
      git(root, ["add", "a.txt"]);
      git(root, ["update-index", "--add", "--cacheinfo", `160000,${pinned},vendor/sub`]);
      git(root, ["commit", "-q", "-m", "pin"]);
      mkdirSync(path.join(root, "vendor", "sub"), { recursive: true });
      writeFileSync(path.join(root, "vendor", "sub", "package.json"), "{}");

      const superproject = git(root, ["rev-parse", "HEAD"]);

      assert.strictEqual(recordedGitlinkOf(root, "vendor/sub"), pinned);
      assert.notStrictEqual(recordedGitlinkOf(root, "vendor/sub"), superproject);
      assert.isUndefined(recordedGitlinkOf(root, "a.txt"));
      assert.isUndefined(recordedGitlinkOf(root, "vendor/none"));
    } finally {
      rmSync(root, { force: true, recursive: true });
    }
  });
});
