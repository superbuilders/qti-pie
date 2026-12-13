/**
 * A list's count is the rows its pages yield, and a closed key is listed exactly where a read by
 * key serves it (lane LIVE-COUNT, 2026-12-13): PS-1280's T0 load left every deleted key's latest
 * change a revision-less history row (its withdrawal, FINISH's, not yet written), and the
 * unfiltered `total` counted each of them while the pages' replies and the reads by key served
 * none.
 *
 * The space is every chain of at most four changes a key's history can be (a first version, then
 * versions, withdrawals and revivals, never two withdrawals in a row), each loaded as QTI-service's
 * driver loads it, one loader call a change, oldest first, a withdrawal its own later call, and cut
 * after each of its calls: a chain loaded whole has its last change, its current row, carry
 * TimeBack's revision, and its key is then closed (`closeKeysWrite`, "Closed key current"), as the
 * done gate closes each key it verified; a chain cut short has no revision and stays open, as a
 * skipped or stopped phase leaves it. Every shape and cut is a key of one store, items all.
 *
 * The oracle is the stated history alone: a key is live exactly where its whole chain loaded and
 * its last change is a version, and an open key whose last loaded change is a version is a live
 * entry no read by key serves. Against it, read back: each count equals the rows its pages yield
 * (the count binds its listing); the pages list the live keys and the open live entries, every
 * closed one with its reply; each read by key serves exactly the live keys; and `openKeysOf` lists
 * exactly the keys cut short, the done gate's proof that a load is complete.
 *
 * @module
 */
import { sentKeysAt } from "#timeback/put-input.ts";
import { randomBytes } from "node:crypto";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assertThat, isSortedBy, setOf } from "@bjornpagen/testing/matcher";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Duration, Effect, Layer, Option, Order } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import scanLogin from "#migrations/qti/served/timeback_scan_app.ts";
import { folded, titleOrderOf } from "#timeback/fold.ts";
import type { Munged } from "#timeback/munged.ts";
import { noMungedStructure } from "#timeback/munged.ts";
import { itemFactsOf, noMediaVerdicts, publishFactsOf, versionFactsAt } from "#timeback/publish.ts";
import { documentTimeKey } from "#timeback/schema.ts";
import { readSentXml, sentDocumentOf } from "#timeback/sent.ts";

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
 * One step of a key's history: a version (its first, a continuation or a revival) or a withdrawal.
 */
type Move = "version" | "withdrawal";

/**
 * Every chain of at most four moves a key's history can be: a version first, never two
 * withdrawals in a row, in order of length.
 */
const chains: ReadonlyArray<ReadonlyArray<Move>> = (() => {
  const grown = (chain: ReadonlyArray<Move>): ReadonlyArray<ReadonlyArray<Move>> =>
    chain.length === 4
      ? [chain]
      : [
          chain,
          ...grown([...chain, "version"]),
          ...(chain.at(-1) === "withdrawal" ? [] : grown([...chain, "withdrawal"])),
        ];
  return grown(["version"]).toSorted((a, b) => a.length - b.length);
})();

/**
 * One key of the store: a chain and how many of its calls the load made, all of them or fewer.
 */
interface Shape {
  readonly chain: ReadonlyArray<Move>;
  readonly loaded: number;
}

/**
 * Every chain cut after each of its calls.
 */
const shapes: ReadonlyArray<Shape> = chains.flatMap((chain) =>
  Array.from({ length: chain.length }, (_, k) => ({ chain, loaded: k + 1 })),
);

/**
 * What a shape's key is, by the stated history: live where its whole chain loaded and it ends in
 * a version; a withdrawn head where it ends in a withdrawal; a history-only head where its load
 * was cut short, its loaded head a version or a withdrawal TimeBack held no revision for.
 */
type Situation = "live" | "withdrawn head" | "history-only head" | "revived";

/**
 * Every situation a case must reach.
 */
const situations = [
  "live",
  "withdrawn head",
  "history-only head",
  "revived",
] as const satisfies readonly Situation[];

/**
 * Whether a shape's key is live, by the stated history alone.
 *
 * @param shape - The shape.
 * @returns Whether TimeBack's current row of the key is live and loaded.
 */
const liveOf = (shape: Shape) =>
  shape.loaded === shape.chain.length && shape.chain.at(-1) === "version";

/**
 * A shape's situations.
 *
 * @param shape - The shape.
 * @returns Each situation it is.
 */
const situationsOf = (shape: Shape): ReadonlyArray<Situation> => [
  ...(liveOf(shape) ? (["live"] as const) : []),
  ...(shape.loaded < shape.chain.length ? (["history-only head"] as const) : []),
  ...(shape.loaded === shape.chain.length && shape.chain.at(-1) === "withdrawal"
    ? (["withdrawn head"] as const)
    : []),
  ...(shape.chain
    .slice(0, shape.loaded)
    .some((move, k) => move === "version" && k > 0 && shape.chain[k - 1] === "withdrawal")
    ? (["revived"] as const)
    : []),
];

/**
 * An item's source as TimeBack holds it: a choice of two whose first choice's text marks the
 * version.
 *
 * @param identifier - The item's identifier.
 * @param title - The root's title.
 * @returns The source.
 */
const sourceOf = (identifier: string, title: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${identifier}" title="${title}" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-simple-choice identifier="A">${title}</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice></qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/></qti-assessment-item>`;

/**
 * What munge makes of a source of no media, renames or repairs.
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
 * A loaded change's `DocumentChange` row, an item's, as a load call states it.
 *
 * @param fields - The change's key, step, times, standing and facts' seq.
 * @returns The row.
 */
const changeRow = (fields: {
  readonly createdAt: bigint;
  readonly factsSeq: bigint;
  readonly identifier: string;
  readonly seq: bigint;
  readonly standing: "live" | "withdrawn";
  readonly updatedAt: bigint;
  readonly version: bigint;
}) => ({
  createdAt: documentTime(fields.createdAt),
  floor: 0n,
  hasMetadata: false,
  hasOwner: false,
  hasTools: false,
  identifier: fields.identifier,
  kind: "item" as const,
  metadataSeq: fields.factsSeq,
  ownerSeq: fields.factsSeq,
  seq: fields.seq,
  source: "timeback" as const,
  standing: fields.standing,
  toolsSeq: 0n,
  updatedAt: documentTime(fields.updatedAt),
  version: fields.version,
});

/**
 * A loaded change's row.
 */
type Change = ReturnType<typeof changeRow>;

/**
 * A change's `ChangeRevision` rows: TimeBack's revision on a key's current row, none on a history
 * row.
 */
type Revisions = ReadonlyArray<{
  readonly floor: bigint;
  readonly identifier: string;
  readonly kind: "item";
  readonly revision: bigint;
  readonly seq: bigint;
  readonly source: "timeback";
}>;

/**
 * The size of a page the walks read: smaller than the live keys, so each walk reads several.
 */
const pageSize = 4;

describe("a list's count and its pages", () => {
  it.live(
    "count the keys the pages yield and a read by key serves, over every loaded history and every cut",
    (ctx) =>
      Effect.gen(function* liveCount() {
        const { connection } = yield* fileConnections("live_count");
        const run = `n${randomBytes(4).toString("hex")}`;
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
        const identifierOf = (k: number) => `${run}-${String(k).padStart(2, "0")}`;
        const keys = shapes.map((shape, k) => ({ identifier: identifierOf(k), shape }));

        const calls = yield* Effect.forEach(keys, ({ identifier, shape }, k) =>
          Effect.gen(function* callsOf() {
            const ordinal = BigInt(k + 1);
            const key = {
              identifier,
              identifierFolded: folded(identifier),
              kind: "item" as const,
              name: identifier,
              ordinal,
              ordinalFloor: 0n,
            };
            const lastVersion = shape.chain.lastIndexOf("version");
            const at = (step: number) => epoch + BigInt(k * 10 + step) * 1_000_000n;
            let version = -1n;
            let factsSeq = 0n;
            const out: Array<
              | {
                  readonly change: Change;
                  readonly key: typeof key;
                  readonly kind: "withdrawal";
                  readonly revisions: Revisions;
                }
              | {
                  readonly change: Change;
                  readonly itemTypes: ReadonlyArray<string>;
                  readonly key: typeof key;
                  readonly kind: "version";
                  readonly published: Effect.Success<ReturnType<typeof publishFactsOf>>;
                  readonly revisions: Revisions;
                  readonly title: string;
                  readonly version: bigint;
                }
            > = [];
            for (const [step, move] of shape.chain.slice(0, shape.loaded).entries()) {
              const seq = BigInt(step);
              const current = step === shape.chain.length - 1;
              const revived = step > 0 && shape.chain[step - 1] === "withdrawal";
              factsSeq = revived ? seq : factsSeq;
              version = move === "version" ? version + 1n : version;
              const change = changeRow({
                createdAt: at(0),
                factsSeq,
                identifier,
                seq,
                standing: move === "version" ? "live" : "withdrawn",
                updatedAt: at(step),
                version,
              });
              const revisions: Revisions = current
                ? [
                    {
                      floor: 0n,
                      identifier,
                      kind: "item" as const,
                      revision: BigInt(k + 1),
                      seq,
                      source: "timeback" as const,
                    },
                  ]
                : [];
              if (move === "withdrawal") {
                out.push({ change, key, kind: "withdrawal" as const, revisions });
                continue;
              }
              const title = `${identifier} v${String(version)}`;
              const sent = sourceOf(identifier, title);
              const read = yield* readSentXml(sent);
              const published = yield* publishFactsOf(
                yield* sentDocumentOf(utf8(sent)),
                mungedOf(sent, identifier, title),
                {
                  columns: Option.none(),
                  identifier,
                  kind: "item",
                  received: sent,
                  row:
                    step === lastVersion
                      ? Option.some({
                          body: utf8(JSON.stringify({ identifier, title })),
                          content: utf8(JSON.stringify(read.content)),
                          title: utf8(title),
                        })
                      : Option.none(),
                  verdicts: noMediaVerdicts,
                },
              );
              out.push({
                change,
                itemTypes: published.version.itemTypes.map((type) => type.itemType),
                key,
                kind: "version" as const,
                published,
                revisions,
                title,
                version,
              });
            }
            return out;
          }),
        );
        const [itemType, ...otherTypes] = [
          ...new Set(
            calls.flat().flatMap((call) => (call.kind === "version" ? call.itemTypes : [])),
          ),
        ];
        assert.isDefined(itemType, "a loaded version states its item type");
        assert.lengthOf(otherTypes, 0, "every loaded version is of one item type");

        yield* Effect.provide(
          Effect.gen(function* load() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
            });
            const rounds = calls.reduce((most, one) => Math.max(most, one.length), 0);
            for (let round = 0; round < rounds; round += 1) {
              for (const [k, one] of calls.entries()) {
                const call = one[round];
                if (call === undefined) {
                  continue;
                }
                const outcome =
                  call.kind === "version"
                    ? yield* db.workload.loadItemPublished.once({
                        facts: {
                          insert: {
                            ...noFacts,
                            ...itemFactsOf(call.published),
                            ...versionFactsAt(call.published.version, {
                              identifier: call.key.identifier,
                              kind: "item",
                              number: call.version,
                              seq: call.change.seq,
                            }),
                            ChangeRevision: call.revisions,
                            DocumentChange: [call.change],
                            DocumentKey: [call.key],
                            VersionListing: [
                              {
                                identifier: call.key.identifier,
                                kind: "item" as const,
                                number: call.version,
                                titleFolded: folded(call.title),
                                titleOrder: titleOrderOf(utf8(call.title)),
                              },
                            ],
                          },
                        },
                        params: { sentKeys: sentKeysAt(call.published, call.version) },
                      })
                    : yield* db.workload.loadWrite.once({
                        facts: {
                          insert: {
                            ...emptyLoad,
                            ChangeRevision: call.revisions,
                            DocumentChange: [call.change],
                            DocumentKey: [call.key],
                          },
                        },
                        params: {},
                      });
                assert.strictEqual(
                  outcome._tag,
                  "accepted",
                  `key ${String(k)}'s call ${String(round)} is accepted`,
                );
              }
            }
          }),
          loader,
          { local: true },
        );

        const closed = keys.filter(({ shape }) => shape.loaded === shape.chain.length);
        yield* Effect.provide(
          Effect.gen(function* close() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            const outcome = yield* db.workload.closeKeysWrite.once({
              facts: {
                insert: {
                  KeyClosed: closed.map(({ identifier }) => ({
                    identifier,
                    kind: "item" as const,
                  })),
                },
              },
              params: {},
            });
            assert.strictEqual(outcome._tag, "accepted", "every key loaded whole closes");
            const again = yield* db.workload.closeKeysWrite.once({
              facts: {
                insert: {
                  KeyClosed: closed.map(({ identifier }) => ({
                    identifier,
                    kind: "item" as const,
                  })),
                },
              },
              params: {},
            });
            assert.strictEqual(again._tag, "unchanged", "a close run again changes nothing");
          }),
          loader,
          { local: true },
        );

        const live = keys.filter(({ shape }) => liveOf(shape)).map(({ identifier }) => identifier);
        const open = keys
          .filter(({ shape }) => shape.loaded < shape.chain.length)
          .map(({ identifier }) => identifier);
        const openLive = keys
          .filter(
            ({ shape }) =>
              shape.loaded < shape.chain.length && shape.chain[shape.loaded - 1] === "version",
          )
          .map(({ identifier }) => identifier);
        const listedExpected = [...live, ...openLive];
        yield* Effect.provide(
          Effect.gen(function* readBack() {
            const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
            const scanDb = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const loaderDb = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});

            type Anchor = Parameters<
              typeof db.workload.listIdentifierAsc.once
            >[0]["window"]["anchor"];
            type Key = Extract<Anchor, { readonly kind: "after" }>["key"];
            type Page = Iterable<{ readonly identifier: string }> & {
              readonly ends:
                | { readonly kind: "empty" }
                | { readonly kind: "rows"; readonly last: { readonly key: Key } };
            };
            const walked = <E, R>(page: (anchor: Anchor) => Effect.Effect<Page, E, R>) =>
              Effect.gen(function* walk() {
                const seen: string[] = [];
                let anchor: Anchor = { kind: "start" };
                for (;;) {
                  const window: Page = yield* page(anchor);
                  const rows = [...window];
                  for (const row of rows) {
                    seen.push(row.identifier);
                  }
                  if (window.ends.kind === "empty" || rows.length < pageSize) {
                    return seen;
                  }
                  anchor = { key: window.ends.last.key, kind: "after" };
                }
              });
            const replied = (identifiers: ReadonlyArray<string>) =>
              Effect.map(
                db.workload.itemRepliesOf.once({
                  facts: {},
                  params: { keys: identifiers.map((identifier) => ({ identifier })) },
                }),
                (rows) =>
                  [...rows].filter((row) => row.reply.length > 0).map((row) => row.identifier),
              );

            const params = { kind: "item" } as const;
            const listed = yield* walked((anchor) =>
              db.workload.listIdentifierAsc.once({
                facts: {},
                params,
                window: { anchor, size: pageSize },
              }),
            );
            const [count] = [...(yield* scanDb.workload.liveCountOf.once({ facts: {}, params }))];
            assertThat(
              listed,
              setOf(listedExpected),
              "the list's pages walk the live keys and the open live entries",
            );
            assertThat(listed, isSortedBy(Order.String), "in identifier order");
            assert.deepStrictEqual(
              yield* replied(listed),
              live,
              "every closed listed key has its reply, and no open one",
            );
            assert.strictEqual(
              count?.live,
              BigInt(listed.length),
              "the count is the rows the pages yield",
            );
            const opened = yield* walked((anchor) =>
              loaderDb.workload.openKeysOf.once({
                facts: {},
                params,
                window: { anchor, size: pageSize },
              }),
            );
            assertThat(opened, setOf(open), "the open keys are exactly the keys cut short");

            const facetParams = { facet: "type", kind: "item", value: itemType } as const;
            const faceted = yield* walked((anchor) =>
              db.workload.facetIdentifierAsc.once({
                facts: {},
                params: facetParams,
                window: { anchor, size: pageSize },
              }),
            );
            const [facetCount] = [
              ...(yield* scanDb.workload.facetCountOf.once({ facts: {}, params: facetParams })),
            ];
            assertThat(
              faceted,
              setOf(listedExpected),
              "the item-type facet's pages walk the live keys and the open live entries",
            );
            assertThat(faceted, isSortedBy(Order.String), "in identifier order");
            assert.strictEqual(
              facetCount?.found,
              BigInt(faceted.length),
              "the facet's count is the rows its pages yield",
            );

            const searchParams = { kind: "item", term: folded(run) } as const;
            const found = yield* walked((anchor) =>
              scanDb.workload.searchIdentifierAsc.once({
                facts: {},
                params: searchParams,
                window: { anchor, size: pageSize },
              }),
            );
            const [searchCount] = [
              ...(yield* scanDb.workload.searchCountOf.once({ facts: {}, params: searchParams })),
            ];
            assertThat(
              found,
              setOf(listedExpected),
              "the search's pages walk the live keys and the open live entries",
            );
            assertThat(found, isSortedBy(Order.String), "in identifier order");
            assert.strictEqual(
              searchCount?.found,
              BigInt(found.length),
              "the search's count is the rows its pages yield",
            );

            const listedSet = new Set(listed);
            const [firstKey, ...restKeys] = keys;
            assert.isDefined(firstKey, "the space holds a key");
            const keyCases = [firstKey, ...restKeys] as const;
            yield* searched(
              ctx,
              exhaust(
                {
                  box: "every loaded history of at most four changes, cut after each of its calls",
                  caseHang: Duration.minutes(1),
                  coverage: requiredInSpace<Situation>(situations),
                  generator: (source) => source.draw(element(keyCases)),
                  literal: ({ shape }) => `${shape.chain.join(",")} loaded ${String(shape.loaded)}`,
                  oracle: {
                    kind: "specification",
                    name: "the stated history: a key is live exactly where its whole chain loaded, its last change TimeBack's current row, and that change is a version",
                  },
                  suite: "timeback/live-count",
                },
                ({ identifier, shape }, c) =>
                  Effect.gen(function* oneKey() {
                    for (const situation of situationsOf(shape)) {
                      c.note(situation);
                    }
                    const read = [
                      ...(yield* db.workload.itemReplyOf.once({
                        facts: {},
                        params: { identifier },
                      })),
                    ];
                    assert.strictEqual(
                      read.length,
                      liveOf(shape) ? 1 : 0,
                      "a read by key serves the key exactly where it is live",
                    );
                    assert.strictEqual(
                      listedSet.has(identifier),
                      liveOf(shape) || openLive.includes(identifier),
                      "the list holds a closed key exactly where its read by key serves it, and an open key exactly where its loaded head is a live version",
                    );
                  }),
              ),
            );
          }),
          Layer.mergeAll(reader, scan, loader),
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
