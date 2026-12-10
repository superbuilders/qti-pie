/**
 * The reading census: `docs/spec-readings.md` and pantry's census of its readings
 * (`readingEntries` in `packages/pantry/src/test/alignment.ts`) name the same readings. It stands
 * here, in the tools suite every gate runs, and not in pantry's suite alone, so a lane that adds a
 * reading and touches no pantry file still meets it: a reading added to the register without its
 * census entry, or an entry left for a reading the register no longer holds, fails here.
 *
 * Oracle: the register itself, read by the one reader pantry's tests read it by
 * (`#pantry/test/live-readings.ts`). The register is held to its form: every top-level list item is
 * a reading, `- `, its slug in backticks inside brackets, then its bold headline, and no reading
 * bears a number, so two lanes that add a reading at once never take the same one; each slug is
 * named once.
 *
 * @module
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { readings } from "@qti-pie/pantry/test/alignment.ts";
import { registerOf } from "@qti-pie/pantry/test/live-readings.ts";

/**
 * The register, at the repository's root.
 */
const registerPath = path.resolve(import.meta.dirname, "..", "docs", "spec-readings.md");

describe("reading census", () => {
  it("every reading of docs/spec-readings.md is a bulleted item named once by its slug, and pantry's census holds exactly those readings", () => {
    const register = registerOf(readFileSync(registerPath, "utf8"));
    const slugs = register.readings.map(({ slug }) => slug);
    const held = new Set(slugs);

    assert.isAbove(slugs.length, 0, "docs/spec-readings.md holds readings");
    assert.deepStrictEqual(
      register.malformed,
      [],
      "every top-level list item of docs/spec-readings.md is a reading: `- `, its slug in backticks inside brackets, then its bold headline, and no number",
    );
    assert.deepStrictEqual(
      slugs.filter((slug, at) => slugs.indexOf(slug) !== at),
      [],
      "no two readings of docs/spec-readings.md share a slug: give the newer one a slug of its own",
    );
    assert.deepStrictEqual(
      slugs.filter((slug) => !readings.has(slug)),
      [],
      "every reading of docs/spec-readings.md has its entry, its status and owner, in readingEntries (packages/pantry/src/test/alignment.ts)",
    );
    assert.deepStrictEqual(
      [...readings.keys()].filter((slug) => !held.has(slug)),
      [],
      "readingEntries (packages/pantry/src/test/alignment.ts) holds no reading docs/spec-readings.md does not state: remove the entry or restore the reading",
    );
  });
});
