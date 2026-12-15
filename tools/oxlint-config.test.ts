/**
 * The lint gate is on: qti-pie's oxlint.config.ts loads as oxlint loads it, under the pinned
 * toolchain, and names the rules it runs. A toolchain.config.ts the toolchain's preset cannot read
 * (a key its `Toolchain` requires left out, as `schemaModules` was at toolchain 56c99b7d) throws
 * while the config loads, which turns every lint run off; the static import below fails this module
 * on that throw, whatever the types let through.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import config from "#oxlint.config.ts";

describe("oxlint.config.ts", () => {
  it("loads under the pinned toolchain and names the rules it runs", () => {
    assert.isAbove(
      Object.keys(config.rules ?? {}).length,
      0,
      "oxlint.config.ts loaded but names no rule",
    );
  });
});
