/**
 * The lists of TimeBack's `/api/assessment-items`, `/assessment-tests` and `/stimuli` over the
 * store's live listings (`listMembers` of `#timeback/logins.ts`, lane TIMEBACK-PERF): every sort,
 * its keyed windows and its numbered pages, the count of live keys, the items' search, and a page's
 * replies, against an oracle the test computes from the facts it loaded. Items are loaded with
 * titles, creation and update times in three orders unlike their identifiers' and with ties, which
 * the keys' ordinals break as TimeBack's row identities did, some titles in no
 * NFC (a decomposed `é`, as 236 of TimeBack's item titles are), and some keys are withdrawn, which
 * no list holds.
 *
 * Each keyed window's cost is held to its size: a window of the live listing reads `LiveEntry` by
 * one descent of the index its sort is read by, then one probe of its key a row (grizzle's window
 * reads the narrow index of its order and fetches the rows it keeps), at most its size and one
 * descents, at the start and deep in the list alike, no scan and no other relation.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { searched } from "@bjornpagen/testing/vitest";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Array as Arr, Duration, Effect, Formatter, Layer } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import scanLogin from "#migrations/qti/served/timeback_scan_app.ts";
import { folded, titleOrderOf } from "#timeback/fold.ts";
import { documentTimeKey, listOrderMaxBytes } from "#timeback/schema.ts";
import { identifierBytes } from "@qti-pie/pantry/qti/limits.ts";
import type { Published } from "#timeback/sla/documents.ts";
import { loadInputOf, publishedOf, rekeyed } from "#timeback/sla/documents.ts";

/**
 * The items the store holds, and how many of them are withdrawn.
 */
const itemCount = 40;
const withdrawnCount = 6;

/**
 * A page's size.
 */
const pageSize = 7;

/**
 * The first microsecond of the loaded times.
 */
const epoch = 1_700_000_000_000_000n;

/**
 * One loaded item's listing facts, the oracle's row.
 */
interface Listed {
  readonly createdAt: bigint;
  readonly identifier: string;
  readonly live: boolean;
  readonly ordinal: bigint;
  readonly title: string;
  readonly updatedAt: bigint;
}

/**
 * A title whose order key has `ListOrderKey`'s most bytes and no compression shortens: random
 * printable ASCII below `~`, each its own byte of the key, so the widest list index row, that key
 * beside the widest identifier a key's name allows, is written as it is.
 *
 * @returns The title.
 */
const widestTitle = () =>
  Array.from(randomBytes(listOrderMaxBytes), (byte) =>
    String.fromCharCode(0x20 + (byte % 0x5e)),
  ).join("");

/**
 * A loaded change's time, as the store's domain holds it.
 */
const documentTime = g.mintOf(documentTimeKey);

/**
 * A list's sort field and direction.
 */
type ListSort = "createdAt" | "identifier" | "title" | "updatedAt";
type ListOrder = "asc" | "desc";

/**
 * Every sort a list is read in: each field in each direction.
 */
const sorts = [
  { order: "asc", sort: "createdAt" },
  { order: "desc", sort: "createdAt" },
  { order: "asc", sort: "identifier" },
  { order: "desc", sort: "identifier" },
  { order: "asc", sort: "title" },
  { order: "desc", sort: "title" },
  { order: "asc", sort: "updatedAt" },
  { order: "desc", sort: "updatedAt" },
] as const satisfies readonly { readonly order: ListOrder; readonly sort: ListSort }[];

/**
 * A sort's note: its field and direction.
 */
type SortNote = `${ListSort} ${ListOrder}`;

/**
 * The sorts' notes, every one a case must reach.
 */
const sortNotes = [
  "createdAt asc",
  "createdAt desc",
  "identifier asc",
  "identifier desc",
  "title asc",
  "title desc",
  "updatedAt asc",
  "updatedAt desc",
] as const satisfies readonly SortNote[];

/**
 * The order of two texts in UTF-8 bytes, the order TimeBack's `COLLATE "C"` columns sort by.
 *
 * @param a - A text.
 * @param b - Another.
 * @returns Their comparison.
 */
const byBytes = (a: string, b: string) => Buffer.compare(Buffer.from(a), Buffer.from(b));

/**
 * The live listing in a sort, as TimeBack ordered it (`column ASC, id DESC`, or its reverse):
 * titles by their raw UTF-8 bytes (`COLLATE "C"`), ties by the key's ordinal against the sort, then
 * by identifier.
 *
 * @param rows - The loaded listings.
 * @param sort - The field.
 * @param order - The direction.
 * @returns The live rows' identifiers in that order.
 */
const orderedOf = (rows: readonly Listed[], sort: ListSort, order: ListOrder) => {
  const live = rows.filter((row) => row.live);
  const primary = (a: Listed, b: Listed) => {
    switch (sort) {
      case "createdAt":
        return a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : 0;
      case "updatedAt":
        return a.updatedAt < b.updatedAt ? -1 : a.updatedAt > b.updatedAt ? 1 : 0;
      case "title":
        return byBytes(a.title, b.title);
      case "identifier":
        return byBytes(a.identifier, b.identifier);
    }
  };
  const ascending = live.toSorted(
    (a, b) =>
      primary(a, b) ||
      (a.ordinal > b.ordinal ? -1 : a.ordinal < b.ordinal ? 1 : 0) ||
      byBytes(b.identifier, a.identifier),
  );

  return (order === "asc" ? ascending : ascending.toReversed()).map((row) => row.identifier);
};

describe("a list of live items", () => {
  it.live("pages every sort by key and by number, counts and searches its live keys", (ctx) =>
    Effect.gen(function* lists() {
      const { connection } = yield* fileConnections("lists");
      const run = `l${randomBytes(4).toString("hex")}`;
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
      const template = yield* publishedOf(`${run}-template`, {
        bytes: 0,
        kind: "item",
        media: 0,
        stimulusRefs: 0,
      });
      const widest = randomBytes(identifierBytes)
        .toString("hex")
        .slice(0, identifierBytes - run.length - 3);
      const listed: Listed[] = Array.from({ length: itemCount }, (_, k): Listed => ({
        createdAt: epoch + BigInt((((k * 17) % itemCount) >> 1) * 1000) * 1000n,
        identifier: `${run}-i-${String(k).padStart(2, "0")}`,
        live: k % 7 !== 3 || k >= withdrawnCount * 7,
        ordinal: 1000n + BigInt((k * 13) % itemCount),
        title: `Title ${String(((k * 23) % itemCount) >> 2).padStart(2, "0")} ${k % 3 === 0 ? "Fraction" : "Number"}${k % 5 === 1 ? " Cafe\u0301" : ""}${k % 4 === 0 ? ` ${run}` : ""}`,
        updatedAt: epoch + BigInt((((k * 29) % itemCount) >> 1) * 1000) * 1000n + 500_000n,
      })).concat({
        createdAt: epoch + 1_000_000_000_000n,
        identifier: `${run}-w-${widest}`,
        live: true,
        ordinal: 5000n,
        title: widestTitle(),
        updatedAt: epoch + 1_000_000_500_000n,
      });
      const items: readonly Published[] = listed.map((row) => {
        const item = rekeyed(template, row.identifier);

        return {
          ...item,
          timeback: {
            ...item.timeback,
            VersionListing: item.timeback.VersionListing.map((listing) => ({
              ...listing,
              titleFolded: folded(row.title),
              titleOrder: titleOrderOf(new TextEncoder().encode(row.title)),
            })),
          },
        };
      });
      const input = loadInputOf(items);
      const loaded = {
        ...input,
        facts: {
          insert: {
            ...input.facts.insert,
            DocumentKey: input.facts.insert.DocumentKey.map((key, k) => ({
              ...key,
              ordinal: listed[k]?.ordinal ?? 0n,
            })),
          },
        },
      };
      const changes = loaded.facts.insert.DocumentChange.flatMap((change, k) => {
        const row = listed[k];
        if (row === undefined) {
          return [];
        }
        const first = {
          ...change,
          createdAt: documentTime(row.createdAt),
          updatedAt: documentTime(row.live ? row.updatedAt : row.createdAt),
        };

        return [first];
      });
      const withdrawals = changes.flatMap((change, k) => {
        const row = listed[k];

        return row === undefined || row.live
          ? []
          : [
              {
                ...change,
                seq: 1n,
                standing: "withdrawn" as const,
                updatedAt: documentTime(row.updatedAt),
              },
            ];
      });

      yield* Effect.provide(
        Effect.gen(function* fill() {
          const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
          const outcome = yield* db.workload.loadItemPublished.once({
            ...loaded,
            facts: { insert: { ...loaded.facts.insert, DocumentChange: changes } },
          });
          assert.strictEqual(outcome._tag, "accepted", "the items are loaded");
          const withdrawn = yield* db.workload.loadWrite.once({
            facts: {
              insert: {
                BodyContent: [],
                BodySlot: [],
                ChangeRevision: withdrawals.map((change) => ({
                  floor: 0n,
                  identifier: change.identifier,
                  kind: change.kind,
                  revision: 2n,
                  seq: change.seq,
                  source: "timeback" as const,
                })),
                ChoiceRename: [],
                ContentJson: [],
                ContentRawXml: [],
                DocumentChange: withdrawals,
                DocumentKey: [],
                DocumentMetadata: [],
                DocumentOwner: [],
                DocumentVersion: [],
                GapRename: [],
                JsonSlot: [],
                JsonSlotMedia: [],
                MediaFile: [],
                MetadataFacet: [],
                MetadataString: [],
                RawXmlBytes: [],
                RepairedRevision: [],
                ResponseRename: [],
                ResponseShape: [],
                ResponseValueShift: [],
                SourceBytes: [],
                SourceSlot: [],
                TestTool: [],
                TestTools: [],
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
              },
            },
            params: {},
          });
          assert.strictEqual(withdrawn._tag, "accepted", "some keys are withdrawn");
        }),
        loader,
        { local: true },
      );

      yield* Effect.provide(
        Effect.gen(function* read() {
          const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
          const scanDb = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
          const params = { kind: "item" } as const;
          const members = {
            createdAt: { asc: db.workload.listCreatedAtAsc, desc: db.workload.listCreatedAtDesc },
            identifier: {
              asc: db.workload.listIdentifierAsc,
              desc: db.workload.listIdentifierDesc,
            },
            title: { asc: db.workload.listTitleAsc, desc: db.workload.listTitleDesc },
            updatedAt: { asc: db.workload.listUpdatedAtAsc, desc: db.workload.listUpdatedAtDesc },
          } as const;

          yield* searched(
            ctx,
            exhaust(
              {
                box: "every list sort, each field in each direction, over one loaded store",
                caseHang: Duration.minutes(1),
                coverage: requiredInSpace<SortNote>(sortNotes),
                generator: (source) => source.draw(element(sorts)),
                literal: Formatter.format,
                oracle: {
                  kind: "second-implementation",
                  name: "the loaded live rows sorted in JavaScript as TimeBack's lists sorted them: texts by their UTF-8 bytes, ties by ordinal against the sort, then identifier",
                },
                suite: "timeback/lists",
              },
              ({ order, sort }, c) =>
                Effect.gen(function* oneSort() {
                  c.note(`${sort} ${order}`);
                  const expected = orderedOf(listed, sort, order);
                  const member = members[sort][order];
                  const first = [
                    ...(yield* member.once({
                      facts: {},
                      params,
                      window: { anchor: { kind: "start" }, size: pageSize },
                    })),
                  ];
                  assert.deepStrictEqual(
                    first.map((row) => row.identifier),
                    expected.slice(0, pageSize),
                    `${sort} ${order}: the first page`,
                  );
                  const third = [
                    ...(yield* member.once({
                      facts: {},
                      params,
                      window: { anchor: { kind: "at", position: 2 * pageSize }, size: pageSize },
                    })),
                  ];
                  assert.deepStrictEqual(
                    third.map((row) => row.identifier),
                    expected.slice(2 * pageSize, 3 * pageSize),
                    `${sort} ${order}: the third page by number`,
                  );
                }),
            ),
          );

          let everyKey: readonly string[] = [];
          let window = yield* db.workload.listIdentifierAsc.once({
            facts: {},
            params,
            window: { anchor: { kind: "start" }, size: pageSize },
          });
          for (;;) {
            const rows = [...window];
            everyKey = Arr.appendAll(
              everyKey,
              rows.map((row) => row.identifier),
            );
            const ends = window.ends;
            if (ends.kind === "empty" || rows.length < pageSize) {
              break;
            }
            window = yield* db.workload.listIdentifierAsc.once({
              facts: {},
              params,
              window: { anchor: { key: ends.last.key, kind: "after" }, size: pageSize },
            });
          }
          assert.deepStrictEqual(
            everyKey,
            orderedOf(listed, "identifier", "asc"),
            "after= reads every live key once, in identifier byte order",
          );

          const [count] = [...(yield* scanDb.workload.liveCountOf.once({ facts: {}, params }))];
          assert.strictEqual(
            count?.live,
            BigInt(listed.filter((row) => row.live).length),
            "the count of live keys",
          );

          const term = "FRACTION";
          const found = [
            ...(yield* scanDb.workload.searchIdentifierAsc.once({
              facts: {},
              params: { ...params, term: folded(term) },
              window: { anchor: { kind: "start" }, size: itemCount },
            })),
          ];
          assert.deepStrictEqual(
            found.map((row) => row.identifier),
            orderedOf(
              listed.filter((row) => folded(row.title).includes(folded(term))),
              "identifier",
              "asc",
            ),
            "the items' search finds the live keys whose title holds the term, any case",
          );
          const [searchCount] = [
            ...(yield* scanDb.workload.searchCountOf.once({
              facts: {},
              params: { ...params, term: folded(term) },
            })),
          ];
          assert.strictEqual(searchCount?.found, BigInt(found.length), "the search's count");
          const both = { ...params, term: folded(run.toUpperCase()) };
          const everyMatch = [
            ...(yield* scanDb.workload.searchIdentifierAsc.once({
              facts: {},
              params: both,
              window: { anchor: { kind: "start" }, size: itemCount + 1 },
            })),
          ];
          const [bothCount] = [
            ...(yield* scanDb.workload.searchCountOf.once({ facts: {}, params: both })),
          ];
          assert.deepStrictEqual(
            everyMatch.map((row) => row.identifier),
            orderedOf(listed, "identifier", "asc"),
            "a term every identifier and some titles hold finds each live key once",
          );
          assert.strictEqual(
            bothCount?.found,
            BigInt(listed.filter((row) => row.live).length),
            "its count counts each live key once",
          );

          const page = orderedOf(listed, "title", "asc").slice(0, pageSize);
          const replies = [
            ...(yield* db.workload.itemRepliesOf.once({
              facts: {},
              params: { keys: page.map((identifier) => ({ identifier })) },
            })),
          ];
          assert.strictEqual(replies.length, pageSize, "a reply a listed key");
          assertThat(
            replies.map((reply) => ({ identifier: reply.identifier, replies: reply.reply.length })),
            setOf(page.map((identifier) => ({ identifier, replies: 1 }))),
            "each listed key's one reply",
          );

          const live = orderedOf(listed, "identifier", "asc").length;
          const near = yield* db.workload.listIdentifierAsc.once({
            facts: {},
            params,
            window: { anchor: { kind: "at", position: live - pageSize - 1 }, size: 1 },
          });
          const nearEnds = near.ends;
          assert.strictEqual(nearEnds.kind, "rows", "a key deep in the list");
          const anchors = [
            { kind: "start" } as const,
            ...(nearEnds.kind === "rows"
              ? [{ key: nearEnds.last.key, kind: "after" } as const]
              : []),
          ];
          const measured = yield* Effect.forEach(anchors, (anchor) =>
            db.workload.listIdentifierAsc.measure({
              facts: {},
              params,
              window: { anchor, size: pageSize },
            }),
          );
          const descents = measured.flatMap((measure, k) =>
            measure.tables.map((table) => ({
              anchor: anchors[k]?.kind,
              scans: table.scans,
              searches: table.indexes.reduce((sum, index) => sum + index.searches, 0),
              table: table.table,
            })),
          );
          assert.isAbove(descents.length, 0, "the windows read a table");
          assert.deepStrictEqual(
            descents.filter((descent) => descent.scans > 0 || descent.searches > pageSize + 1),
            [],
            "a window at the start or after a deep key reads by at most its size and one descents, no scan",
          );
        }),
        Layer.merge(reader, scan),
        { local: true },
      );
    }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
