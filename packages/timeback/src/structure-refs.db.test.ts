/**
 * A test's item refs as the load stores them and `/questions` reads them (`testReplyOf`'s structure
 * and `testItemsOf`'s items, of `#timeback/logins.ts`), the load driver's blocker of 2026-12-11
 * (306 of 330 converted tests refused by "Test structure", each ref's section stated as its
 * position among the test's refs): a test of two parts, many refs across few direct sections,
 * nested sections two deep among them and a section that holds only a nested one, published through
 * `publishFactsOf` and loaded through `loadTestPublished` as the driver loads it, after its items.
 * The oracle is a walk of the stated layout, independent of the publish's reading of positions:
 * each ref, in document order, its part, the ordinal of its part's direct section holding it, its
 * place among that section's refs, and its innermost section where a nested one holds it.
 *
 * @module
 */
import { sentKeysAt } from "#timeback/put-input.ts";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { regex } from "arkregex";
import { Effect, Option } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import { folded, titleOrderOf } from "#timeback/fold.ts";
import type { Munged, MungedReference } from "#timeback/munged.ts";
import { noMediaVerdicts, publishFactsOf, testFactsOf, versionFactsAt } from "#timeback/publish.ts";
import { documentTimeKey } from "#timeback/schema.ts";
import { loadInputOf, publishedOf } from "#timeback/sla/documents.ts";
import { sentDocumentOf } from "#timeback/sent.ts";

/**
 * UTF-8 bytes of a text.
 */
const utf8 = (text: string) => new TextEncoder().encode(text);

/**
 * A section's content: a ref by its item's letter, or a nested section and its content.
 */
type Entry = string | { readonly nested: string; readonly entries: readonly Entry[] };

/**
 * The test's layout: each part's direct sections, by identifier, each with its content in document
 * order. Eight items, `a` to `h`, each named by many refs.
 */
const layout: readonly (readonly { readonly id: string; readonly entries: readonly Entry[] }[])[] =
  [
    [
      {
        entries: [
          "a",
          "b",
          { entries: ["c", "d", { entries: ["e"], nested: "N1" }], nested: "N0" },
          "f",
        ],
        id: "S0",
      },
      { entries: ["a", "b", "c"], id: "S1" },
    ],
    [
      { entries: [{ entries: ["g"], nested: "N2" }], id: "S2" },
      {
        entries: ["h", "a", "b", "c", "d", "e", "f", "g", "h", "a", "b", "c", "d", "e", "f", "g"],
        id: "S3",
      },
    ],
  ];

/**
 * One ref as the oracle reads the layout.
 */
interface Expected {
  readonly item: string;
  readonly part: bigint;
  readonly section: bigint;
  readonly place: bigint;
  readonly innermost: Option.Option<string>;
}

/**
 * A section's content walked: its refs' items with their innermost sections, and its XML.
 */
interface Walked {
  readonly refs: readonly { readonly item: string; readonly innermost: Option.Option<string> }[];
  readonly xml: string;
}

/**
 * Walk a section's content, in document order, into its refs and its text.
 *
 * @param entries - The content.
 * @param scope - The identifier of the section it is the content of, which names its refs.
 * @param innermost - The innermost nested section holding it, none for the direct section's own.
 * @returns Its refs' items with their innermost sections, and its XML.
 */
const walked = (
  entries: readonly Entry[],
  scope: string,
  innermost: Option.Option<string>,
): Walked =>
  entries.reduce<Walked>(
    (done, entry) => {
      if (typeof entry === "string") {
        return {
          refs: [...done.refs, { innermost, item: entry }],
          xml: `${done.xml}<qti-assessment-item-ref identifier="${scope}-${String(done.refs.length)}" href="urn:timeback:item:${entry}"/>`,
        };
      }
      const inner = walked(entry.entries, entry.nested, Option.some(entry.nested));

      return {
        refs: [...done.refs, ...inner.refs],
        xml: `${done.xml}<qti-assessment-section identifier="${entry.nested}" title="${entry.nested}" visible="true">${inner.xml}</qti-assessment-section>`,
      };
    },
    { refs: [], xml: "" },
  );

/**
 * The layout's text, and its refs as the oracle expects them.
 */
const sections = layout.map((part) =>
  part.map((section) => ({ ...section, ...walked(section.entries, section.id, Option.none()) })),
);
const testText = [
  `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="T" title="T">`,
  ...sections.map(
    (part, p) =>
      `<qti-test-part identifier="P${String(p)}" navigation-mode="linear" submission-mode="individual">${part
        .map(
          (section) =>
            `<qti-assessment-section identifier="${section.id}" title="${section.id}" visible="true">${section.xml}</qti-assessment-section>`,
        )
        .join("")}</qti-test-part>`,
  ),
  `</qti-assessment-test>`,
].join("");
/**
 * The source {@link testText} was converted from, as TimeBack stored it: each item ref named by its
 * item's key, upstream's `item_identifiers`, which the conversion renamed apart by scope.
 */
const testSent = testText.replace(
  regex('identifier="[^"]*" href="urn:timeback:item:([^"]*)"', "g"),
  'identifier="$1" href="urn:timeback:item:$1"',
);
const expected: readonly Expected[] = sections.flatMap((part, p) =>
  part.flatMap((section, s) =>
    section.refs.map((ref, place) => ({
      innermost: ref.innermost,
      item: ref.item,
      part: BigInt(p),
      place: BigInt(place),
      section: BigInt(s),
    })),
  ),
);

/**
 * Munge's value of the test: its parts and direct sections as written, its references in document
 * order.
 */
const munged: Munged = {
  gapRenames: [],
  interactionType: "unknown",
  media: [],
  references: expected.map((ref): MungedReference => ({
    href: Option.some(utf8(`urn:timeback:item:${ref.item}`)),
    identifier: ref.item,
    kind: "item",
    nested: Option.map(ref.innermost, utf8),
    rules: [],
  })),
  renames: [],
  repairs: [],
  responseRenames: [],
  responseShifts: [],
  rootTitle: utf8("T"),
  rubrics: [],
  sourceRoot: "T",
  sourceSlots: [],
  structure: {
    outcomes: [],
    parts: sections.map((_, p) => ({
      converted: `P${String(p)}`,
      identifier: Option.some(utf8(`P${String(p)}`)),
      navigationMode: Option.some(utf8("linear")),
      rules: [],
      submissionMode: Option.some(utf8("individual")),
    })),
    sections: sections.flat().map((section) => ({
      converted: section.id,
      fixed: false,
      identifier: Option.some(utf8(section.id)),
      required: false,
      rules: [],
      title: Option.some(utf8(section.id)),
      visible: true,
    })),
  },
  text: testText,
};

/**
 * The instant every change is stamped at: a constant, since no verdict reads it.
 */
const changedAt = g.mintOf(documentTimeKey)(1_796_947_200_000_000n);

describe("a test's item refs", () => {
  it.live(
    "store and read each ref's part, direct section and place in it, across parts and nested sections",
    () =>
      Effect.gen(function* refs() {
        const { connection } = yield* fileConnections("structure_refs");
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const reader = gRuntime.DbLayer.make({
          ...connection,
          login: readerLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const items = yield* Effect.forEach(["a", "b", "c", "d", "e", "f", "g", "h"], (item) =>
          publishedOf(item, { bytes: 1024, kind: "item", media: 0, stimulusRefs: 0 }),
        );
        const test = yield* publishFactsOf(yield* sentDocumentOf(utf8(testSent)), munged, {
          columns: Option.none(),
          identifier: "T",
          kind: "test",
          name: "T",
          received: testText,
          row: Option.some({ body: utf8("{}"), content: utf8("{}"), title: utf8("T") }),
          verdicts: noMediaVerdicts,
        });

        yield* Effect.provide(
          Effect.gen(function* load() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
            });
            const loadedItems = yield* db.workload.loadItemPublished.once(loadInputOf(items));
            assert.strictEqual(loadedItems._tag, "accepted", "the items are loaded");
            const loaded = yield* db.workload.loadTestPublished.once({
              facts: {
                insert: {
                  ...testFactsOf(test),
                  ...versionFactsAt(test.version, {
                    identifier: "T",
                    kind: "test",
                    number: 0n,
                    seq: 0n,
                  }),
                  ChangeRevision: [
                    {
                      floor: 0n,
                      identifier: "T",
                      kind: "test",
                      revision: 1n,
                      seq: 0n,
                      source: "timeback",
                    },
                  ],
                  DocumentChange: [
                    {
                      createdAt: changedAt,
                      floor: 0n,
                      hasMetadata: false,
                      hasOwner: false,
                      hasTools: false,
                      identifier: "T",
                      kind: "test",
                      metadataSeq: 0n,
                      ownerSeq: 0n,
                      seq: 0n,
                      source: "timeback",
                      standing: "live",
                      toolsSeq: 0n,
                      updatedAt: changedAt,
                      version: 0n,
                    },
                  ],
                  DocumentKey: [
                    {
                      identifier: "T",
                      identifierFolded: folded("T"),
                      kind: "test",
                      name: "T",
                      ordinal: 1n,
                      ordinalFloor: 0n,
                    },
                  ],
                  DocumentMetadata: [],
                  DocumentOwner: [],
                  MetadataFacet: [],
                  MetadataString: [],
                  RepairedRevision: [],
                  TestTool: [],
                  TestTools: [],
                  VersionListing: [
                    {
                      identifier: "T",
                      kind: "test",
                      number: 0n,
                      titleFolded: folded("T"),
                      titleOrder: titleOrderOf(utf8("T")),
                    },
                  ],
                },
              },
              params: { sentKeys: sentKeysAt(test, 0n) },
            });
            assert.strictEqual(loaded._tag, "accepted", "the test is loaded, every ref in place");
          }),
          loader,
          { local: true },
        );

        const { questions, reply } = yield* Effect.provide(
          Effect.gen(function* read() {
            const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
            const input = { facts: {}, params: { identifier: "T" } } as const;
            const [testItems] = [...(yield* db.workload.testItemsOf.once(input))];
            const [testReply] = [...(yield* db.workload.testReplyOf.once(input))];

            return { questions: testItems, reply: testReply };
          }),
          reader,
          { local: true },
        );
        const innermost = new Map(
          (reply?.nestedRefs ?? []).map(
            (ref) => [ref.start, new TextDecoder().decode(ref.section)] as const,
          ),
        );
        assert.deepStrictEqual(
          (reply?.itemRefs ?? []).map((ref) => [
            ref.identifier,
            ref.part,
            ref.section,
            ref.place,
            Option.fromNullishOr(innermost.get(ref.start)),
          ]),
          expected.map((ref) => [ref.item, ref.part, ref.section, ref.place, ref.innermost]),
          "every ref in document order: its part, its direct section, its place there and its innermost section",
        );
        assert.deepStrictEqual(
          (questions?.refs ?? []).map((ref) => ref.identifier),
          expected.map((ref) => ref.item),
          "/questions' items, every ref's live item in document order",
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
