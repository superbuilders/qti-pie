/**
 * The commit a superproject records for a vendored submodule, its gitlink: read from the
 * superproject's own tree (`git ls-tree HEAD <submodule>`), never from the submodule's checkout. An
 * archive-like tree (the qti-pie gate's checkout, a tarball's extraction) fills the submodule's
 * files with no `.git` of its own, where a git command run inside the submodule reaches the
 * superproject instead and answers the superproject's commit and its whole working tree; the
 * recorded gitlink is the one fact every checkout states. A gitlink bump (the qti-pie pin car)
 * changes exactly what this reads.
 *
 * @module
 */
import { execFileSync } from "node:child_process";
import { regex } from "arkregex";

/**
 * A gitlink's entry as `git ls-tree` prints it: mode 160000, type commit, and its object id, 40
 * lowercase hex digits, before the path.
 */
const gitlinkEntry = regex("^160000 commit (?<id>[0-9a-f]{40})\t");

/**
 * The gitlink `root`'s HEAD records at `submodule`, a path from `root`; `undefined` where HEAD
 * records no gitlink there (no entry, or an entry that is no commit).
 */
export const recordedGitlinkOf = (root: string, submodule: string): string | undefined => {
  const entry = execFileSync("git", ["-C", root, "ls-tree", "HEAD", "--", submodule]).toString();

  return gitlinkEntry.exec(entry)?.groups.id;
};
