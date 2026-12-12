/**
 * The filters of TimeBack's lists over the store (`filterMembers` of `#timeback/filters.ts`, lane
 * TIMEBACK-PERF, L1b) against upstream's own semantics (beyond-qti-2 9d08345
 * `db/list-predicates.ts`) restated over the facts the test loads: every pair of clauses of a pool
 * under each junction, with each facet, lists exactly the live keys upstream's WHERE clause keeps,
 * and counts them. The pool holds what upstream's semantics turn on: a byte-order range, a `!=`
 * over an absent owner or subject (`IS DISTINCT FROM`), a multi-valued metadata path (lax jsonpath:
 * a positive clause holds where some value does, `!=` where none equals), the items' facets
 * through the live tests that name them, and a test's subject and grade as its own columns, which
 * the loader states (`columnFacetsOf`), including a test that holds no metadata and one that names
 * an item. Text ranges compare in UTF-8 byte order (QTI-service's
 * decision 4).
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { assertThat, multisetOf, setOf } from "@bjornpagen/testing/matcher";
import { searched } from "@bjornpagen/testing/vitest";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Duration, Effect, Formatter, Option, Result } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import { folded, titleOrderOf } from "#timeback/fold.ts";
import type { Json } from "#timeback/list-facts.ts";
import { columnFacetsOf, listFactsOf, testModesOf } from "#timeback/list-facts.ts";
import { documentTimeKey } from "#timeback/schema.ts";
import type { Published } from "#timeback/sla/documents.ts";
import { toolsFactsOf } from "#timeback/tools.ts";
import {
  loadedChangeOf,
  loadInputOf,
  publishedOf,
  sentKeysOf,
  structureFactsOf,
  testQtiOf,
  timebackFactsOf,
} from "#timeback/sla/documents.ts";

/**
 * A metadata value of the test's documents: strings and arrays of strings at one level.
 */
type Metadata = Readonly<Record<string, string | readonly string[]>>;

/**
 * One loaded document as upstream's row held it: its columns, its body's JSON copy and prompt, and
 * its metadata.
 */
interface Row {
  readonly createdAt: bigint;
  readonly grade?: string;
  readonly identifier: string;
  readonly itemCount?: number;
  readonly kind: "item" | "test";
  readonly live: boolean;
  readonly metadata?: Metadata;
  readonly modes: {
    readonly navigation: readonly string[];
    readonly submission: readonly string[];
  };
  readonly owner?: string;
  readonly prompt?: string;
  readonly refs: readonly string[];
  readonly subject?: string;
  readonly title: string;
  readonly type?: string;
  readonly updatedAt: bigint;
}

/**
 * The first microsecond of the loaded times.
 */
const epoch = 1_700_000_000_000_000n;

/**
 * The first test's `toolsEnabled`, loaded as the driver loads it (`toolsFactsOf` of
 * `#timeback/tools.ts`).
 */
const testTools = { calculator: true, protractor: false } as const;

/**
 * A loaded change's time, as the store's domain holds it.
 */
const documentTime = g.mintOf(documentTimeKey);

/**
 * A time of the store's domain, as a clause's bound holds it.
 */
const timeOf = (micros: bigint) => documentTime(micros);
type Micros = ReturnType<typeof timeOf>;

/**
 * Two texts' order in UTF-8 bytes.
 *
 * @param a - A text.
 * @param b - Another.
 * @returns Their comparison.
 */
const byBytes = (a: string, b: string) => Buffer.compare(Buffer.from(a), Buffer.from(b));

/**
 * A comparison of upstream's grammar that holds of a value present.
 */
type Op = "eq" | "ge" | "gt" | "le" | "lt";

/**
 * Whether `op` holds of a compared pair's sign.
 *
 * @param op - The comparison.
 * @param sign - The value's comparison to the bound.
 * @returns Whether it holds.
 */
const holds = (op: Op, sign: number) =>
  op === "eq"
    ? sign === 0
    : op === "lt"
      ? sign < 0
      : op === "le"
        ? sign <= 0
        : op === "gt"
          ? sign > 0
          : sign >= 0;

/**
 * A clause of the pool: what it compares, as upstream reads it on a row, and as the store's
 * program takes it (its relation's type, polarity and row).
 */
interface Clause {
  /**
   * The owner a driver reads off `DocumentOwner`'s key where the clause is `owner=`
   * (`filterOwner*`), which then sends it as its own parameter rather than among the clauses.
   */
  readonly drivesOwner?: string;
  /**
   * The test facet a driver reads off `LiveFacet`'s range where the clause is a test's `subject=`
   * or `grade=` (`filterFacet*`), which then sends it as its own parameters.
   */
  readonly drivesFacet?: { readonly facet: "grade" | "subject"; readonly value: string };
  readonly label: string;
  readonly ne: boolean;
  readonly oracle: (row: Row) => boolean;
  readonly program: (rows: Rows, all: boolean) => void;
  readonly type: "count" | "meta" | "text" | "time";
}

/**
 * A text field the store's filter compares.
 */
type TextField = "grade" | "identifier" | "owner" | "subject" | "title" | "type";

/**
 * The clauses and facets of one call, each relation's rows.
 */
interface Rows {
  readonly countAll: { readonly op: Op; readonly value: bigint }[];
  readonly countAllNe: { readonly value: bigint }[];
  readonly countAny: { readonly op: Op; readonly value: bigint }[];
  readonly countAnyNe: { readonly value: bigint }[];
  readonly itemFacets: { readonly facet: "grade" | "subject"; readonly value: string }[];
  readonly metaAll: MetaRow[];
  readonly metaAllNe: MetaNeRow[];
  readonly metaAny: MetaRow[];
  readonly metaAnyNe: MetaNeRow[];
  readonly modes: { readonly mode: "navigation" | "submission"; readonly value: string }[];
  readonly prompts: { readonly term: string }[];
  readonly textAll: TextRow[];
  readonly textAllNe: TextNeRow[];
  readonly textAny: TextRow[];
  readonly textAnyNe: TextNeRow[];
  readonly timeAll: TimeRow[];
  readonly timeAllNe: TimeNeRow[];
  readonly timeAny: TimeRow[];
  readonly timeAnyNe: TimeNeRow[];
}
interface MetaRow {
  readonly depth: bigint;
  readonly op: Op;
  readonly path: string;
  readonly value: string;
}
interface MetaNeRow {
  readonly depth: bigint;
  readonly path: string;
  readonly value: string;
}
interface TextRow {
  readonly field: TextField;
  readonly op: Op;
  readonly value: string;
}
interface TextNeRow {
  readonly field: TextField;
  readonly value: string;
}
interface TimeRow {
  readonly field: "createdAt" | "updatedAt";
  readonly op: Op;
  readonly value: Micros;
}
interface TimeNeRow {
  readonly field: "createdAt" | "updatedAt";
  readonly value: Micros;
}

/**
 * A call's rows, none yet.
 *
 * @returns Empty rows.
 */
const noRows = (): Rows => ({
  countAll: [],
  countAllNe: [],
  countAny: [],
  countAnyNe: [],
  itemFacets: [],
  metaAll: [],
  metaAllNe: [],
  metaAny: [],
  metaAnyNe: [],
  modes: [],
  prompts: [],
  textAll: [],
  textAllNe: [],
  textAny: [],
  textAnyNe: [],
  timeAll: [],
  timeAllNe: [],
  timeAny: [],
  timeAnyNe: [],
});

/**
 * A text clause over a column upstream holds, or holds null: a positive comparison by bytes (null
 * never holds), or `!=` (null always does).
 *
 * @param field - The store's field.
 * @param read - The column on a row.
 * @param op - The comparison, or `ne`.
 * @param bound - The bound as the caller sends it.
 * @param stored - The bound as the store compares it (a title's order key).
 * @returns The clause.
 */
const textClause = (
  field: TextField,
  read: (row: Row) => string | undefined,
  op: Op | "ne",
  bound: string,
  stored: string,
): Clause => ({
  ...(field === "owner" && op === "eq" ? { drivesOwner: bound } : {}),
  ...((field === "subject" || field === "grade") && op === "eq"
    ? { drivesFacet: { facet: field, value: stored } }
    : {}),
  label: `${field} ${op} ${bound}`,
  ne: op === "ne",
  oracle: (row) => {
    const value = read(row);
    if (op === "ne") {
      return value !== bound;
    }

    return value !== undefined && holds(op, byBytes(value, bound));
  },
  program: (rows, all) => {
    if (op === "ne") {
      (all ? rows.textAllNe : rows.textAnyNe).push({ field, value: stored });
    } else {
      (all ? rows.textAll : rows.textAny).push({ field, op, value: stored });
    }
  },
  type: "text",
});

/**
 * A metadata clause at a path of one level, upstream's lax jsonpath: a positive comparison holds
 * where some string at the path does; `!=` where none equals the bound.
 *
 * @param path - The path.
 * @param op - The comparison, or `ne`.
 * @param bound - The bound.
 * @returns The clause.
 */
const metaClause = (path: string, op: Op | "ne", bound: string): Clause => ({
  label: `metadata.${path} ${op} ${bound}`,
  ne: op === "ne",
  oracle: (row) => {
    const at = row.metadata?.[path];
    const values = at === undefined ? [] : typeof at === "string" ? [at] : at;

    return op === "ne"
      ? !values.includes(bound)
      : values.some((value) => holds(op, byBytes(value, bound)));
  },
  program: (rows, all) => {
    if (op === "ne") {
      (all ? rows.metaAllNe : rows.metaAnyNe).push({ depth: 1n, path, value: bound });
    } else {
      (all ? rows.metaAll : rows.metaAny).push({ depth: 1n, op, path, value: bound });
    }
  },
  type: "meta",
});

/**
 * A time clause over `createdAt` or `updatedAt`, never null.
 *
 * @param field - The field.
 * @param op - The comparison, or `ne`.
 * @param bound - The bound's microseconds.
 * @returns The clause.
 */
const timeClause = (field: "createdAt" | "updatedAt", op: Op | "ne", bound: bigint): Clause => ({
  label: `${field} ${op} ${String((bound - epoch) / 1000n)}`,
  ne: op === "ne",
  oracle: (row) =>
    op === "ne"
      ? row[field] !== bound
      : holds(op, row[field] < bound ? -1 : row[field] > bound ? 1 : 0),
  program: (rows, all) => {
    if (op === "ne") {
      (all ? rows.timeAllNe : rows.timeAnyNe).push({ field, value: documentTime(bound) });
    } else {
      (all ? rows.timeAll : rows.timeAny).push({ field, op, value: documentTime(bound) });
    }
  },
  type: "time",
});

/**
 * A count clause over a test's item refs, never null.
 *
 * @param op - The comparison, or `ne`.
 * @param bound - The bound.
 * @returns The clause.
 */
const countClause = (op: Op | "ne", bound: number): Clause => ({
  label: `qti-assessment-item-count ${op} ${String(bound)}`,
  ne: op === "ne",
  oracle: (row) =>
    op === "ne" ? row.itemCount !== bound : holds(op, (row.itemCount ?? 0) - bound),
  program: (rows, all) => {
    if (op === "ne") {
      (all ? rows.countAllNe : rows.countAnyNe).push({ value: BigInt(bound) });
    } else {
      (all ? rows.countAll : rows.countAny).push({ op, value: BigInt(bound) });
    }
  },
  type: "count",
});

/**
 * A facet, a clause that must hold whatever the junction: as upstream reads it, and the store's
 * relation and row.
 */
interface Facet {
  /**
   * The items' test facet a driver reads outward from the facet's tests (`filterItemFacet*`), which
   * then sends it as its own parameters rather than among the facets.
   */
  readonly drivesItems?: { readonly facet: "grade" | "subject"; readonly value: string };
  readonly label: string;
  readonly oracle: (row: Row, rows: readonly Row[]) => boolean;
  readonly relation?: (rows: Rows) => void;
}

/**
 * Indices into the loaded documents, the pool's clauses as templates.
 */
const itemTemplates = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13] as const;
const testTemplates = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;
const itemFacetTemplates = [0, 1, 2, 3] as const;
const testFacetTemplates = [0, 1, 2] as const;

/**
 * What a case reaches.
 */
type Situation =
  | "and"
  | "or"
  | "a facet"
  | "an absent value"
  | "a value of many"
  | "an owner driver"
  | "a facet driver"
  | "an item facet driver";

describe("a filtered list", () => {
  it.live(
    "lists and counts exactly the live keys upstream's WHERE clause keeps, under each junction and facet",
    (ctx) =>
      Effect.gen(function* filters() {
        const { connection } = yield* fileConnections("filters");
        const run = `f${randomBytes(4).toString("hex")}`;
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
        const items: Row[] = Array.from({ length: 8 }, (_, k) => ({
          createdAt: epoch + BigInt(((k * 3) % 8) * 1000) * 1000n,
          identifier: `${run}-i${String(k)}`,
          kind: "item",
          live: k !== 7,
          modes: { navigation: [], submission: [] },
          refs: [],
          title: `${run}-i${String(k)}`,
          type: ["choice", "text-entry", "unknown", "choice"][k % 4] ?? "unknown",
          updatedAt: epoch + BigInt(((k * 5) % 8) * 1000) * 1000n + 500_000n,
          ...(k % 3 === 0 ? { owner: "alice" } : k % 3 === 1 ? { owner: "bob" } : {}),
          ...(k % 2 === 0 || k === 7
            ? { metadata: { level: `x${String(k % 3)}`, tags: k % 4 === 0 ? ["a", "b"] : ["c"] } }
            : {}),
          ...(k % 4 === 0 ? { prompt: "Find the Value" } : {}),
        }));
        const tests: Row[] = [
          {
            createdAt: epoch + 10_000_000n,
            grade: "5",
            identifier: `${run}-t0`,
            itemCount: 3,
            kind: "test",
            live: true,
            metadata: { grade: "5", subject: "Math" },
            modes: { navigation: ["linear"], submission: ["individual"] },
            owner: "alice",
            refs: [`${run}-i0`, `${run}-i1`, `${run}-i1`],
            subject: "Math",
            title: `${run}-t0`,
            updatedAt: epoch + 12_000_000n,
          },
          {
            createdAt: epoch + 11_000_000n,
            grade: "0",
            identifier: `${run}-t1`,
            itemCount: 1,
            kind: "test",
            live: true,
            metadata: { grade: "0", subject: "ELA" },
            modes: { navigation: [], submission: [] },
            refs: [`${run}-i2`],
            subject: "ELA",
            title: `${run}-t1`,
            updatedAt: epoch + 11_500_000n,
          },
          {
            createdAt: epoch + 9_000_000n,
            grade: "5",
            identifier: `${run}-t2`,
            itemCount: 0,
            kind: "test",
            live: true,
            modes: { navigation: ["nonlinear"], submission: [] },
            refs: [],
            subject: "Math",
            title: `${run}-t2`,
            updatedAt: epoch + 13_000_000n,
          },
          {
            createdAt: epoch + 9_500_000n,
            identifier: `${run}-t3`,
            itemCount: 1,
            kind: "test",
            live: true,
            modes: { navigation: [], submission: [] },
            refs: [`${run}-i5`],
            subject: "Math",
            title: `${run}-t3`,
            updatedAt: epoch + 13_500_000n,
          },
        ];
        const loadedRows = [...items, ...tests];

        const canonical = (metadata: Metadata) =>
          JSON.stringify(
            Object.fromEntries(Object.entries(metadata).toSorted(([a], [b]) => byBytes(a, b))),
          );
        const factsOf = (row: Row, published: Published, k: number) => {
          const micros = epoch;
          const { change, key, revision } = loadedChangeOf(published, micros, BigInt(100 + k));
          const metadata = row.metadata;
          const strings =
            metadata === undefined
              ? []
              : Object.entries(metadata).flatMap(([path, value]) =>
                  [...new Set(typeof value === "string" ? [value] : value)].map((text) => ({
                    path,
                    text,
                  })),
                );
          const part: Json = {
            ...(row.modes.navigation[0] === undefined
              ? {}
              : { navigationMode: row.modes.navigation[0] }),
            ...(row.modes.submission[0] === undefined
              ? {}
              : { submissionMode: row.modes.submission[0] }),
          };
          const body: Json = {
            "qti-test-part":
              row.modes.navigation.length + row.modes.submission.length > 0 ? [part] : [],
          };
          const listed = listFactsOf({
            body,
            columns:
              row.kind === "test"
                ? Option.some({ itemIdentifiers: row.refs, kind: "test" as const })
                : Option.none(),
            interactionType: "unknown",
            itemRefs: [],
            kind: row.kind,
          });
          const atVersion = { identifier: row.identifier, kind: row.kind, number: 0n };

          return {
            change: {
              ...change,
              createdAt: documentTime(row.createdAt),
              hasMetadata: metadata !== undefined,
              hasOwner: row.owner !== undefined,
              updatedAt: documentTime(row.updatedAt),
            },
            facts: {
              DocumentMetadata:
                metadata === undefined
                  ? []
                  : [
                      {
                        identifier: row.identifier,
                        kind: row.kind,
                        seq: 0n,
                        strings: BigInt(strings.length),
                        value: canonical(metadata),
                      },
                    ],
              DocumentOwner:
                row.owner === undefined
                  ? []
                  : [{ identifier: row.identifier, kind: row.kind, owner: row.owner, seq: 0n }],
              MetadataFacet:
                row.kind !== "test"
                  ? []
                  : columnFacetsOf({
                      grade: row.grade ?? null,
                      subject: row.subject ?? null,
                    }).map((facet) => ({
                      ...facet,
                      identifier: row.identifier,
                      kind: row.kind,
                      seq: 0n,
                    })),
              MetadataString: strings.map(({ path, text }, place) => ({
                depth: 1n,
                identifier: row.identifier,
                kind: row.kind,
                path,
                place: BigInt(place),
                seq: 0n,
                strings: BigInt(strings.length),
                value: text,
              })),
              VersionItemCount: listed.itemCounts.map((count) => ({ ...atVersion, ...count })),
              VersionItemType: published.timeback.VersionItemType.map((one) => ({
                ...one,
                itemType: row.type ?? one.itemType,
              })),
              VersionListing: published.timeback.VersionListing.map((one) => ({
                ...one,
                titleFolded: folded(row.title),
                titleOrder: titleOrderOf(new TextEncoder().encode(row.title)),
              })),
              VersionPrompt: listFactsOf({
                body: row.prompt === undefined ? {} : { "qti-prompt-text": row.prompt },
                columns: Option.none(),
                interactionType: "unknown",
                itemRefs: [],
                kind: row.kind,
              }).prompts.map((prompt) => ({
                ...prompt,
                identifier: row.identifier,
                kind: row.kind,
                number: 0n,
              })),
              VersionTestMode:
                row.kind === "test"
                  ? testModesOf(body).map((mode) => ({
                      ...mode,
                      identifier: row.identifier,
                      kind: row.kind,
                      number: 0n,
                    }))
                  : [],
            },
            key,
            revision,
          };
        };

        yield* Effect.provide(
          Effect.gen(function* fill() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            const itemDocs = yield* Effect.forEach(items, (row) =>
              publishedOf(row.identifier, {
                bytes: 0,
                kind: "item",
                media: 0,
                stimulusRefs: 0,
              }),
            );
            const loaded = loadInputOf(itemDocs);
            const itemFacts = items.map((row, k) => {
              const doc = itemDocs[k];
              if (doc === undefined) {
                throw new Error("a document a row");
              }

              return factsOf(row, doc, k);
            });
            const loadedItems = yield* db.workload.loadItemPublished.once({
              ...loaded,
              facts: {
                insert: {
                  ...loaded.facts.insert,
                  ChangeRevision: itemFacts.map(({ revision }) => revision),
                  DocumentChange: itemFacts.map(({ change }) => change),
                  DocumentKey: itemFacts.map(({ key }) => key),
                  DocumentMetadata: itemFacts.flatMap(({ facts }) => facts.DocumentMetadata),
                  DocumentOwner: itemFacts.flatMap(({ facts }) => facts.DocumentOwner),
                  MetadataString: itemFacts.flatMap(({ facts }) => facts.MetadataString),
                  VersionItemType: itemFacts.flatMap(({ facts }) => facts.VersionItemType),
                  VersionListing: itemFacts.flatMap(({ facts }) => facts.VersionListing),
                  VersionPrompt: itemFacts.flatMap(({ facts }) => facts.VersionPrompt),
                },
              },
            });
            assert.strictEqual(loadedItems._tag, "accepted", "the items are loaded");
            const gone = itemFacts[7]?.change;
            if (gone === undefined) {
              return yield* Effect.die(new Error("eight items"));
            }
            const withdrawn = yield* db.workload.loadWrite.once({
              facts: {
                insert: {
                  BodyContent: [],
                  BodySlot: [],
                  ChangeRevision: [
                    {
                      floor: 0n,
                      identifier: gone.identifier,
                      kind: gone.kind,
                      revision: 2n,
                      seq: 1n,
                      source: "timeback" as const,
                    },
                  ],
                  ChoiceRename: [],
                  ContentJson: [],
                  ContentRawXml: [],
                  DocumentChange: [
                    {
                      ...gone,
                      seq: 1n,
                      standing: "withdrawn" as const,
                      updatedAt: documentTime(gone.updatedAt + 1000n),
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
                  VersionRepair: [],
                  VersionTestMode: [],
                },
              },
              params: {},
            });
            assert.strictEqual(withdrawn._tag, "accepted", "one item is withdrawn");
            yield* Effect.forEach(tests, (row, k) =>
              Effect.gen(function* loadTest() {
                const doc = yield* publishedOf(row.identifier, {
                  itemRefs: row.refs,
                  kind: "test",
                  refNames: row.refs.map((_, place) => `r${String(place)}`),
                });
                const { change, facts, key, revision } = factsOf(row, doc, 20 + k);
                const tools =
                  k === 0
                    ? Result.getOrThrow(
                        toolsFactsOf(
                          { identifier: row.identifier, kind: "test", seq: 0n },
                          testTools,
                        ),
                      )
                    : undefined;
                const timeback = timebackFactsOf([doc]);
                const outcome = yield* db.workload.loadTestPublished.once({
                  facts: {
                    insert: {
                      ...testQtiOf(doc),
                      ...timeback,
                      ...structureFactsOf(doc),
                      ...facts,
                      ...tools,
                      ChangeRevision: [revision],
                      DocumentChange: [{ ...change, hasTools: tools !== undefined }],
                      DocumentKey: [key],
                      RepairedRevision: [],
                    },
                  },
                  params: { sentKeys: sentKeysOf([doc]) },
                });
                assert.strictEqual(outcome._tag, "accepted", `${row.identifier}: loaded`);
              }),
            );
          }),
          loader,
          { local: true },
        );

        const item = (k: number) => items[k] ?? items[0];
        const itemPool: readonly Clause[] = [
          textClause(
            "identifier",
            (row) => row.identifier,
            "eq",
            item(3)?.identifier ?? "",
            item(3)?.identifier ?? "",
          ),
          textClause(
            "identifier",
            (row) => row.identifier,
            "lt",
            item(4)?.identifier ?? "",
            item(4)?.identifier ?? "",
          ),
          textClause(
            "title",
            (row) => row.title,
            "ge",
            item(5)?.title ?? "",
            titleOrderOf(new TextEncoder().encode(item(5)?.title ?? "")),
          ),
          textClause("owner", (row) => row.owner, "eq", "alice", "alice"),
          textClause("owner", (row) => row.owner, "ne", "alice", "alice"),
          textClause("owner", (row) => row.owner, "gt", "b", "b"),
          textClause("type", (row) => row.type, "eq", "choice", "choice"),
          textClause("type", (row) => row.type, "ne", "choice", "choice"),
          timeClause("createdAt", "ge", epoch + 3_000_000n),
          timeClause("updatedAt", "lt", epoch + 5_500_000n),
          timeClause("updatedAt", "ne", epoch + 2_500_000n),
          metaClause("level", "eq", "x1"),
          metaClause("tags", "eq", "a"),
          metaClause("tags", "ne", "a"),
        ];
        const testPool: readonly Clause[] = [
          textClause("subject", (row) => row.subject, "eq", "Math", "Math"),
          textClause("subject", (row) => row.subject, "ne", "Math", "Math"),
          textClause("grade", (row) => row.grade, "ge", "1", "1"),
          textClause("owner", (row) => row.owner, "ne", "alice", "alice"),
          countClause("eq", 0),
          countClause("gt", 1),
          countClause("ne", 3),
          timeClause("createdAt", "lt", epoch + 10_500_000n),
          metaClause("subject", "lt", "Math"),
        ];
        const itemFacets: readonly Facet[] = [
          { label: "none", oracle: () => true },
          {
            drivesItems: { facet: "subject", value: "Math" },
            label: "subject=Math",
            oracle: (row, all) =>
              all.some(
                (test) =>
                  test.kind === "test" &&
                  test.live &&
                  test.subject === "Math" &&
                  test.refs.includes(row.identifier),
              ),
            relation: (rows) => rows.itemFacets.push({ facet: "subject", value: "Math" }),
          },
          {
            drivesItems: { facet: "grade", value: "0" },
            label: "grade=0",
            oracle: (row, all) =>
              all.some(
                (test) =>
                  test.kind === "test" &&
                  test.live &&
                  test.grade === "0" &&
                  test.refs.includes(row.identifier),
              ),
            relation: (rows) => rows.itemFacets.push({ facet: "grade", value: "0" }),
          },
          {
            label: "search=value",
            oracle: (row) => row.prompt?.toLowerCase().includes("value") ?? false,
            relation: (rows) => rows.prompts.push({ term: folded("VALUE") }),
          },
        ];
        const testFacets: readonly Facet[] = [
          { label: "none", oracle: () => true },
          {
            label: "navigationMode=linear",
            oracle: (row) => row.modes.navigation.includes("linear"),
            relation: (rows) => rows.modes.push({ mode: "navigation", value: "linear" }),
          },
          {
            label: "submissionMode=individual",
            oracle: (row) => row.modes.submission.includes("individual"),
            relation: (rows) => rows.modes.push({ mode: "submission", value: "individual" }),
          },
        ];

        yield* Effect.provide(
          Effect.gen(function* read() {
            const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
            const [toolsReply] = [
              ...(yield* db.workload.replyOf.once({
                facts: {},
                params: { identifier: tests[0]?.identifier ?? "", kind: "test" },
              })),
            ];
            assert.deepStrictEqual(
              Object.fromEntries((toolsReply?.tools ?? []).map((one) => [one.tool, one.enabled])),
              testTools,
              "a test's toolsEnabled, loaded through toolsFactsOf as the driver loads it, served back whole",
            );
            const levelled = [
              ...(yield* db.workload.keysWithMetadata.once({
                facts: {},
                params: { depth: 1n, kind: "item", path: "level", value: "x1" },
              })),
            ].map((row) => row.identifier);
            assertThat(
              levelled,
              multisetOf(
                items
                  .filter((row) => row.live && row.metadata?.["level"] === "x1")
                  .map((row) => row.identifier),
              ),
              "metadata.level='x1' finds live keys alone, as upstream's deleted_at IS NULL: the withdrawn key holding it is absent",
            );
            const listOf = (
              kind: "item" | "test",
              junction: "AND" | "OR",
              clauses: readonly Clause[],
              facet: Facet,
            ) => {
              const rows = noRows();
              for (const clause of clauses) {
                clause.program(rows, junction === "AND");
              }
              facet.relation?.(rows);
              const params = { ...rows, kind };

              return Effect.all([
                db.workload.filterIdentifierAsc.once({
                  facts: {},
                  params,
                  window: { anchor: { kind: "start" }, size: 100 },
                }),
                db.workload.filterCountOf.once({ facts: {}, params }),
              ]);
            };
            const ownerDrivenOf = (
              kind: "item" | "test",
              owner: string,
              clauses: readonly Clause[],
              facet: Facet,
            ) => {
              const rows = noRows();
              for (const clause of clauses) {
                if (clause.drivesOwner === undefined) {
                  clause.program(rows, true);
                }
              }
              facet.relation?.(rows);
              const params = { ...rows, kind, owner };

              return Effect.all([
                db.workload.filterOwnerIdentifierAsc.once({
                  facts: {},
                  params,
                  window: { anchor: { kind: "start" }, size: 100 },
                }),
                db.workload.filterOwnerCountOf.once({ facts: {}, params }),
              ]);
            };
            const facetDrivenOf = (
              kind: "item" | "test",
              driving: { readonly facet: "grade" | "subject"; readonly value: string },
              clauses: readonly Clause[],
              facet: Facet,
            ) => {
              const rows = noRows();
              for (const clause of clauses) {
                if (clause.drivesFacet !== driving) {
                  clause.program(rows, true);
                }
              }
              if (facet.drivesItems !== driving) {
                facet.relation?.(rows);
              }
              const params = { ...rows, facet: driving.facet, kind, value: driving.value };
              const window = { anchor: { kind: "start" }, size: 100 } as const;

              return kind === "item"
                ? Effect.all([
                    db.workload.filterItemFacetIdentifierAsc.once({ facts: {}, params, window }),
                    db.workload.filterItemFacetCountOf.once({ facts: {}, params }),
                  ])
                : Effect.all([
                    db.workload.filterFacetIdentifierAsc.once({ facts: {}, params, window }),
                    db.workload.filterFacetCountOf.once({ facts: {}, params }),
                  ]);
            };
            const caseOf = (
              kind: "item" | "test",
              junction: "AND" | "OR",
              clauses: readonly Clause[],
              facet: Facet,
              note: (situation: Situation) => void,
            ) =>
              Effect.gen(function* oneCase() {
                note(junction === "AND" ? "and" : "or");
                if (facet.relation !== undefined) {
                  note("a facet");
                }
                const live = loadedRows.filter((row) => row.kind === kind && row.live);
                if (
                  clauses.some((clause) =>
                    live.some(
                      (row) =>
                        clause.ne &&
                        clause.oracle(row) &&
                        (row.owner === undefined || row.subject === undefined),
                    ),
                  )
                ) {
                  note("an absent value");
                }
                if (clauses.some((clause) => clause.type === "meta")) {
                  note("a value of many");
                }
                const expected = live
                  .filter(
                    (row) =>
                      facet.oracle(row, loadedRows) &&
                      (junction === "AND"
                        ? clauses.every((clause) => clause.oracle(row))
                        : clauses.some((clause) => clause.oracle(row))),
                  )
                  .map((row) => row.identifier);
                const [page, counted] = yield* listOf(kind, junction, clauses, facet);
                const label = `${kind} ${junction} ${clauses.map((clause) => clause.label).join(", ")} | ${facet.label}`;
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
                const driver = clauses.find((clause) => clause.drivesOwner !== undefined);
                if (
                  driver?.drivesOwner !== undefined &&
                  (junction === "AND" || clauses.every((clause) => clause === driver))
                ) {
                  note("an owner driver");
                  const [driven, drivenCount] = yield* ownerDrivenOf(
                    kind,
                    driver.drivesOwner,
                    clauses,
                    facet,
                  );
                  assertThat(
                    [...driven].map((row) => row.identifier),
                    setOf(expected),
                    `${label}: the keys the owner driver lists`,
                  );
                  assert.strictEqual(
                    [...drivenCount][0]?.found ?? 0n,
                    BigInt(expected.length),
                    `${label}: the owner driver's count`,
                  );
                }
                const driving =
                  kind === "item"
                    ? facet.drivesItems
                    : clauses.find((clause) => clause.drivesFacet !== undefined)?.drivesFacet;
                if (
                  driving !== undefined &&
                  (junction === "AND" || clauses.length === 0 || kind === "item")
                ) {
                  note(kind === "item" ? "an item facet driver" : "a facet driver");
                  const [driven, drivenCount] = yield* facetDrivenOf(
                    kind,
                    driving,
                    junction === "AND" || kind === "test" ? clauses : [],
                    facet,
                  );
                  const drivenExpected =
                    junction === "AND" || kind === "test"
                      ? expected
                      : live
                          .filter((row) => facet.oracle(row, loadedRows))
                          .map((row) => row.identifier);
                  assertThat(
                    [...driven].map((row) => row.identifier),
                    setOf(drivenExpected),
                    `${label}: the keys the facet driver lists`,
                  );
                  assert.strictEqual(
                    [...drivenCount][0]?.found ?? 0n,
                    BigInt(drivenExpected.length),
                    `${label}: the facet driver's count`,
                  );
                }
              });

            const ops = ["eq", "ge", "gt", "le", "lt", "ne"] as const;
            const textFieldNames = [
              "grade",
              "identifier",
              "owner",
              "subject",
              "title",
              "type",
            ] as const;
            const timeFieldNames = ["createdAt", "updatedAt"] as const;
            const listFacetNames = [
              "grade",
              "navigation",
              "subject",
              "submission",
              "type",
            ] as const;
            const rostersWhole: [
              Exclude<Op | "ne", (typeof ops)[number]>,
              Exclude<TextField, (typeof textFieldNames)[number]>,
              Exclude<
                "grade" | "navigation" | "subject" | "submission" | "type",
                (typeof listFacetNames)[number]
              >,
            ] extends [never, never, never]
              ? true
              : never = true;
            assert.isTrue(rostersWhole, "every roster value has a case");
            const textFields = {
              grade: { column: (row: Row) => row.grade, kinds: ["test"] },
              identifier: { column: (row: Row) => row.identifier, kinds: ["item", "test"] },
              owner: { column: (row: Row) => row.owner, kinds: ["item", "test"] },
              subject: { column: (row: Row) => row.subject, kinds: ["test"] },
              title: { column: (row: Row) => row.title, kinds: ["item", "test"] },
              type: { column: (row: Row) => row.type, kinds: ["item"] },
            } as const;
            const listFacets = {
              grade: { keeps: (row: Row) => row.grade === "5", kind: "test", value: "5" },
              navigation: {
                keeps: (row: Row) => row.modes.navigation.includes("linear"),
                kind: "test",
                value: "linear",
              },
              subject: { keeps: (row: Row) => row.subject === "Math", kind: "test", value: "Math" },
              submission: {
                keeps: (row: Row) => row.modes.submission.includes("individual"),
                kind: "test",
                value: "individual",
              },
              type: { keeps: (row: Row) => row.type === "choice", kind: "item", value: "choice" },
            } as const;
            const anyKey = textClause("identifier", (row) => row.identifier, "ne", "", "");
            const noFacet: Facet = { label: "none", oracle: () => true };
            const rosterCases = [
              ...textFieldNames.flatMap((field) =>
                textFields[field].kinds.flatMap((kind) =>
                  ops.map((op) => ({ field, kind, op, shape: "text" }) as const),
                ),
              ),
              ...timeFieldNames.flatMap((field) =>
                ops.map((op) => ({ field, op, shape: "time" }) as const),
              ),
              ...itemFacets.map((facet) => ({ facet, kind: "item", shape: "facet" }) as const),
              ...testFacets.map((facet) => ({ facet, kind: "test", shape: "facet" }) as const),
              ...listFacetNames.map((facet) => ({ facet, shape: "list" }) as const),
            ];
            const [firstCase, ...moreCases] = rosterCases;
            if (firstCase === undefined) {
              return yield* Effect.die(new Error("the rosters hold cases"));
            }
            const quiet = (situation: Situation) => {
              rosterReached.push(situation);
            };
            const rosterReached: Situation[] = [];

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "every value of ListTextField on each kind it filters, ListTimeField and ListOp with !=, each alone; every facet of the filters; every value of ListFacet",
                  caseHang: Duration.minutes(1),
                  coverage: requiredInSpace<"facet" | "list" | "text" | "time">([
                    "facet",
                    "list",
                    "text",
                    "time",
                  ]),
                  generator: (source) => source.draw(element([firstCase, ...moreCases])),
                  literal: (one) =>
                    one.shape === "text" || one.shape === "time"
                      ? `${one.shape} ${one.field} ${one.op}`
                      : one.shape === "facet"
                        ? `facet ${one.kind} ${one.facet.label}`
                        : `list facet ${one.facet}`,
                  oracle: {
                    kind: "specification",
                    name: "upstream's WHERE clause and facet over the loaded rows, live keys alone",
                  },
                  suite: "timeback/filters/roster",
                },
                (one, c) =>
                  Effect.gen(function* rosterCase() {
                    c.note(one.shape);
                    if (one.shape === "text") {
                      const { column } = textFields[one.field];
                      const bound =
                        loadedRows
                          .filter((row) => row.kind === one.kind && row.live)
                          .map(column)
                          .find((value) => value !== undefined) ?? "m";
                      const stored =
                        one.field === "title"
                          ? titleOrderOf(new TextEncoder().encode(bound))
                          : bound;
                      yield* caseOf(
                        one.kind,
                        "AND",
                        [textClause(one.field, column, one.op, bound, stored)],
                        noFacet,
                        quiet,
                      );
                    } else if (one.shape === "time") {
                      const bound =
                        loadedRows.find((row) => row.kind === "item" && row.live)?.[one.field] ??
                        epoch;
                      yield* caseOf(
                        "item",
                        "AND",
                        [timeClause(one.field, one.op, bound)],
                        noFacet,
                        quiet,
                      );
                    } else if (one.shape === "facet") {
                      yield* caseOf(one.kind, "AND", [anyKey], one.facet, quiet);
                    } else {
                      const { keeps, kind, value } = listFacets[one.facet];
                      const [counted] = [
                        ...(yield* db.workload.facetCountOf.once({
                          facts: {},
                          params: { facet: one.facet, kind, value },
                        })),
                      ];
                      assert.strictEqual(
                        counted?.found ?? 0n,
                        BigInt(
                          loadedRows.filter((row) => row.kind === kind && row.live && keeps(row))
                            .length,
                        ),
                        `facet ${one.facet}=${value}: the live keys holding it`,
                      );
                    }
                  }),
              ),
            );

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "every pair of the items' clause pool under each junction, with each items' facet",
                  caseHang: Duration.minutes(1),
                  coverage: requiredInSpace<Situation>([
                    "and",
                    "or",
                    "a facet",
                    "an absent value",
                    "a value of many",
                    "an owner driver",
                    "an item facet driver",
                  ]),
                  generator: (source) => ({
                    facet: source.draw(element(itemFacetTemplates)),
                    first: source.draw(element(itemTemplates)),
                    junction: source.draw(element(["AND", "OR"] as const)),
                    second: source.draw(element(itemTemplates)),
                  }),
                  literal: Formatter.format,
                  oracle: {
                    kind: "second-implementation",
                    name: "beyond-qti-2's list-predicates.ts semantics restated over the loaded rows",
                  },
                  suite: "timeback/filters/items",
                },
                ({ facet, first, junction, second }, c) =>
                  caseOf(
                    "item",
                    junction,
                    [itemPool[first], itemPool[second]].filter((clause) => clause !== undefined),
                    itemFacets[facet] ?? { label: "none", oracle: () => true },
                    (situation) => c.note(situation),
                  ),
              ),
            );
            yield* searched(
              ctx,
              exhaust(
                {
                  box: "every pair of the tests' clause pool under each junction, with each tests' facet",
                  caseHang: Duration.minutes(1),
                  coverage: requiredInSpace<Situation>([
                    "and",
                    "or",
                    "a facet",
                    "an absent value",
                    "a value of many",
                    "a facet driver",
                  ]),
                  generator: (source) => ({
                    facet: source.draw(element(testFacetTemplates)),
                    first: source.draw(element(testTemplates)),
                    junction: source.draw(element(["AND", "OR"] as const)),
                    second: source.draw(element(testTemplates)),
                  }),
                  literal: Formatter.format,
                  oracle: {
                    kind: "second-implementation",
                    name: "beyond-qti-2's list-predicates.ts semantics restated over the loaded rows",
                  },
                  suite: "timeback/filters/tests",
                },
                ({ facet, first, junction, second }, c) =>
                  caseOf(
                    "test",
                    junction,
                    [testPool[first], testPool[second]].filter((clause) => clause !== undefined),
                    testFacets[facet] ?? { label: "none", oracle: () => true },
                    (situation) => c.note(situation),
                  ),
              ),
            );
          }),
          reader,
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
});
