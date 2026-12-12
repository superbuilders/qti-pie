/**
 * The tests' and stimuli's `query=` over the store (`pattern*` and `patternCountOf` of
 * `listMembers`, `#timeback/logins.ts`): TimeBack's `(lower(title COLLATE "en_US.utf8") ~* q OR
 * lower(identifier COLLATE "en_US.utf8") ~* q)` (beyond-qti-2 `src/db/list-predicates.ts`
 * `regexSearchPredicate`), against that predicate itself: PostgreSQL evaluates it over the rows the
 * test loaded, in the file's own database, so the oracle is upstream's semantics run, never
 * emulated. Under `~*` a pattern's letter matches its lower and upper case alone (`regc_locale.c`
 * `allcases`): σ matches σ and Σ, never ς, so `/γοσ$/` keeps no title ending in `ς`, where
 * Unicode's case folding (ECMAScript's `isu`, by which grizzle read a call's pattern before grizzle
 * ce7cca23) joins all three; grizzle reads `isu` as `~*` since (its `docs/reads-and-writes.md`,
 * "Pattern parameters"). The tests' titles reach what the semantics turn on: case, σ beside ς and
 * Σ, the Kelvin sign, a precomposed `é`, a newline that dot crosses, the pattern grammar's
 * metacharacters as literal text, and an identifier the title does not hold; items whose titles
 * the patterns also match, and a withdrawn test, which no search lists.
 *
 * Each listing is held to its order in every sort, the count to the listing, a source grizzle's
 * grammar refuses to the call's `input` error, its reason the pattern's naming `q` (grizzle's
 * `PatternRefused`, before any SQL), and a call's cost
 * to its bound: one read of the kind's range of `LiveEntry`, no other relation, no row of another
 * kind.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections, migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { sessionErrorsTaken } from "@qti-pie/pantry/test/run-database.ts";
import { Duration, Effect, Formatter } from "effect";
import type { Client } from "pg";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import scanLogin from "#migrations/qti/served/timeback_scan_app.ts";
import { folded, titleOrderOf } from "#timeback/fold.ts";
import { documentTimeKey } from "#timeback/schema.ts";
import type { Published } from "#timeback/sla/documents.ts";
import {
  loadedChangeOf,
  loadInputOf,
  publishedOf,
  rekeyed,
  sentKeysOf,
  structureFactsOf,
  testQtiOf,
  timebackFactsOf,
} from "#timeback/sla/documents.ts";

/**
 * The first microsecond of the loaded times.
 */
const epoch = 1_700_000_000_000_000n;

/**
 * A page's size, for the budget's window.
 */
const pageSize = 4;

/**
 * A loaded change's time, as the store's domain holds it.
 */
const documentTime = g.mintOf(documentTimeKey);

/**
 * One loaded test's listing facts, the oracle's row.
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
 * The tests' titles, each in NFC (a stored fold is; a title in no NFC is matched in NFC, a
 * documented difference), the last a withdrawn test's.
 */
const testTitles = [
  "Algebra I — Unit 3 Quiz",
  "ALGEBRA II Final",
  "Geometry: Proofs and Theorems",
  "Straße der Zahlen",
  "Σίγμα λόγος",
  "Café Fractions",
  "x.y+z (operators)",
  "Two\nLines",
  "Kelvin 300K",
  "fraction_1",
  "Reading Comprehension 7",
  "Algebra withdrawn",
] as const;

/**
 * The items' titles: matched by the same patterns, so a read of the other kind's rows would show.
 */
const itemTitles = ["Algebra item", "Geometry item", "Café Fractions item", "Unit 9 item"] as const;

/**
 * A list's sort field and direction, and every sort the pattern search is read in.
 */
type ListSort = "createdAt" | "identifier" | "title" | "updatedAt";
type ListOrder = "asc" | "desc";
type SortNote = `${ListSort} ${ListOrder}`;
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
 * The order of two texts in UTF-8 bytes, TimeBack's `COLLATE "C"`.
 *
 * @param a - A text.
 * @param b - Another.
 * @returns Their comparison.
 */
const byBytes = (a: string, b: string) => Buffer.compare(Buffer.from(a), Buffer.from(b));

/**
 * Rows in a sort, as TimeBack ordered a list (`column ASC, id DESC`, or its reverse).
 *
 * @param rows - The rows.
 * @param sort - The field.
 * @param order - The direction.
 * @returns Their identifiers in that order.
 */
const orderedOf = (rows: readonly Listed[], sort: ListSort, order: ListOrder) => {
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
  const ascending = rows.toSorted(
    (a, b) =>
      primary(a, b) ||
      (a.ordinal > b.ordinal ? -1 : a.ordinal < b.ordinal ? 1 : 0) ||
      byBytes(b.identifier, a.identifier),
  );

  return (order === "asc" ? ascending : ascending.toReversed()).map((row) => row.identifier);
};

/**
 * Upstream's `query=` over rows, as PostgreSQL evaluates it: of each row, in order, whether
 * `lower(title COLLATE "en_US.utf8") ~* q` holds, whether the identifier's does, and whether either
 * lowered text holds a match under `~`, with case read as written.
 */
const upstreamQuery = `SELECT lower(t.title COLLATE "en_US.utf8") ~* $3 AS title, lower(t.identifier COLLATE "en_US.utf8") ~* $3 AS identifier, (lower(t.title COLLATE "en_US.utf8") ~ $3 OR lower(t.identifier COLLATE "en_US.utf8") ~ $3) AS sensitive FROM unnest($1::text[], $2::text[]) WITH ORDINALITY AS t(title, identifier, at) ORDER BY t.at`;

/**
 * One row's verdict under upstream's `query=`.
 */
interface Verdict {
  /**
   * Whether upstream lists it: its title or its identifier matches.
   */
  readonly kept: boolean;
  /**
   * Whether either lowered text matches with case read as written.
   */
  readonly sensitive: boolean;
  /**
   * Whether its lowered title matches.
   */
  readonly title: boolean;
}

/**
 * Each row's verdict for a pattern, by PostgreSQL's own `~*` on the file's database.
 *
 * @param client - A connected client of the file's database.
 * @param pattern - The call's source.
 * @param rows - The rows.
 * @returns Each row's verdict, in order.
 */
const upstreamOf = (client: Client, pattern: string, rows: readonly Listed[]) =>
  Effect.map(
    Effect.promise(() =>
      client.query<{ identifier: boolean; sensitive: boolean; title: boolean }>(upstreamQuery, [
        rows.map((row) => row.title),
        rows.map((row) => row.identifier),
        pattern,
      ]),
    ),
    (result): readonly Verdict[] =>
      result.rows.map((row) => ({
        kept: row.title || row.identifier,
        sensitive: row.sensitive,
        title: row.title,
      })),
  );

/**
 * The rows upstream's `query=` lists for a pattern.
 *
 * @param client - A connected client of the file's database.
 * @param pattern - The call's source.
 * @param rows - The rows.
 * @returns The rows it keeps, in order.
 */
const upstreamKept = (client: Client, pattern: string, rows: readonly Listed[]) =>
  Effect.map(upstreamOf(client, pattern, rows), (verdicts) =>
    rows.filter((_, at) => verdicts[at]?.kept === true),
  );

/**
 * What a case of the search reaches.
 */
type Situation =
  | "a pattern no live test matches"
  | "a pattern some live tests match"
  | "a match by identifier alone"
  | "a match only case folding finds"
  | "a final ς that σ does not match"
  | "a Σ that σ matches";

describe("a pattern search of live tests", () => {
  it.live(
    "lists, orders and counts the live tests upstream's ~* keeps, refuses what grizzle's grammar refuses, and reads only the kind's live keys",
    (ctx) =>
      Effect.gen(function* patternSearch() {
        const { connection, database } = yield* fileConnections("pattern_search");
        const client = yield* Effect.acquireRelease(
          Effect.flatMap(migrationClientOf(database), (opened) =>
            Effect.as(
              Effect.promise(() => sessionErrorsTaken(opened).connect()),
              opened,
            ),
          ),
          (opened) => Effect.promise(() => opened.end()),
        );
        const run = `p${randomBytes(4).toString("hex")}`;
        const loader = gRuntime.DbLayer.make({
          ...connection,
          login: loaderLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const scan = gRuntime.DbLayer.make({
          ...connection,
          login: scanLogin,
          pool: { instances: 1, kind: "kept" },
        });
        const tests: readonly Listed[] = testTitles.map((title, k) => ({
          createdAt: epoch + BigInt(((k * 5) % testTitles.length) >> 1) * 1_000_000n,
          identifier: `${run}-t-${String(k).padStart(2, "0")}`,
          live: k !== testTitles.length - 1,
          ordinal: 1000n + BigInt((k * 7) % testTitles.length),
          title,
          updatedAt:
            epoch +
            BigInt((((k * 5) % testTitles.length) >> 1) + (((k * 3) % testTitles.length) >> 1)) *
              1_000_000n +
            500_000n,
        }));
        const live = tests.filter((row) => row.live);

        yield* Effect.provide(
          Effect.gen(function* fill() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            const template = yield* publishedOf(`${run}-template`, {
              bytes: 0,
              kind: "item",
              media: 0,
              stimulusRefs: 0,
            });
            const items: readonly Published[] = itemTitles.map((title, k) => {
              const item = rekeyed(template, `${run}-i-${String(k)}`);

              return {
                ...item,
                timeback: {
                  ...item.timeback,
                  VersionListing: item.timeback.VersionListing.map((listing) => ({
                    ...listing,
                    titleFolded: folded(title),
                    titleOrder: titleOrderOf(new TextEncoder().encode(title)),
                  })),
                },
              };
            });
            const loadedItems = yield* db.workload.loadItemPublished.once(loadInputOf(items));
            assert.strictEqual(loadedItems._tag, "accepted", "the items are loaded");
            yield* Effect.forEach(tests, (row) =>
              Effect.gen(function* loadTest() {
                const doc = yield* publishedOf(row.identifier, {
                  itemRefs: [],
                  kind: "test",
                  refNames: [],
                });
                const { change, key, revision } = loadedChangeOf(doc, row.createdAt, row.ordinal);
                const timeback = timebackFactsOf([doc]);
                const outcome = yield* db.workload.loadTestPublished.once({
                  facts: {
                    insert: {
                      ...testQtiOf(doc),
                      ...timeback,
                      ...structureFactsOf(doc),
                      ChangeRevision: [revision],
                      DocumentChange: [
                        {
                          ...change,
                          updatedAt: documentTime(row.live ? row.updatedAt : row.createdAt),
                        },
                      ],
                      DocumentKey: [key],
                      RepairedRevision: [],
                      VersionListing: timeback.VersionListing.map((listing) => ({
                        ...listing,
                        titleFolded: folded(row.title),
                        titleOrder: titleOrderOf(new TextEncoder().encode(row.title)),
                      })),
                    },
                  },
                  params: { sentKeys: sentKeysOf([doc]) },
                });
                assert.strictEqual(outcome._tag, "accepted", `${row.identifier}: loaded`);
                if (row.live) {
                  return;
                }
                const withdrawn = yield* db.workload.loadWrite.once({
                  facts: {
                    insert: {
                      BodyContent: [],
                      BodySlot: [],
                      ChangeRevision: [{ ...revision, revision: 2n, seq: 1n }],
                      ChoiceRename: [],
                      ContentJson: [],
                      ContentRawXml: [],
                      DocumentChange: [
                        {
                          ...change,
                          seq: 1n,
                          standing: "withdrawn" as const,
                          updatedAt: documentTime(row.updatedAt),
                        },
                      ],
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
                assert.strictEqual(withdrawn._tag, "accepted", `${row.identifier}: withdrawn`);
              }),
            );
          }),
          loader,
          { local: true },
        );

        yield* Effect.provide(
          Effect.gen(function* read() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const members = {
              createdAt: {
                asc: db.workload.patternCreatedAtAsc,
                desc: db.workload.patternCreatedAtDesc,
              },
              identifier: {
                asc: db.workload.patternIdentifierAsc,
                desc: db.workload.patternIdentifierDesc,
              },
              title: { asc: db.workload.patternTitleAsc, desc: db.workload.patternTitleDesc },
              updatedAt: {
                asc: db.workload.patternUpdatedAtAsc,
                desc: db.workload.patternUpdatedAtDesc,
              },
            } as const;
            const patterns = [
              "",
              "algebra",
              "^algebra i",
              "unit [0-9]+",
              "\\d",
              "geo.*theorem",
              "STRASSE",
              "straße",
              "σίγμα",
              "γοσ$",
              "CAFÉ",
              "cafe",
              "x\\.y\\+z",
              "\\(operators\\)$",
              "two.lines",
              "two\\s+lines",
              "alg(?=ebra)",
              "[[:digit:]]$",
              "^lines",
              "300K",
              "fraction",
              `-t-0[1-3]$`,
              `${run.toUpperCase()}-T-1`,
              "zzz",
            ] as const;

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "each pattern of a pool over the tests' titles and identifiers, in identifier order, and its count",
                  caseHang: Duration.minutes(1),
                  coverage: requiredInSpace<Situation>([
                    "a pattern no live test matches",
                    "a pattern some live tests match",
                    "a match by identifier alone",
                    "a match only case folding finds",
                    "a final ς that σ does not match",
                    "a Σ that σ matches",
                  ]),
                  generator: (source) => source.draw(element(patterns)),
                  literal: Formatter.format,
                  oracle: {
                    kind: "second-implementation",
                    name: 'PostgreSQL\'s own lower(title COLLATE "en_US.utf8") ~* q OR lower(identifier COLLATE "en_US.utf8") ~* q over the live tests, upstream\'s query= (beyond-qti-2 list-predicates.ts regexSearchPredicate)',
                  },
                  suite: "timeback/pattern-search/patterns",
                },
                (pattern, c) =>
                  Effect.gen(function* onePattern() {
                    const verdicts = yield* upstreamOf(client, pattern, live);
                    const kept = live.filter((_, at) => verdicts[at]?.kept === true);
                    c.note(
                      kept.length === 0
                        ? "a pattern no live test matches"
                        : "a pattern some live tests match",
                    );
                    if (verdicts.some((verdict) => verdict.kept && !verdict.title)) {
                      c.note("a match by identifier alone");
                    }
                    if (verdicts.some((verdict) => verdict.kept && !verdict.sensitive)) {
                      c.note("a match only case folding finds");
                    }
                    if (
                      pattern.includes("σ") &&
                      live.some((row, at) => row.title.includes("ς") && verdicts[at]?.kept !== true)
                    ) {
                      c.note("a final ς that σ does not match");
                    }
                    if (
                      pattern.includes("σ") &&
                      live.some((row, at) => row.title.includes("Σ") && verdicts[at]?.kept === true)
                    ) {
                      c.note("a Σ that σ matches");
                    }
                    const params = { kind: "test", q: pattern } as const;
                    const listed = [
                      ...(yield* db.workload.patternIdentifierAsc.once({
                        facts: {},
                        params,
                        window: { anchor: { kind: "start" }, size: tests.length + 1 },
                      })),
                    ].map((row) => row.identifier);
                    assert.deepStrictEqual(
                      listed,
                      orderedOf(kept, "identifier", "asc"),
                      `/${pattern}/isu: the live tests listed`,
                    );
                    const [counted] = [
                      ...(yield* db.workload.patternCountOf.once({ facts: {}, params })),
                    ];
                    assert.strictEqual(
                      counted?.found ?? 0n,
                      BigInt(kept.length),
                      `/${pattern}/isu: the count`,
                    );
                  }),
              ),
            );

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "every sort of the pattern search, each field in each direction, paged",
                  caseHang: Duration.minutes(1),
                  coverage: requiredInSpace<SortNote>(sortNotes),
                  generator: (source) => source.draw(element(sorts)),
                  literal: Formatter.format,
                  oracle: {
                    kind: "second-implementation",
                    name: "the matched live rows sorted in JavaScript as TimeBack's lists sorted them",
                  },
                  suite: "timeback/pattern-search/sorts",
                },
                ({ order, sort }, c) =>
                  Effect.gen(function* oneSort() {
                    c.note(`${sort} ${order}`);
                    const pattern = "a";
                    const expected = orderedOf(
                      yield* upstreamKept(client, pattern, live),
                      sort,
                      order,
                    );
                    const member = members[sort][order];
                    const params = { kind: "test", q: pattern } as const;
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
                    const second = [
                      ...(yield* member.once({
                        facts: {},
                        params,
                        window: { anchor: { kind: "at", position: pageSize }, size: pageSize },
                      })),
                    ];
                    assert.deepStrictEqual(
                      second.map((row) => row.identifier),
                      expected.slice(pageSize, 2 * pageSize),
                      `${sort} ${order}: the second page by number`,
                    );
                  }),
              ),
            );

            const refused = ["(", "(a)\\1", "a*+", "\\y"] as const;
            yield* searched(
              ctx,
              exhaust(
                {
                  box: "sources grizzle's grammar refuses: an unbalanced group, a backreference, a possessive quantifier, a constraint escape",
                  caseHang: Duration.minutes(1),
                  coverage: requiredInSpace<"refused">(["refused"]),
                  generator: (source) => source.draw(element(refused)),
                  literal: Formatter.format,
                  oracle: {
                    kind: "specification",
                    name: "grizzle's pattern grammar (docs/reads-and-writes.md, Pattern parameters): refused before any SQL as PatternRefused at stage input",
                  },
                  suite: "timeback/pattern-search/refused",
                },
                (source, c) =>
                  Effect.gen(function* oneRefusal() {
                    c.note("refused");
                    const params = { kind: "test", q: source } as const;
                    const failures = [
                      yield* Effect.flip(db.workload.patternCountOf.once({ facts: {}, params })),
                      yield* Effect.flip(
                        db.workload.patternIdentifierAsc.once({
                          facts: {},
                          params,
                          window: { anchor: { kind: "start" }, size: pageSize },
                        }),
                      ),
                    ];
                    assert.deepStrictEqual(
                      failures.map((failure) =>
                        failure._tag === "input" && failure.reason._tag === "pattern"
                          ? {
                              param: failure.reason.param,
                              refusal: failure.reason.refusal.kind,
                              tag: failure._tag,
                            }
                          : { tag: failure._tag },
                      ),
                      [
                        { param: "q", refusal: "construct", tag: "input" },
                        { param: "q", refusal: "construct", tag: "input" },
                      ],
                      `/${source}/: refused as the call's input, naming q, by the count and the listing`,
                    );
                  }),
              ),
            );

            const params = { kind: "test", q: "a" } as const;
            const measured = [
              {
                measure: yield* db.workload.patternIdentifierAsc.measure({
                  facts: {},
                  params,
                  window: { anchor: { kind: "start" }, size: pageSize },
                }),
                member: "patternIdentifierAsc",
              },
              {
                measure: yield* db.workload.patternCountOf.measure({ facts: {}, params }),
                member: "patternCountOf",
              },
            ];
            const reads = measured.flatMap(({ measure, member }) =>
              measure.tables.map((table) => ({
                entries: table.indexes.reduce((sum, index) => sum + index.entries, 0),
                fetched:
                  table.fetched + table.indexes.reduce((sum, index) => sum + index.fetched, 0),
                member,
                scanned: table.scanned,
                scans: table.scans,
                searches: table.indexes.reduce((sum, index) => sum + index.searches, 0),
                table: table.table,
              })),
            );
            assert.deepStrictEqual(
              reads.map((one) => ({
                fetchedWithin: one.fetched <= live.length,
                member: one.member,
                readWithin: one.entries <= tests.length,
                scans: one.scans,
                searches: one.searches,
              })),
              measured.map(({ member }) => ({
                fetchedWithin: true,
                member,
                readWithin: true,
                scans: 0,
                searches: 1,
              })),
              `each call reads one relation, LiveEntry, by one descent of its kind's range: no scan, no other relation, at most the kind's live rows fetched (${String(live.length)}), at most its index entries read (${String(tests.length)}, the withdrawn key's dead entry among them), so no row of the other kind: ${Formatter.format(reads)}`,
            );
          }),
          scan,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
