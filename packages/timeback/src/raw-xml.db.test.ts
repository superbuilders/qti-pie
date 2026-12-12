/**
 * A list filter's `rawXml~` clauses over the store (`rawXmlAll` and `rawXmlAny` of
 * `#timeback/filters.ts`, read by `filter*` and `filterCountOf`), each clause its own pattern.
 *
 * The match is held to upstream's own predicate as its oracle: PostgreSQL itself runs
 * `(text COLLATE "en_US.utf8") ~* p`, beyond-qti-2's `rawXml~`, over each live item's stored
 * source decoded by `TextDecoder` with `fatal: true`, so a pattern matches here exactly where
 * upstream's ARE matched it (a final `ς` no `Σ` matches, `ß` no `SS`), never where another regex
 * engine would. Every pair of
 * patterns is sent, one clause or two, under `AND` and `OR`, alone or beside an identifier range or
 * an identifier `~` clause. The items are QTI 3.0.1 documents admitted by pantry, their bodies text
 * of many scripts: a sharp s, Greek with a final sigma, a precomposed and a decomposed é, the
 * Kelvin sign, Japanese and an emoji past the Basic Multilingual Plane, a dotted capital I, and a
 * newline that dot crosses under `s`. Pantry stores a text in NFC, so the decomposed é and the
 * Kelvin sign are stored composed (é, K), and a pattern that writes them so is matched against
 * the composed text.
 *
 * Its budget, from first principles: a `rawXml~` clause is a check at each key a page walks or a
 * count reads, a probe of the key's version, of whether it holds its sent bytes (`VersionRawXml`),
 * of its sent bytes (`RawXmlBytes`) and of its source (`SourceBytes`), at most one each, and k
 * pattern tests over its one text, never a set of texts derived whole. So a page walks the kind's
 * keys in its order and stops at its window, probing each text relation at most once a key walked,
 * O(offset + size / s) keys, s the share the pattern keeps; and a count beside an identifier range
 * reads the texts of the range's keys alone, the range's clause failing every other key before its
 * text is read. Each is held on
 * an analysed store of {@link budgetItems} items, every {@link matchEvery}th one holding the
 * pattern and every other one a media slot whose sent bytes it holds, as after the raw pass, by the
 * rows and descents grizzle's measure reports a table, and no sequential scan.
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
import { fileConnections, migrationClientOf } from "@qti-pie/pantry/test/file-database.ts";
import { regex } from "arkregex";
import { Console, Duration, Effect, Formatter } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import scanLogin from "#migrations/qti/served/timeback_scan_app.ts";
import { loadInputOf, publishedOf } from "#timeback/sla/documents.ts";

/**
 * A media slot's placeholder in a stored source (`sourcePlaceholderOf` of `#timeback/splice.ts`).
 */
const PLACEHOLDER = regex("urn:timeback:media:[0-9a-f]{64}");

/**
 * The items' body texts, one an item, every one but the last beyond ASCII.
 */
const proses = [
  "Straße der Zahlen\nZeile zwei",
  "Σίγμα λόγος ς",
  "Café au lait",
  "Cafe\u0301 décomposé",
  "Kelvin 300\u212A",
  "数学の問題 🧮 abacus",
  "İstanbul",
  "plain ascii line",
] as const;

/**
 * The patterns a clause carries: each script's text in either case, a fold wider than a letter's
 * two cases, a decomposed letter, an astral character, a dot across a newline, the document's
 * markup, and a pattern no source holds.
 */
const patterns = [
  "straße",
  "STRASSE",
  "zahlen.zeile",
  "σίγμα",
  "ΛΌΓΟΣ Σ",
  "café",
  "cafe\u0301",
  "e\u0301 d",
  "300k",
  "数学",
  "🧮 ABACUS",
  "^.*İstanbul",
  "istanbul",
  "<p>plain",
  "qti-choice-interaction",
  "zzz",
] as const;

/**
 * Every pattern alone and every unordered pair of two of them: a junction reads its clauses as a
 * set, so a pair's order states nothing a case would not.
 */
const patternSets = [
  [patterns[0]],
  ...patterns.flatMap((first, k) => [
    ...(k === 0 ? [] : [[first]]),
    ...patterns.slice(k + 1).map((second) => [first, second]),
  ]),
] as const;

/**
 * The identifier pattern of the `~` clause a case sends beside its `rawXml~` clauses.
 */
const identifierPattern = "-[0-3]$";

/**
 * The budget's store: its live items, how often one holds the pattern, a page's size, and the keys
 * an identifier range keeps, the last of the loaded identifiers.
 */
const budgetItems = 1000;
const matchEvery = 10;
const budgetPage = 3;
const rangeKeys = 50;

/**
 * What one measured call read of each table: its sequential scans, the rows they and its index
 * scans returned, and its index descents.
 *
 * @param measure - The call's measure.
 * @returns Each table's reads.
 */
const readsOf = (measure: gRuntime.CallMeasure) =>
  measure.tables.map((table) => ({
    descents: table.indexes.reduce((sum, index) => sum + index.searches, 0),
    rows:
      table.scanned + table.fetched + table.indexes.reduce((sum, index) => sum + index.entries, 0),
    scans: table.scans,
    table: table.table,
  }));

/**
 * What a case notes of itself, each required of the space.
 */
type Situation =
  | "and"
  | "or"
  | "two patterns"
  | "a range beside"
  | "a ~ beside"
  | "none listed"
  | "some listed";

/**
 * The pages' walk bound: the keys a window of {@link budgetPage} rows walks past, every
 * {@link matchEvery}th one holding the pattern, and one more.
 */
const walkBound = (budgetPage + 1) * matchEvery;

/**
 * Holds one measured call to no sequential scan and to at most `bound` descents of each text
 * relation it reads, SourceBytes and RawXmlBytes: one a key it walks, whichever arm the key takes.
 *
 * @param reads - The call's reads, a table each.
 * @param member - The call, as an assertion names it.
 * @param bound - The most descents of each it may make.
 */
const heldTo = (reads: ReturnType<typeof readsOf>, member: string, bound: number) => {
  assert.deepStrictEqual(
    reads.filter((one) => one.scans > 0),
    [],
    `${member}: no sequential scan`,
  );
  for (const table of ["source_bytes", "raw_xml_bytes"] as const) {
    assert.isAtMost(
      reads.find((one) => one.table === table)?.descents ?? 0,
      bound,
      `${member}: reads ${table} at most once a key it walks, at most ${String(bound)}, never the kind's ${String(budgetItems)}`,
    );
  }
};

/**
 * The budget's store, {@link budgetItems} live items analysed, every {@link matchEvery}th holding
 * `zebra`, and what three calls read of it: a first page under rawXmlAll and under rawXmlAny, and a
 * count of rawXmlAll beside an identifier range of the last {@link rangeKeys} keys, with that
 * count's answer.
 */
const budgetMeasured = Effect.gen(function* budgetMeasured() {
  const { connection, database } = yield* fileConnections("raw_xml_budget");
  const run = `b${randomBytes(4).toString("hex")}`;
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
  const identifiers = Array.from(
    { length: budgetItems },
    (_, k) => `${run}-${String(k).padStart(4, "0")}`,
  );
  const items = yield* Effect.forEach(identifiers, (identifier, k) =>
    publishedOf(identifier, {
      bytes: 0,
      kind: "item",
      media: k % 2,
      prose: k % matchEvery === matchEvery - 1 ? `zebra ${String(k)}` : `plain ${String(k)}`,
      stimulusRefs: 0,
    }),
  );
  yield* Effect.provide(
    Effect.gen(function* fill() {
      const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
      const loaded = yield* db.workload.loadItemPublished.once(loadInputOf(items));
      assert.strictEqual(loaded._tag, "accepted", "the items are loaded");
      const sent = items.flatMap((item) =>
        item.timeback.SourceSlot.length === 0
          ? []
          : [
              {
                bytes: new TextEncoder().encode(
                  new TextDecoder("utf-8", { fatal: true })
                    .decode(item.timeback.SourceBytes[0]?.bytes ?? new Uint8Array())
                    .replace(PLACEHOLDER, "https://cdn.example.test/m0.png?v=1&amp;w=2"),
                ),
                item,
              },
            ],
      );
      const raw = yield* db.workload.loadRawXml.once({
        facts: {
          insert: {
            RawXmlBytes: sent.map(({ bytes }) => ({ bytes })),
            VersionRawXml: sent.map(({ bytes, item }) => ({
              identifier: item.identifier,
              kind: "item" as const,
              number: 0n,
              rawXmlDigest: g.Sha256.ofBytes(bytes),
            })),
          },
        },
        params: {},
      });
      assert.strictEqual(raw._tag, "accepted", "every slotted item's sent bytes are stated");
    }),
    loader,
    { local: true },
  );
  yield* Effect.acquireUseRelease(
    migrationClientOf(database).pipe(
      Effect.tap((client) => Effect.promise(() => client.connect())),
    ),
    (client) => Effect.promise(() => client.query("ANALYZE")),
    (client) => Effect.promise(() => client.end()),
  );

  return yield* Effect.provide(
    Effect.gen(function* read() {
      const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
      const zebra = [{ clause: "0", pattern: "zebra" }] as const;
      const window = { anchor: { kind: "start" }, size: budgetPage } as const;
      const ranged = {
        kind: "item",
        rawXmlAll: zebra,
        textAll: [
          { field: "identifier", op: "ge", value: identifiers[budgetItems - rangeKeys] ?? "" },
        ],
      } as const;
      const measured = {
        all: readsOf(
          yield* db.workload.filterIdentifierAsc.measure({
            facts: {},
            params: { kind: "item", rawXmlAll: zebra },
            window,
          }),
        ),
        any: readsOf(
          yield* db.workload.filterIdentifierAsc.measure({
            facts: {},
            params: { kind: "item", rawXmlAny: zebra },
            window,
          }),
        ),
        ranged: readsOf(yield* db.workload.filterCountOf.measure({ facts: {}, params: ranged })),
      };
      yield* Console.log(JSON.stringify({ measured, rangeKeys, walkBound }));
      const [counted] = [...(yield* db.workload.filterCountOf.once({ facts: {}, params: ranged }))];
      return { counted: counted?.found, measured };
    }),
    scan,
    { local: true },
  );
});

describe("a list filter's rawXml~", () => {
  it.live(
    "lists and counts the live items whose stored source upstream's ~* matches, each clause its own pattern, under AND and OR and beside other clauses",
    (ctx) =>
      Effect.gen(function* rawXmlFilter() {
        const { connection, database } = yield* fileConnections("raw_xml");
        const run = `x${randomBytes(4).toString("hex")}`;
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
        const items = yield* Effect.forEach(proses, (prose, k) =>
          publishedOf(`${run}-${String(k)}`, {
            bytes: 0,
            kind: "item",
            media: 0,
            prose,
            stimulusRefs: 0,
          }),
        );
        const sources = items.map((item, k) => ({
          identifier: `${run}-${String(k)}`,
          text: new TextDecoder("utf-8", { fatal: true }).decode(
            item.timeback.SourceBytes[0]?.bytes ?? new Uint8Array(),
          ),
        }));
        assert.isTrue(
          sources.every(({ text }, k) => text.includes((proses[k] ?? "").normalize("NFC"))),
          "each stored source holds its item's body text in NFC, as pantry stores a text",
        );
        const oracle = yield* Effect.acquireUseRelease(
          migrationClientOf(database).pipe(
            Effect.tap((client) => Effect.promise(() => client.connect())),
          ),
          (client) =>
            Effect.forEach(
              [
                ...patterns.flatMap((pattern) => sources.map(({ text }) => ({ pattern, text }))),
                ...sources.map(({ identifier }) => ({
                  pattern: identifierPattern,
                  text: identifier,
                })),
              ],
              ({ pattern, text }) =>
                Effect.promise(() =>
                  client.query<{ matched: boolean }>(
                    'SELECT ($1::text COLLATE "en_US.utf8") ~* $2::text AS matched',
                    [text, pattern],
                  ),
                ).pipe(
                  Effect.map(
                    (result) =>
                      [`${pattern}\u0000${text}`, result.rows[0]?.matched === true] as const,
                  ),
                ),
            ),
          (client) => Effect.promise(() => client.end()),
        ).pipe(Effect.map((pairs) => new Map(pairs)));
        const upstreamMatches = (pattern: string, text: string) =>
          oracle.get(`${pattern}\u0000${text}`) === true;

        yield* Effect.provide(
          Effect.gen(function* fill() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            const loaded = yield* db.workload.loadItemPublished.once(loadInputOf(items));
            assert.strictEqual(loaded._tag, "accepted", "the items are loaded");
          }),
          loader,
          { local: true },
        );

        const fourth = sources[3]?.identifier ?? "";
        const besides = {
          none: { holds: () => false, label: "alone", rows: (_all: boolean) => ({}) },
          range: {
            holds: (identifier: string) => identifier >= fourth,
            label: `identifier>=${fourth}`,
            rows: (all: boolean) => ({
              [all ? "textAll" : "textAny"]: [
                { field: "identifier", op: "ge", value: fourth } as const,
              ],
            }),
          },
          tilde: {
            holds: (identifier: string) => upstreamMatches(identifierPattern, identifier),
            label: "identifier~-[0-3]$",
            rows: (all: boolean) => ({
              [all ? "matchAll" : "matchAny"]: [
                { clause: "9", field: "identifier", pattern: identifierPattern } as const,
              ],
            }),
          },
        } as const;

        yield* Effect.provide(
          Effect.gen(function* read() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            yield* searched(
              ctx,
              exhaust(
                {
                  box: "every pattern alone and every unordered pair of patterns (a junction reads its clauses as a set), under each junction, alone or beside an identifier range or an identifier ~ clause",
                  caseHang: Duration.minutes(1),
                  coverage: requiredInSpace<Situation>([
                    "and",
                    "or",
                    "two patterns",
                    "a range beside",
                    "a ~ beside",
                    "none listed",
                    "some listed",
                  ]),
                  generator: (source) => ({
                    beside: source.draw(element(["none", "range", "tilde"] as const)),
                    chosen: source.draw(element(patternSets)),
                    junction: source.draw(element(["AND", "OR"] as const)),
                  }),
                  literal: Formatter.format,
                  oracle: {
                    kind: "specification",
                    name: "upstream's (raw_xml COLLATE \"en_US.utf8\") ~* p, run by PostgreSQL over the loaded sources, under beyond-qti-2's AND and OR",
                  },
                  suite: "timeback/raw-xml/items",
                },
                ({ beside, chosen, junction }, c) =>
                  Effect.gen(function* oneCase() {
                    const all = junction === "AND";
                    const other = besides[beside];
                    const expected = sources
                      .filter(({ identifier, text }) => {
                        const each = chosen.map((pattern) => upstreamMatches(pattern, text));
                        return all
                          ? each.every(Boolean) && (beside === "none" || other.holds(identifier))
                          : each.some(Boolean) || other.holds(identifier);
                      })
                      .map(({ identifier }) => identifier);
                    c.note(all ? "and" : "or");
                    if (chosen.length === 2) {
                      c.note("two patterns");
                    }
                    if (beside === "range") {
                      c.note("a range beside");
                    }
                    if (beside === "tilde") {
                      c.note("a ~ beside");
                    }
                    c.note(expected.length === 0 ? "none listed" : "some listed");
                    const params = {
                      kind: "item",
                      ...other.rows(all),
                      [all ? "rawXmlAll" : "rawXmlAny"]: chosen.map((pattern, k) => ({
                        clause: String(k),
                        pattern,
                      })),
                    } as const;
                    const [page, counted] = yield* Effect.all([
                      db.workload.filterIdentifierAsc.once({
                        facts: {},
                        params,
                        window: { anchor: { kind: "start" }, size: 100 },
                      }),
                      db.workload.filterCountOf.once({ facts: {}, params }),
                    ]);
                    const label = `${chosen.map((pattern) => `rawXml~${pattern}`).join(` ${junction} `)} ${junction} ${other.label}`;
                    assertThat(
                      [...page].map((row) => row.identifier),
                      setOf(expected),
                      `${label}: the keys listed`,
                    );
                    assert.strictEqual(
                      [...counted][0]?.found ?? 0n,
                      BigInt(expected.length),
                      `${label}: the count`,
                    );
                  }),
              ),
            );

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "sources upstream's ARE refuses (an unbalanced group, a backreference, a repetition count above 255, a possessive quantifier, a constraint escape) as the second rawXml~ clause's pattern under each junction",
                  caseHang: Duration.minutes(1),
                  coverage: requiredInSpace<"rawXmlAll" | "rawXmlAny">(["rawXmlAll", "rawXmlAny"]),
                  generator: (source) => ({
                    list: source.draw(element(["rawXmlAll", "rawXmlAny"] as const)),
                    refused: source.draw(element(["(", "(a)\\1", "a{0,400}", "a*+", "\\mword"])),
                  }),
                  literal: Formatter.format,
                  oracle: {
                    kind: "specification",
                    name: "grizzle's pattern grammar (docs/reads-and-writes.md, a relation parameter of patterns): refused before any SQL, the call's input error naming the first refused row",
                  },
                  suite: "timeback/raw-xml/refused",
                },
                ({ list, refused }, c) =>
                  Effect.gen(function* oneRefusal() {
                    c.note(list);
                    const params = {
                      kind: "item",
                      [list]: [
                        { clause: "0", pattern: "café" },
                        { clause: "1", pattern: refused },
                      ],
                    } as const;
                    const param = `${list}[1].pattern`;
                    const failure = yield* Effect.flip(
                      db.workload.filterCountOf.once({ facts: {}, params }),
                    );
                    assert.deepStrictEqual(
                      failure._tag === "input" && failure.reason._tag === "pattern"
                        ? { param: failure.reason.param, tag: failure._tag }
                        : { tag: failure._tag },
                      { param, tag: "input" },
                      `${param} /${refused}/: refused as the call's input, naming it`,
                    );
                  }),
              ),
            );
          }),
          scan,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );

  it.live(
    "reads a source a key a page walks under rawXmlAll or rawXmlAny, stopping at its window, and a count beside an identifier range reads the range's sources alone",
    () =>
      Effect.gen(function* rawXmlBudget() {
        const { counted, measured } = yield* budgetMeasured;
        assert.strictEqual(
          counted,
          BigInt(rangeKeys / matchEvery),
          "the ranged count: the range's keys that hold the pattern",
        );
        heldTo(measured.all, "all", walkBound);
        heldTo(measured.any, "any", walkBound);
        heldTo(measured.ranged, "ranged", rangeKeys + 1);
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
