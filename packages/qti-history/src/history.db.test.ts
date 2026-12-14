/**
 * TimeBack's history loaded as QTI-service's driver loads it (2026-12-11): each change of a key its
 * own loader call, oldest first, a version's call `loadItemPublished` of `publishFactsOf`'s facts
 * (`itemFactsOf` and `versionFactsAt`) with the change, the key stated again and the version's
 * listing, a withdrawal's call `loadWrite` of its change alone; a key's current row, its last,
 * carries TimeBack's revision (`ChangeRevision`), a history row none. Key `A` loads version 0,
 * version 1 and its withdrawal; key `B` loads version 0, its withdrawal and version 1 reviving it.
 * Each key's current row carries its content JSON as TimeBack holds it, with no `rawXml` member
 * (none of E2E-SMOKE's 4,000 sampled rows has one); a history row carries none, since beyond-qti-2
 * 9d08345 kept none (its `assessment_*_history` tables hold `raw_xml` and `saved_at`) and served
 * none for `?version=N` (`src/routes/document-version.ts` `versionReplySchema`: identifier,
 * version, title, an item's type, metadata, rawXml and the times). `B`'s version 0 is sent as lane
 * HIST-CONTENT found 4,451 of 4,452 sampled stimulus history rows: a whole document, its `<?xml ?>`
 * declaration with it, pasted into the body, which both upstream's parse (Bun.XML: "'<?xml' is
 * reserved for the XML declaration") and `readSentXml` refuse, so no content JSON is derivable from
 * it; it loads all the same. The oracle is that history and upstream's reply field list: read back,
 * the reader's `itemReplyOf` serves `B`'s version 1 with its content JSON at its revival's change
 * and nothing of withdrawn `A`; `replyAt` serves each kept version's own source byte for byte and
 * title, `A`'s with its withdrawn standing, and no content JSON; a key whose current row states no
 * content JSON is refused ("Current content JSON"); the lists, count and search hold `B` alone,
 * under its latest version's title; and the loader's `versionDigestsOf` answers each loaded
 * version's admission digest and no row for a version never loaded.
 *
 * @module
 */
import { sentKeysAt } from "#qti-history/put-input.ts";
import { randomBytes } from "node:crypto";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/qti/test/deadline.ts";
import { fileConnections } from "@qti-pie/qti/test/file-database.ts";
import { Duration, Effect, Formatter, Option, Layer } from "effect";
import loaderLogin from "#migrations/qti/served/loader_app.ts";
import readerLogin from "#migrations/qti/served/reader_app.ts";
import scanLogin from "#migrations/qti/served/scan_app.ts";
import { folded, titleOrderOf } from "#qti-history/fold.ts";
import type { Munged } from "#qti-history/munged.ts";
import { noMungedStructure } from "#qti-history/munged.ts";
import {
  itemFactsOf,
  noMediaVerdicts,
  publishFactsOf,
  versionFactsAt,
} from "#qti-history/publish.ts";
import { documentTimeKey } from "#qti-history/schema.ts";
import { readSentXml, sentDocumentOf } from "#qti-history/sent.ts";
import { servedTextsOf } from "#qti-history/splice.ts";

/**
 * A loaded change's time, as the store's domain holds it.
 */
const documentTime = g.mintOf(documentTimeKey);

/**
 * The first microsecond of the history's times, 2026-01-01T00:00:00Z.
 */
const epoch = 1_767_225_600_000_000n;

/**
 * UTF-8 bytes of a text.
 */
const utf8 = (text: string) => new TextEncoder().encode(text);

/**
 * An item's source as TimeBack holds it, its declaration first: a choice of two whose first
 * choice's text marks the version.
 *
 * @param identifier - The item's identifier.
 * @param title - The root's title.
 * @param choice - The first choice's text.
 * @returns The source.
 */
const sourceOf = (identifier: string, title: string, choice: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${identifier}" title="${title}" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">${choice}</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>`;

/**
 * What munge makes of a source of no media, renames or repairs: the text from its root on.
 *
 * @param sent - The source.
 * @param identifier - The item's identifier.
 * @param title - The root's title.
 * @returns The munged value.
 */
const mungedOf = (sent: string, identifier: string, title: string): Munged => ({
  gapRenames: [],
  interactionType: "choice",
  media: [],
  references: [],
  renames: [],
  repairs: [],
  responseRenames: [],
  responseShifts: [],
  rootTitle: utf8(title),
  rubrics: [],
  sourceRoot: identifier,
  sourceSlots: [],
  structure: noMungedStructure,
  text: sent.slice(sent.indexOf("<qti-assessment-item")),
});

/**
 * One change of the stated history: its key, step and times, as TimeBack's row held them.
 */
interface Step {
  readonly createdAt: bigint;
  readonly identifier: string;
  /**
   * TimeBack's revision of the change, held only on a key's current row: none for a history row.
   */
  readonly revision: Option.Option<bigint>;
  readonly seq: bigint;
  readonly standing: "live" | "withdrawn";
  readonly updatedAt: bigint;
  readonly version: bigint;
  /**
   * The seq a revival sets owner and metadata at, else 0: neither ever set.
   */
  readonly factsSeq: bigint;
}

/**
 * A step's `DocumentChange` row.
 *
 * @param step - The step.
 * @returns The row.
 */
const changeOf = (step: Step) => ({
  createdAt: documentTime(step.createdAt),
  floor: 0n,
  hasMetadata: false,
  hasOwner: false,
  hasTools: false,
  identifier: step.identifier,
  kind: "item" as const,
  metadataSeq: step.factsSeq,
  ownerSeq: step.factsSeq,
  seq: step.seq,
  source: "timeback" as const,
  standing: step.standing,
  toolsSeq: 0n,
  updatedAt: documentTime(step.updatedAt),
  version: step.version,
});

/**
 * A step's `ChangeRevision` row, where TimeBack held a revision: a key's current row alone.
 *
 * @param step - The step.
 * @returns The row, or none.
 */
const revisionsOf = (step: Step) =>
  Option.match(step.revision, {
    onNone: () => [],
    onSome: (revision) => [
      {
        floor: 0n,
        identifier: step.identifier,
        kind: "item" as const,
        revision,
        seq: step.seq,
        source: "timeback" as const,
      },
    ],
  });

/**
 * A key's `DocumentKey` row, stated again on each of its calls.
 *
 * @param identifier - The key's identifier.
 * @param ordinal - Its TimeBack row identity.
 * @returns The row.
 */
const keyOf = (identifier: string, ordinal: bigint) => ({
  identifier,
  identifierFolded: folded(identifier),
  kind: "item" as const,
  name: identifier,
  ordinal,
  ordinalFloor: 0n,
});

/**
 * The facts a change carries beside the version's own and none of: owner, metadata and tools.
 */
const noFacts = {
  DocumentMetadata: [],
  DocumentOwner: [],
  MetadataFacet: [],
  MetadataString: [],
  RepairedRevision: [],
  TestTool: [],
  TestTools: [],
} as const;

/**
 * Every relation a `loadWrite` call states, empty.
 */
const emptyLoad = {
  ...noFacts,
  BodyContent: [],
  BodySlot: [],
  ChangeRevision: [],
  ChoiceRename: [],
  ContentJson: [],
  ContentRawXml: [],
  DocumentChange: [],
  DocumentKey: [],
  DocumentVersion: [],
  GapRename: [],
  JsonSlot: [],
  JsonSlotMedia: [],
  MediaFile: [],
  RawXmlBytes: [],
  ResponseRename: [],
  ResponseShape: [],
  ResponseValueShift: [],
  SourceBytes: [],
  SourceSlot: [],
  TitleBytes: [],
  VersionDocument: [],
  VersionInteraction: [],
  VersionItemCount: [],
  VersionItemType: [],
  VersionJson: [],
  VersionListing: [],
  VersionPrompt: [],
  VersionRawXml: [],
  VersionRepair: [],
  VersionTestMode: [],
} as const;

/**
 * A kept version's note: its key and number.
 */
type KeptNote = "a 0" | "a 1" | "b 0" | "b 1";

/**
 * Every kept version, each a case must reach.
 */
const keptNotes = ["a 0", "a 1", "b 0", "b 1"] as const satisfies readonly KeptNote[];

describe("a loaded history", () => {
  it.live(
    "loads versions oldest first, a withdrawal and a revival, and reads each back as stated",
    (ctx) =>
      Effect.gen(function* history() {
        const { connection } = yield* fileConnections("history");
        const run = `h${randomBytes(4).toString("hex")}`;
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
        const scan = gRuntime.DbLayer.make({
          ...connection,
          login: scanLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const a = `${run}-a`;
        const b = `${run}-b`;

        const versionOf = (
          identifier: string,
          number: bigint,
          title: string,
          row: "current" | "history" | "pasted",
        ) =>
          Effect.gen(function* version() {
            const converted = sourceOf(identifier, title, `${title} choice`);
            const sent =
              row === "pasted"
                ? converted.replace(
                    `<qti-simple-choice identifier="A">`,
                    `<qti-simple-choice identifier="A"><?xml version="1.0" encoding="UTF-8"?>\n`,
                  )
                : converted;
            const read = yield* Effect.result(readSentXml(sent));
            const contentText =
              read._tag === "Success"
                ? Option.some(JSON.stringify(read.success.content))
                : Option.none();
            if (row === "pasted") {
              assert.isTrue(Option.isNone(contentText), "a pasted declaration is no XML to read");
            }
            const published = yield* publishFactsOf(
              yield* sentDocumentOf(utf8(sent)),
              mungedOf(converted, identifier, title),
              {
                columns: Option.none(),
                identifier,
                kind: "item",
                received: sent,
                row:
                  row === "current"
                    ? Option.map(contentText, (text) => ({
                        body: utf8(JSON.stringify({ identifier, title })),
                        content: utf8(text),
                        title: utf8(title),
                      }))
                    : Option.none(),
                verdicts: noMediaVerdicts,
              },
            );

            return { contentText, identifier, number, published, sent, title };
          });
        type Version = Effect.Success<ReturnType<typeof versionOf>>;

        const a0 = yield* versionOf(a, 0n, "Alpha first", "history");
        const a1 = yield* versionOf(a, 1n, "Alpha second", "current");
        assert.notProperty(
          JSON.parse(Option.getOrThrow(a1.contentText)),
          "rawXml",
          "TimeBack's content JSON holds no rawXml member (E2E-SMOKE's 4,000 sampled rows)",
        );
        const b0 = yield* versionOf(b, 0n, "Bravo first", "pasted");
        const b1 = yield* versionOf(b, 1n, "Bravo revived", "current");
        const c0 = yield* versionOf(`${run}-c`, 0n, "Charlie", "history");
        const ordinals = new Map([
          [a, 1n],
          [b, 2n],
          [c0.identifier, 3n],
        ]);

        const versionCall = (version: Version, step: Step) => ({
          facts: {
            insert: {
              ...noFacts,
              ...itemFactsOf(version.published),
              ...versionFactsAt(version.published.version, {
                identifier: version.identifier,
                kind: "item",
                number: version.number,
                seq: step.seq,
              }),
              ChangeRevision: revisionsOf(step),
              DocumentChange: [changeOf(step)],
              DocumentKey: [keyOf(version.identifier, ordinals.get(version.identifier) ?? 0n)],
              VersionListing: [
                {
                  identifier: version.identifier,
                  kind: "item" as const,
                  number: version.number,
                  titleFolded: folded(version.title),
                  titleOrder: titleOrderOf(utf8(version.title)),
                },
              ],
            },
          },
          params: { sentKeys: sentKeysAt(version.published, version.number) },
        });
        const withdrawalCall = (step: Step) => ({
          facts: {
            insert: {
              ...emptyLoad,
              ChangeRevision: revisionsOf(step),
              DocumentChange: [changeOf(step)],
              DocumentKey: [keyOf(step.identifier, ordinals.get(step.identifier) ?? 0n)],
            },
          },
          params: {},
        });

        const at = (k: number) => epoch + BigInt(k) * 1_000_000n;
        const aSteps = [
          {
            createdAt: at(0),
            factsSeq: 0n,
            identifier: a,
            revision: Option.none(),
            seq: 0n,
            standing: "live",
            updatedAt: at(0),
            version: 0n,
          },
          {
            createdAt: at(0),
            factsSeq: 0n,
            identifier: a,
            revision: Option.none(),
            seq: 1n,
            standing: "live",
            updatedAt: at(1),
            version: 1n,
          },
          {
            createdAt: at(0),
            factsSeq: 0n,
            identifier: a,
            revision: Option.some(3n),
            seq: 2n,
            standing: "withdrawn",
            updatedAt: at(2),
            version: 1n,
          },
        ] as const satisfies readonly Step[];
        const bSteps = [
          {
            createdAt: at(3),
            factsSeq: 0n,
            identifier: b,
            revision: Option.none(),
            seq: 0n,
            standing: "live",
            updatedAt: at(3),
            version: 0n,
          },
          {
            createdAt: at(3),
            factsSeq: 0n,
            identifier: b,
            revision: Option.none(),
            seq: 1n,
            standing: "withdrawn",
            updatedAt: at(4),
            version: 0n,
          },
          {
            createdAt: at(3),
            factsSeq: 2n,
            identifier: b,
            revision: Option.some(3n),
            seq: 2n,
            standing: "live",
            updatedAt: at(5),
            version: 1n,
          },
        ] as const satisfies readonly Step[];

        yield* Effect.provide(
          Effect.gen(function* load() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
            });
            const calls = [
              db.workload.loadItemPublished.once(versionCall(a0, aSteps[0])),
              db.workload.loadItemPublished.once(versionCall(b0, bSteps[0])),
              db.workload.loadItemPublished.once(versionCall(a1, aSteps[1])),
              db.workload.loadWrite.once(withdrawalCall(bSteps[1])),
              db.workload.loadWrite.once(withdrawalCall(aSteps[2])),
              db.workload.loadItemPublished.once(versionCall(b1, bSteps[2])),
            ];
            for (const [k, call] of calls.entries()) {
              const outcome = yield* call;
              assert.strictEqual(outcome._tag, "accepted", `load call ${String(k)} is accepted`);
            }
            const unserved = yield* Effect.flip(
              db.workload.loadItemPublished.once(
                versionCall(c0, {
                  createdAt: at(6),
                  factsSeq: 0n,
                  identifier: c0.identifier,
                  revision: Option.some(3n),
                  seq: 0n,
                  standing: "live",
                  updatedAt: at(6),
                  version: 0n,
                }),
              ),
            );
            assert.deepStrictEqual(
              unserved._tag === "refused" &&
                unserved.refused.kind !== "above" &&
                unserved.refused.kind !== "missing"
                ? unserved.refused.laws.map(({ law }) => law.entry.name)
                : [],
              ["Current content JSON"],
              "a current row with no content JSON is refused: a read without ?version= serves one",
            );

            const digests = [
              ...(yield* db.workload.versionDigestsOf.once({
                facts: {},
                params: {
                  keys: [a0, a1, b0, b1, { identifier: b, number: 2n }].map((version) => ({
                    identifier: version.identifier,
                    kind: "item" as const,
                    number: version.number,
                  })),
                },
              })),
            ];
            assert.sameDeepMembers(
              digests.map((row) => [row.identifier, row.number, row.digest.toString()]),
              [a0, a1, b0, b1].map((version) => [
                version.identifier,
                version.number,
                String(version.published.qti.Document[0]?.digest),
              ]),
              "each loaded version's admission digest, and no row for a version never loaded",
            );
          }),
          loader,
          { local: true },
        );

        yield* Effect.provide(
          Effect.gen(function* read() {
            const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
            const scanDb = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const decoded = (bytes: Uint8Array) => new TextDecoder().decode(bytes);
            const sourceText = (version: Version) =>
              decoded(version.published.timeback.SourceBytes[0]?.bytes ?? new Uint8Array());

            const current = [
              ...(yield* db.workload.itemReplyOf.once({
                facts: {},
                params: { identifier: b },
              })),
            ];
            assert.deepStrictEqual(
              current.map((row) => [
                row.number,
                row.revision,
                row.createdAt,
                row.updatedAt,
                decoded(row.rawXml),
                servedTextsOf(row, () => "").content,
              ]),
              [
                [
                  1n,
                  3n,
                  documentTime(at(3)),
                  documentTime(at(5)),
                  sourceText(b1),
                  Option.getOrThrow(b1.contentText),
                ],
              ],
              "the revived key serves its reviving version and its content JSON at the revival's change",
            );
            assert.lengthOf(
              [
                ...(yield* db.workload.itemReplyOf.once({
                  facts: {},
                  params: { identifier: a },
                })),
              ],
              0,
              "a withdrawn key serves no current document",
            );

            const kept = { "a 0": a0, "a 1": a1, "b 0": b0, "b 1": b1 } as const;
            yield* searched(
              ctx,
              exhaust(
                {
                  box: "every loaded version of a withdrawn key and of a revived one, read by replyAt",
                  caseHang: Duration.minutes(1),
                  coverage: requiredInSpace<KeptNote>(keptNotes),
                  generator: (source) => source.draw(element(keptNotes)),
                  literal: Formatter.format,
                  oracle: {
                    kind: "specification",
                    name: "the history the test loads, read as beyond-qti-2 9d08345's versionReply answers ?version=N: each version's own source and title at its key's standing, and no content JSON",
                  },
                  suite: "timeback/history",
                },
                (note, c) =>
                  Effect.gen(function* oneVersion() {
                    c.note(note);
                    const version = kept[note];
                    const rows = [
                      ...(yield* db.workload.replyAt.once({
                        facts: {},
                        params: {
                          identifier: version.identifier,
                          kind: "item",
                          number: version.number,
                        },
                      })),
                    ];
                    assert.deepStrictEqual(
                      rows.map((row) => [
                        row.number,
                        row.standing,
                        decoded(row.title),
                        decoded(row.rootTitle),
                        decoded(row.rawXml),
                        "content" in row,
                        "body" in row,
                        row.revision,
                      ]),
                      [
                        [
                          version.number,
                          version.identifier === a ? "withdrawn" : "live",
                          version.title,
                          version.title,
                          version.sent,
                          false,
                          false,
                          3n,
                        ],
                      ],
                      `${note}: its own source byte for byte and the title its XML names, no content JSON and no body, tagged with its key's current revision as upstream tagged a version read`,
                    );
                  }),
              ),
            );
            assert.lengthOf(
              [
                ...(yield* db.workload.replyAt.once({
                  facts: {},
                  params: { identifier: b, kind: "item", number: 2n },
                })),
              ],
              0,
              "a version never loaded is no row",
            );

            const params = { kind: "item" } as const;
            const window = { anchor: { kind: "start" }, size: 10 } as const;
            assert.deepStrictEqual(
              [...(yield* db.workload.listIdentifierAsc.once({ facts: {}, params, window }))].map(
                (row) => row.identifier,
              ),
              [b],
              "the list holds the revived key alone",
            );
            const [count] = [...(yield* scanDb.workload.liveCountOf.once({ facts: {}, params }))];
            assert.strictEqual(count?.live, 1n, "one live key");
            const found = (term: string) =>
              Effect.map(
                scanDb.workload.searchIdentifierAsc.once({
                  facts: {},
                  params: { ...params, term: folded(term) },
                  window,
                }),
                (rows) => [...rows].map((row) => row.identifier),
              );
            assert.deepStrictEqual(yield* found("revived"), [b], "the latest title is found");
            assert.deepStrictEqual(yield* found("bravo first"), [], "a past title is not");
            assert.deepStrictEqual(yield* found("alpha"), [], "a withdrawn key is not");
          }),
          Layer.merge(reader, scan),
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
