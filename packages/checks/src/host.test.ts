/**
 * A host's shaping (`#checks/host.ts`): a stored record's own fields leave out its metadata and its
 * document, and a plan's entry reads its base record's own fields, so a plan that leaves a custom
 * key among a record's fields is refused for it.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect, Option, Result } from "effect";
import { ownFieldsOf, plannedOf, readingOf } from "#checks/host.ts";
import { loadOf, pullNameOf } from "#checks/pull.ts";

/**
 * A test document of one free part.
 */
const free =
  '<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="t" title="T"><qti-test-part identifier="p" navigation-mode="nonlinear" submission-mode="simultaneous"><qti-assessment-section identifier="s" title="S" visible="false"><qti-assessment-item-ref identifier="i" href="i.xml"/></qti-assessment-section></qti-test-part></qti-assessment-test>';

/**
 * A base record whose own fields hold `toolsEnabled`.
 */
const base = {
  content: { parsed: true },
  metadata: { grade: "4" },
  rawXml: free,
  title: "T",
  toolsEnabled: ["calculator"],
} as const;

describe("a stored record's own fields", () => {
  it("are every top-level field but its metadata, its document and its parse", () => {
    assert.deepStrictEqual(ownFieldsOf(base), { title: "T", toolsEnabled: ["calculator"] });
  });

  it("are what a store's record is read with", () => {
    assert.deepStrictEqual(readingOf(0n, "t", base).fields, {
      title: "T",
      toolsEnabled: ["calculator"],
    });
  });
});

describe("a plan's entry", () => {
  it.effect(
    "is read with its base record's own fields, so a toolsEnabled it leaves in place is refused",
    () =>
      Effect.gen(function* plannedRefused() {
        const entry = { after: { metadata: { grade: "4" } }, xml: free };
        const loaded = yield* loadOf({
          gates: [],
          pull: Result.getOrThrow(pullNameOf({ source: 1n, store: "alphatest" })),
          records: [plannedOf(0n, "t", entry, base)],
        });

        assert.strictEqual(loaded.kind, "admitted");
        if (loaded.kind !== "admitted") {
          return;
        }

        assert.deepStrictEqual(
          loaded.facts.Refusal.map(({ check, code, path }) => [check, code, path]),
          [["record-no-custom-keys", "custom-key-present", "record.toolsEnabled"]],
        );
      }),
  );

  it("takes its base's metadata where it writes none", () => {
    assert.deepStrictEqual(
      plannedOf(0n, "t", { after: {}, xml: free }, base).metadata,
      Option.some({ grade: "4" }),
    );
  });
});
