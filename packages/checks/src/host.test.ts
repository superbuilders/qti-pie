/**
 * A host's shaping (`#checks/host.ts`): a stored record's own fields leave out its metadata and its
 * document, and a plan's entry reads its base record's own fields, so a plan that leaves a custom
 * key among a record's fields is refused for it; a plan's entry reads the metadata it writes,
 * whatever JSON value that is, `null` among them, and its base's only where it writes none.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter, Option, Result } from "effect";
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

  it.effect(
    "reads the metadata it writes, null among them, and its base's only where it writes none",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "an entry writing no metadata, null, a number, a text, an array or an object, over a base with metadata or with none",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<"base" | "none" | "written">([
              "base",
              "none",
              "written",
            ] as const),
            generator: (source) => ({
              base: source.draw(element([base, { rawXml: free, title: "T" }] as const)),
              written: source.draw(
                element([
                  { kind: "none" },
                  { kind: "some", value: null },
                  { kind: "some", value: 3 },
                  { kind: "some", value: "4" },
                  { kind: "some", value: ["4"] },
                  { kind: "some", value: { grade: "5" } },
                ] as const),
              ),
            }),
            literal: Formatter.format,
            oracle: {
              kind: "specification",
              name: "host.ts's plannedOf: the metadata the entry writes, or else its base's",
            },
            suite: "checks/host-planned-metadata",
          },
          ({ base: record, written }, c) =>
            Effect.sync(() => {
              const expected =
                written.kind === "some"
                  ? Option.some(written.value)
                  : "metadata" in record
                    ? Option.some(record.metadata)
                    : Option.none();

              c.note(written.kind === "some" ? "written" : "metadata" in record ? "base" : "none");
              assert.deepStrictEqual(
                plannedOf(
                  0n,
                  "t",
                  {
                    after: written.kind === "some" ? { metadata: written.value } : {},
                    xml: free,
                  },
                  record,
                ).metadata,
                expected,
              );
            }),
        ),
      ),
  );
});
