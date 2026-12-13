/**
 * The landing check (`#tools/landing.ts`) refuses each fault it exists for, planted in the
 * repository's real inputs: a held digest whose closure moved, a digest a generated module exports
 * that no landing recomputes, a reading written without its census entry (named at its line of the
 * register) and a census entry for no reading; and it passes the same inputs unplanted.
 *
 * Oracle: the stated invariants, against the real closure of checks' rules, the real
 * `registry.generated.ts` and the real register and census, each changed in one known place.
 *
 * @module
 */
import { readFileSync } from "node:fs";
import path from "node:path";
import { assert, describe, it } from "@effect/vitest";
import { readings } from "@qti-pie/pantry/test/alignment.ts";
import { Effect } from "effect";
import {
  censusFindings,
  digestNamesOf,
  heldDigests,
  registerPath,
  root,
  staleDigestFindings,
  unheldDigestFindings,
} from "#tools/landing.ts";

/**
 * The register as committed.
 */
const register = readFileSync(path.join(root, registerPath), "utf8");

/**
 * The census as committed.
 */
const census: ReadonlySet<string> = new Set(readings.keys());

/**
 * The generated module that holds checks' rules digest, as committed.
 */
const rulesModule = {
  file: "packages/checks/src/registry.generated.ts",
  source: readFileSync(path.join(root, "packages/checks/src/registry.generated.ts"), "utf8"),
} as const;

describe("the landing check", () => {
  it.effect("refuses a held digest whose closure moved, naming its file and generator", () =>
    Effect.gen(function* staleDigest() {
      for (const entry of heldDigests) {
        const now = yield* entry.closureAt(root);
        const [first = 0, ...rest] = now.digest;
        const flipped = { ...entry, committed: { ...now, digest: [first ^ 1, ...rest] } };
        const shrunk = { ...entry, committed: { ...now, files: now.files.slice(1) } };

        assert.deepStrictEqual(staleDigestFindings({ ...entry, committed: now }, now), []);
        assert.lengthOf(staleDigestFindings(flipped, now), 1);
        assert.include(
          staleDigestFindings(flipped, now)[0],
          `${entry.file}: ${entry.digest} is stale`,
        );
        assert.include(staleDigestFindings(flipped, now)[0], entry.generate);
        assert.include(
          staleDigestFindings(shrunk, now)[0],
          `its closure gained ${String(now.files[0])}`,
        );
      }
    }),
  );

  it("refuses a digest a generated file states that no landing recomputes, in a module or a JSON file", () => {
    assert.deepStrictEqual(digestNamesOf(rulesModule.source), ["rulesDigest"]);
    assert.deepStrictEqual(
      digestNamesOf('export let schemaDIGEST = "00";\n{ "closureDigest": "00", "note": "digest" }'),
      ["schemaDIGEST", "closureDigest"],
    );
    assert.deepStrictEqual(unheldDigestFindings([rulesModule], heldDigests), []);
    assert.deepStrictEqual(unheldDigestFindings([rulesModule], []), [
      `${rulesModule.file}: states rulesDigest, a checked-in digest no landing recomputes, so it can go stale unseen. Add it to heldDigests in tools/landing.ts with the closure it hashes and the command that writes it.`,
    ]);
  });

  it("refuses a reading written without its census entry at the line it is written, and an entry for no reading", () => {
    const written = `${register.trimEnd()}\n\n- [\`landing-witness-reading\`] **A reading the census does not hold.**\n`;
    const line = written.split("\n").length - 1;
    const [dropped = ""] = census;

    assert.deepStrictEqual(censusFindings(register, census), []);
    assert.deepStrictEqual(censusFindings(written, census), [
      `${registerPath}:${String(line)}: reading \`landing-witness-reading\` has no census entry. Add its status and owner to readingEntries (packages/pantry/src/test/alignment.ts) in the commit that writes the reading.`,
    ]);
    assert.deepStrictEqual(
      censusFindings(register, new Set([...census, "landing-witness-entry"])),
      [
        `packages/pantry/src/test/alignment.ts: readingEntries holds \`landing-witness-entry\`, which ${registerPath} does not state. Remove the entry or restore the reading.`,
      ],
    );
    assert.lengthOf(
      censusFindings(register, new Set([...census].filter((slug) => slug !== dropped))),
      1,
    );
    assert.deepStrictEqual(
      censusFindings(
        `${register.trimEnd()}\n\n- [\`${dropped}\`] **The same slug again.**\n`,
        census,
      ),
      [
        `${registerPath}:${String(line)}: reading \`${dropped}\` is named twice. Give the newer one a slug of its own.`,
      ],
    );
  });
});
