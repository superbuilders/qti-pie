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
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { searched } from "@bjornpagen/testing/vitest";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Console, Duration, Effect, Formatter, Option, Result, Layer } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import readerLogin from "#migrations/qti/served/timeback_reader_app.ts";
import scanLogin from "#migrations/qti/served/timeback_scan_app.ts";
import { folded, titleOrderOf } from "#timeback/fold.ts";
import type { Json } from "#timeback/list-facts.ts";
import { columnFacetsOf, listFactsOf, testModesOf } from "#timeback/list-facts.ts";
import { documentTimeKey } from "#timeback/schema.ts";
import type { Published } from "#timeback/sla/documents.ts";
import { nodesOf } from "#timeback/test/driven.ts";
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
  readonly matchAll: MatchRow[];
  readonly matchAny: MatchRow[];
  readonly metaAll: MetaRow[];
  readonly metaAllNe: MetaNeRow[];
  readonly metaAny: MetaRow[];
  readonly metaAnyNe: MetaNeRow[];
  readonly metaMatchAll: MetaMatchRow[];
  readonly metaMatchAny: MetaMatchRow[];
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
interface MatchRow {
  readonly clause: string;
  readonly field: TextField;
  readonly pattern: string;
}
interface MetaMatchRow {
  readonly clause: string;
  readonly depth: bigint;
  readonly path: string;
  readonly pattern: string;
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
  matchAll: [],
  matchAny: [],
  metaAll: [],
  metaAllNe: [],
  metaAny: [],
  metaAnyNe: [],
  metaMatchAll: [],
  metaMatchAny: [],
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
 * A `~` text clause: upstream's `(column COLLATE "en_US.utf8") ~* pattern`, unanchored and blind
 * to case, a null column matching nothing, as ECMAScript reads the clause's own pattern under
 * `isu` (grizzle's reading; its folding differs from `~*` only on the code points its
 * documentation tables, none of which the loaded values hold). The clause is the next row of its
 * list, numbered by its place, as the host numbers a filter's clauses.
 *
 * @param field - The store's field.
 * @param read - The column on a row.
 * @param pattern - The clause's pattern.
 * @returns The clause.
 */
const matchClause = (
  field: TextField,
  read: (row: Row) => string | undefined,
  pattern: string,
): Clause => ({
  label: `${field} ~ ${pattern}`,
  ne: false,
  oracle: (row) => {
    const value = read(row);

    return value !== undefined && regex.as(pattern, "isu").test(value);
  },
  program: (rows, all) => {
    const list = all ? rows.matchAll : rows.matchAny;
    list.push({ clause: String(list.length), field, pattern });
  },
  type: "text",
});

/**
 * A `metadata.<path>~` clause: upstream's lax jsonpath `like_regex "<pattern>" flag "i"`, which
 * holds where some string at the path matches the clause's own pattern, unanchored, blind to case,
 * dot stopping at a newline: ECMAScript under `iu`. A key with no string at the path matches
 * nothing, so it fails the clause under AND and never holds it under OR.
 *
 * @param path - The path.
 * @param pattern - The clause's pattern.
 * @returns The clause.
 */
const metaMatchClause = (path: string, pattern: string): Clause => ({
  label: `metadata.${path} ~ ${pattern}`,
  ne: false,
  oracle: (row) => {
    const at = row.metadata?.[path];
    const values = at === undefined ? [] : typeof at === "string" ? [at] : at;

    return values.some((value) => regex.as(pattern, "iu").test(value));
  },
  program: (rows, all) => {
    const list = all ? rows.metaMatchAll : rows.metaMatchAny;
    list.push({ clause: String(list.length), depth: 1n, path, pattern });
  },
  type: "meta",
});

/**
 * A `query=` beside a filter, required whatever the filter's junction (beyond-qti-2's
 * list-predicates.ts): tests' and stimuli' `regexSearchPredicate`, `lower(title COLLATE
 * "en_US.utf8") ~* q OR lower(identifier COLLATE "en_US.utf8") ~* q`, which ECMAScript reads as `q`
 * under `isu` over each lowered column; items' `substringSearchPredicate`, each lowered column
 * holding the lowered term as a substring, which the caller sends as the term's literal pattern,
 * each ASCII punctuation character escaped (grizzle reads a backslash before one as that
 * character). The store takes either as one required `~` clause of two rows sharing one clause
 * number, the identifier's and the title's, so a key fails it only where neither matches.
 *
 * @param kind - The list's kind.
 * @param q - The call's `query=`.
 * @returns The facet.
 */
const queryFacet = (kind: "item" | "test", q: string): Facet => {
  const pattern = kind === "item" ? q.replaceAll(regex("[!-/:-@\\[-`{-~]", "g"), "\\$&") : q;

  return {
    label: `query=${q}`,
    oracle: (row) =>
      [row.title, row.identifier].some((value) =>
        kind === "item"
          ? value.toLowerCase().includes(q.toLowerCase())
          : regex.as(q, "isu").test(value.toLowerCase()),
      ),
    relation: (rows) => {
      rows.matchAll.push(
        { clause: "query", field: "identifier", pattern },
        { clause: "query", field: "title", pattern },
      );
    },
  };
};

/**
 * Each text field's and metadata path's patterns of the pools: two a field, in another case than
 * the values they match, so two `~` clauses of one field under AND and under OR are two patterns.
 */
const textPatterns = {
  grade: ["^5$", "^0"],
  identifier: ["I[0-3]$", "[2-5]$"],
  owner: ["^AL", "B"],
  subject: ["^MATH", "a$"],
  title: ["I[45]$", "T[12]$"],
  type: ["CHOICE", "^T"],
} as const satisfies Record<TextField, readonly [string, string]>;
const metaPatterns = {
  level: ["^X[12]$", "1"],
  subject: ["^MATH", "L"],
  tags: ["^C$", "^B"],
} as const;

/**
 * The organizations of the largest `~` call TimeBack served (elpidio's tests list, 2026-12): 79
 * `metadata.orgId~'<uuid>'` clauses and one `metadata.authorId~'<uuid>'`, under OR, each pattern
 * an organization's UUID, matched unanchored. These are drawn in that shape, one hex prefix each.
 */
const orgIds = Array.from(
  { length: 79 },
  (_, k) => `${(0x1000_0000 + k * 0x2f1d_9b3).toString(16)}-f23c-402d-ab49-43b9ee30e915`,
);

/**
 * The items loaded beside the pools' eight to hold the organizations: more than the largest call's
 * clauses, so a pattern tested once per stored row would run more loops than the call has clauses
 * (the plan law below). The first holds every organization, each other two (several strings at one
 * path), every fifth an author, and every eleventh no `orgId` at all.
 */
const orgItemCount = 120;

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
 * A node of a plan EXPLAIN ANALYZE ran, as grizzle's `explainAnalyze` gives it: its type, the
 * relation it reads where it reads one, the loops it ran, and its children.
 */
interface RanNode {
  readonly actual: { readonly loops: number; readonly rows: number };
  readonly children: readonly RanNode[];
  readonly node: string;
  readonly on: { readonly kind: string; readonly relation?: string };
}

/**
 * Indices into the loaded documents, the pool's clauses as templates.
 */
const itemTemplates = [
  0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
] as const;
const testTemplates = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14] as const;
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

/**
 * The store a filtered list's cases read: the items, the organizations' items and the tests,
 * each loaded by its own publish as its facts state it, then analyzed.
 *
 * @param file - The file's database name.
 * @returns The reader's layer, the loaded rows and the clause pools the cases draw from.
 */
const filtersStore = (file: string) =>
  Effect.gen(function* storeOfFilters() {
    const { connection } = yield* fileConnections(file);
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
    const scan = gRuntime.DbLayer.make({
      ...connection,
      login: scanLogin,
      pool: { instances: 1, kind: "kept" },
    });
    const items: Row[] = Array.from({ length: 8 }, (_, k) => ({
      createdAt: epoch + BigInt(((k * 3) % 8) * 1000) * 1000n,
      identifier: `${run}-i${String(k)}`,
      kind: "item",
      live: k !== 7,
      modes: { navigation: [], submission: [] },
      refs: [],
      title: k % 4 === 1 ? `${run} Essay ${String(k)}` : `${run}-i${String(k)}`,
      type: ["choice", "text-entry", "unknown", "choice"][k % 4] ?? "unknown",
      updatedAt: epoch + BigInt(((k * 5) % 8) * 1000) * 1000n + 500_000n,
      ...(k % 3 === 0 ? { owner: "alice" } : k % 3 === 1 ? { owner: "bob" } : {}),
      ...(k % 2 === 0 || k === 7
        ? { metadata: { level: `x${String(k % 3)}`, tags: k % 4 === 0 ? ["a", "b"] : ["c"] } }
        : {}),
      ...(k % 4 === 0 ? { prompt: "Find the Value" } : {}),
    }));
    for (let j = 0; j < orgItemCount; j += 1) {
      const orgRow = ((): Row => {
        const orgs =
          j === 0
            ? orgIds
            : [orgIds[j % orgIds.length] ?? "", orgIds[(j * 7 + 3) % orgIds.length] ?? ""];

        return {
          createdAt: epoch + BigInt(20_000 + j) * 1000n,
          identifier: `${run}-o${String(j).padStart(3, "0")}`,
          kind: "item",
          live: true,
          modes: { navigation: [], submission: [] },
          refs: [],
          title: `${run}-o${String(j).padStart(3, "0")}`,
          type: "choice",
          updatedAt: epoch + BigInt(20_000 + j) * 1000n + 500_000n,
          ...(j % 11 === 10
            ? { metadata: { level: "x9" } }
            : {
                metadata: {
                  orgId: orgs,
                  ...(j % 5 === 0 ? { authorId: `author-${String(j)}` } : {}),
                },
              }),
        };
      })();
      items.push(orgRow);
    }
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
        title: `${run} Language Arts Review`,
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
                    toolsFactsOf({ identifier: row.identifier, kind: "test", seq: 0n }, testTools),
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
      matchClause("identifier", (row) => row.identifier, textPatterns.identifier[0]),
      matchClause("identifier", (row) => row.identifier, textPatterns.identifier[1]),
      matchClause("owner", (row) => row.owner, textPatterns.owner[0]),
      matchClause("type", (row) => row.type, textPatterns.type[0]),
      metaMatchClause("level", metaPatterns.level[0]),
      metaMatchClause("tags", metaPatterns.tags[0]),
      metaMatchClause("tags", metaPatterns.tags[1]),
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
      matchClause("subject", (row) => row.subject, textPatterns.subject[0]),
      matchClause("subject", (row) => row.subject, textPatterns.subject[1]),
      matchClause("grade", (row) => row.grade, textPatterns.grade[0]),
      matchClause("owner", (row) => row.owner, textPatterns.owner[1]),
      metaMatchClause("subject", metaPatterns.subject[0]),
      metaMatchClause("subject", metaPatterns.subject[1]),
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

    return { itemFacets, itemPool, items, loadedRows, reader, scan, testFacets, testPool, tests };
  });

describe("a filtered list", () => {
  it.live(
    "lists and counts exactly the live keys upstream's WHERE clause keeps, under each junction and facet",
    (ctx) =>
      Effect.gen(function* filters() {
        const {
          itemFacets,
          itemPool,
          items,
          loadedRows,
          reader,
          scan,
          testFacets,
          testPool,
          tests,
        } = yield* filtersStore("filters");

        yield* Effect.provide(
          Effect.gen(function* read() {
            const db = yield* gRuntime.Db.open(readerLogin.roles.reader, {});
            const scanDb = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const [toolsReply] = [
              ...(yield* db.workload.testReplyOf.once({
                facts: {},
                params: { identifier: tests[0]?.identifier ?? "" },
              })),
            ];
            assert.deepStrictEqual(
              Object.fromEntries((toolsReply?.tools ?? []).map((one) => [one.tool, one.enabled])),
              testTools,
              "a test's toolsEnabled, loaded through toolsFactsOf as the driver loads it, served back whole",
            );
            const listWindow = 2 * (items.length + tests.length);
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
                scanDb.workload.filterIdentifierAsc.once({
                  facts: {},
                  params,
                  window: { anchor: { kind: "start" }, size: listWindow },
                }),
                scanDb.workload.filterCountOf.once({ facts: {}, params }),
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
                scanDb.workload.filterOwnerIdentifierAsc.once({
                  facts: {},
                  params,
                  window: { anchor: { kind: "start" }, size: 100 },
                }),
                scanDb.workload.filterOwnerCountOf.once({ facts: {}, params }),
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
                    scanDb.workload.filterItemFacetIdentifierAsc.once({
                      facts: {},
                      params,
                      window,
                    }),
                    scanDb.workload.filterItemFacetCountOf.once({ facts: {}, params }),
                  ])
                : Effect.all([
                    scanDb.workload.filterFacetIdentifierAsc.once({ facts: {}, params, window }),
                    scanDb.workload.filterFacetCountOf.once({ facts: {}, params }),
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
                      (junction === "AND" || clauses.length === 0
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
            const junctions = ["AND", "OR"] as const;
            const metaPaths = [
              { kind: "item", path: "level" },
              { kind: "item", path: "tags" },
              { kind: "test", path: "subject" },
            ] as const;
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
              ...textFieldNames.flatMap((field) =>
                textFields[field].kinds.flatMap((kind) =>
                  junctions.map((junction) => ({ field, junction, kind, shape: "match" }) as const),
                ),
              ),
              ...metaPaths.flatMap(({ kind, path }) =>
                junctions.map(
                  (junction) => ({ junction, kind, path, shape: "metaMatch" }) as const,
                ),
              ),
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
                  box: "every value of ListTextField on each kind it filters, ListTimeField and ListOp with !=, each alone; every facet of the filters; every value of ListFacet; ~ on every ListTextField on each kind it filters and on metadata paths, under each junction",
                  caseHang: Duration.minutes(1),
                  coverage: requiredInSpace<
                    "facet" | "list" | "match" | "metaMatch" | "text" | "time"
                  >(["facet", "list", "match", "metaMatch", "text", "time"]),
                  generator: (source) => source.draw(element([firstCase, ...moreCases])),
                  literal: (one) =>
                    one.shape === "text" || one.shape === "time"
                      ? `${one.shape} ${one.field} ${one.op}`
                      : one.shape === "facet"
                        ? `facet ${one.kind} ${one.facet.label}`
                        : one.shape === "match"
                          ? `${one.kind} ${one.field} ~ under ${one.junction}`
                          : one.shape === "metaMatch"
                            ? `${one.kind} metadata.${one.path} ~ under ${one.junction}`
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
                    } else if (one.shape === "match") {
                      yield* caseOf(
                        one.kind,
                        one.junction,
                        [
                          matchClause(
                            one.field,
                            textFields[one.field].column,
                            textPatterns[one.field][0],
                          ),
                        ],
                        noFacet,
                        quiet,
                      );
                    } else if (one.shape === "metaMatch") {
                      yield* caseOf(
                        one.kind,
                        one.junction,
                        [metaMatchClause(one.path, metaPatterns[one.path][0])],
                        noFacet,
                        quiet,
                      );
                    } else {
                      const { keeps, kind, value } = listFacets[one.facet];
                      const [counted] = [
                        ...(yield* scanDb.workload.facetCountOf.once({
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

            /**
             * The sources grizzle's pattern grammar refuses at e09f6a89 (its ARE grammar admits
             * `\\s`, a lookahead and a POSIX class, as PostgreSQL's en_US regex does): an
             * unbalanced group and a backreference.
             */
            const refusedSources = ["(", "(a)\\1"] as const;
            yield* searched(
              ctx,
              exhaust(
                {
                  box: "sources grizzle's grammar refuses at e09f6a89 (an unbalanced group, a backreference) as the second clause's pattern of each `~` list",
                  caseHang: Duration.minutes(1),
                  coverage: requiredInSpace<
                    "matchAll" | "matchAny" | "metaMatchAll" | "metaMatchAny"
                  >(["matchAll", "matchAny", "metaMatchAll", "metaMatchAny"]),
                  generator: (source) => ({
                    list: source.draw(
                      element(["matchAll", "matchAny", "metaMatchAll", "metaMatchAny"] as const),
                    ),
                    source: source.draw(element(refusedSources)),
                  }),
                  literal: Formatter.format,
                  oracle: {
                    kind: "specification",
                    name: "grizzle's pattern grammar (docs/reads-and-writes.md, a relation parameter of patterns): refused before any SQL, the call's input error naming the first refused row",
                  },
                  suite: "timeback/filters/refused",
                },
                ({ list, source }, c) =>
                  Effect.gen(function* oneRefusal() {
                    c.note(list);
                    const rows = noRows();
                    const clauses =
                      list === "matchAll" || list === "matchAny"
                        ? [
                            matchClause("identifier", (row) => row.identifier, "i"),
                            matchClause("identifier", (row) => row.identifier, source),
                          ]
                        : [metaMatchClause("level", "x"), metaMatchClause("level", source)];
                    for (const clause of clauses) {
                      clause.program(rows, list === "matchAll" || list === "metaMatchAll");
                    }
                    const params = { ...rows, kind: "item" } as const;
                    const param = `${list}[1].pattern`;
                    const failures = [
                      yield* Effect.flip(scanDb.workload.filterCountOf.once({ facts: {}, params })),
                      yield* Effect.flip(
                        scanDb.workload.filterIdentifierAsc.once({
                          facts: {},
                          params,
                          window: { anchor: { kind: "start" }, size: 10 },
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
                        { param, refusal: "construct", tag: "input" },
                        { param, refusal: "construct", tag: "input" },
                      ],
                      `${param} /${source}/: refused as the call's input, naming it, by the count and the listing`,
                    );
                  }),
              ),
            );

            const [org0, org1, org3] = [orgIds[0] ?? "", orgIds[1] ?? "", orgIds[3] ?? ""];
            const org3Pair = orgIds[(3 * 7 + 3) % orgIds.length] ?? "";
            const orgClauses = orgIds.map((org) => metaMatchClause("orgId", org));
            const patternCases: readonly {
              readonly clauses: readonly Clause[];
              readonly junction: "AND" | "OR";
              readonly kind: "item" | "test";
            }[] = [
              ...(["AND", "OR"] as const).flatMap((junction) => [
                {
                  clauses: textPatterns.identifier.map((pattern) =>
                    matchClause("identifier", (row) => row.identifier, pattern),
                  ),
                  junction,
                  kind: "item" as const,
                },
                {
                  clauses: textPatterns.title.map((pattern) =>
                    matchClause("title", (row) => row.title, pattern),
                  ),
                  junction,
                  kind: "test" as const,
                },
                {
                  clauses: [org3, org3Pair].map((org) => metaMatchClause("orgId", org)),
                  junction,
                  kind: "item" as const,
                },
                {
                  clauses: [org0, org1].map((org) => metaMatchClause("orgId", org)),
                  junction,
                  kind: "item" as const,
                },
                {
                  clauses: [metaMatchClause("tags", "^A$"), metaMatchClause("tags", "^B$")],
                  junction,
                  kind: "item" as const,
                },
                {
                  clauses: [metaMatchClause("orgId", ".")],
                  junction,
                  kind: "item" as const,
                },
                {
                  clauses: [
                    matchClause("identifier", (row) => row.identifier, "-o0"),
                    metaMatchClause("orgId", org1),
                  ],
                  junction,
                  kind: "item" as const,
                },
                { clauses: [], junction, kind: "item" as const },
                { clauses: orgClauses, junction, kind: "item" as const },
              ]),
              {
                clauses: [...orgClauses, metaMatchClause("authorId", "author-1")],
                junction: "OR",
                kind: "item",
              },
            ];
            const [firstPattern, ...morePatterns] = patternCases.map((_, place) => place);
            if (firstPattern === undefined) {
              return yield* Effect.die(new Error("the pattern cases hold cases"));
            }
            yield* searched(
              ctx,
              exhaust(
                {
                  box: "two patterns of one text field and of one metadata path, several strings at one path, a path some keys lack, a text clause beside a metadata one, no clause, and the largest call's 79 organizations (and its author under OR), each under each junction",
                  caseHang: Duration.minutes(1),
                  coverage: requiredInSpace<Situation>(["and", "or"]),
                  generator: (source) => source.draw(element([firstPattern, ...morePatterns])),
                  literal: Formatter.format,
                  oracle: {
                    kind: "second-implementation",
                    name: "ECMAScript's RegExp under each clause's flags over the loaded strings, per clause, combined under the junction",
                  },
                  suite: "timeback/filters/patterns",
                },
                (place, c) => {
                  const one = patternCases[place] ?? { clauses: [], junction: "AND", kind: "item" };

                  return caseOf(one.kind, one.junction, one.clauses, noFacet, (situation) =>
                    c.note(situation),
                  );
                },
              ),
            );

            /**
             * `query=` beside each filter shape TimeBack's recorded calls send it with (the QTI
             * service's GRADE census: tests' `createdAt<` and `createdAt<=`, items' `type=`,
             * tests' `metadata.subject~`, alone), and beside an `owner=` driver, two clauses under
             * each junction, and a query matching by title alone, by identifier alone, by both and
             * by neither.
             */
            const queryCases: readonly {
              readonly clauses: readonly Clause[];
              readonly junction: "AND" | "OR";
              readonly kind: "item" | "test";
              readonly q: string;
            }[] = [
              ...(["essay", "-I0", "-i1", "^_test-", "Y 5", "i."] as const).flatMap((q) => [
                {
                  clauses: [textClause("type", (row) => row.type, "eq", "choice", "choice")],
                  junction: "AND" as const,
                  kind: "item" as const,
                  q,
                },
                { clauses: [], junction: "AND" as const, kind: "item" as const, q },
                {
                  clauses: [textClause("owner", (row) => row.owner, "eq", "alice", "alice")],
                  junction: "AND" as const,
                  kind: "item" as const,
                  q,
                },
              ]),
              ...(["AND", "OR"] as const).map((junction) => ({
                clauses: [
                  textClause("type", (row) => row.type, "eq", "unknown", "unknown"),
                  timeClause("updatedAt", "gt", epoch + 4_000_000n),
                ],
                junction,
                kind: "item" as const,
                q: "ESSAY",
              })),
              ...(["language", "-T[0-2]$", "^_test-"] as const).flatMap((q) => [
                {
                  clauses: [timeClause("createdAt", "lt", epoch + 10_500_000n)],
                  junction: "AND" as const,
                  kind: "test" as const,
                  q,
                },
                {
                  clauses: [timeClause("createdAt", "le", epoch + 11_000_000n)],
                  junction: "AND" as const,
                  kind: "test" as const,
                  q,
                },
                {
                  clauses: [metaMatchClause("subject", "Math")],
                  junction: "AND" as const,
                  kind: "test" as const,
                  q,
                },
              ]),
              ...(["AND", "OR"] as const).map((junction) => ({
                clauses: [
                  metaMatchClause("subject", "ela"),
                  timeClause("createdAt", "lt", epoch + 9_600_000n),
                ],
                junction,
                kind: "test" as const,
                q: "language|-t2",
              })),
            ];
            const [firstQuery, ...moreQueries] = queryCases.map((_, place) => place);
            if (firstQuery === undefined) {
              return yield* Effect.die(new Error("the query cases hold cases"));
            }
            yield* searched(
              ctx,
              exhaust(
                {
                  box: "query= beside the recorded calls' filter shapes (tests' createdAt< and createdAt<=, items' type=, tests' metadata.subject~, none) and beside an owner= driver, two clauses under each junction, a query matching by title alone, by identifier alone, by both and by neither",
                  caseHang: Duration.minutes(1),
                  coverage: requiredInSpace<Situation>(["and", "or", "a facet"]),
                  generator: (source) => source.draw(element([firstQuery, ...moreQueries])),
                  literal: Formatter.format,
                  oracle: {
                    kind: "specification",
                    name: "upstream's regexSearchPredicate (tests) and substringSearchPredicate (items) of beyond-qti-2's list-predicates.ts over the loaded rows, required beside the filter's WHERE clause",
                  },
                  suite: "timeback/filters/query",
                },
                (place, c) => {
                  const one = queryCases[place] ?? {
                    clauses: [],
                    junction: "AND",
                    kind: "item",
                    q: "",
                  };

                  return caseOf(
                    one.kind,
                    one.junction,
                    one.clauses,
                    queryFacet(one.kind, one.q),
                    (situation) => c.note(situation),
                  );
                },
              ),
            );

            /**
             * The plan law of the largest call, as grizzle e09f6a89 proves it ("a list of patterns
             * read per key is tested at the key, against the key's own column"): run by EXPLAIN
             * ANALYZE, every node that reads `MetadataString` runs at most once per key a member
             * reads and clause row, so a page's runs at most (keys walked until its window's rows
             * pass) × (clauses), the walk's rows the page's keys and the misses before them, and a
             * count's at most (the kind's live keys) × (clauses). The per-key test is what lets a
             * page stop at its window (upstream's page 0 in 31 ms), never the kind's strings read
             * whole. grizzle's E (due 12-12 ~20:00Z, an F-follow) tightens the count's: one range
             * read a distinct (kind, depth, path) prefix of the clause rows, its regex tests the
             * sum over the rows of the strings at each row's prefix; the commit that pins E
             * restates it so.
             */
            const nodesOfPlan = (plan: RanNode): readonly RanNode[] => [
              plan,
              ...plan.children.flatMap((child) => nodesOfPlan(child)),
            ];
            const lawAnd = { clauses: orgClauses, junction: "AND" as const };
            const lawOr = {
              clauses: [...orgClauses, metaMatchClause("authorId", "author-1")],
              junction: "OR" as const,
            };
            yield* searched(
              ctx,
              exhaust(
                {
                  box: "the largest call's 79 organizations under AND, and with its author under OR, by every filtered member",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<"AND" | "OR">(["AND", "OR"]),
                  generator: (source) => source.draw(element([lawAnd, lawOr])),
                  literal: (one) => `${one.junction} of ${String(one.clauses.length)}`,
                  oracle: {
                    kind: "postgresql",
                    name: "EXPLAIN ANALYZE of each member's statement: each node reading MetadataString runs at most once per key read and clause row (grizzle e09f6a89's per-key test)",
                  },
                  suite: "timeback/filters/pattern-law",
                },
                ({ clauses, junction }, c) =>
                  Effect.gen(function* lawCase() {
                    c.note(junction);
                    const rows = noRows();
                    for (const clause of clauses) {
                      clause.program(rows, junction === "AND");
                    }
                    const params = { ...rows, kind: "item" } as const;
                    const window = { anchor: { kind: "start" }, size: listWindow } as const;
                    const explained = [
                      {
                        member: "filterCountOf",
                        ran: yield* scanDb.workload.filterCountOf.explainAnalyze({
                          facts: {},
                          params,
                        }),
                      },
                      ...(yield* Effect.forEach(
                        [
                          "filterCreatedAtAsc",
                          "filterCreatedAtDesc",
                          "filterIdentifierAsc",
                          "filterIdentifierDesc",
                          "filterTitleAsc",
                          "filterTitleDesc",
                          "filterUpdatedAtAsc",
                          "filterUpdatedAtDesc",
                        ] as const,
                        (member) =>
                          Effect.map(
                            scanDb.workload[member].explainAnalyze({ facts: {}, params, window }),
                            (ran) => ({ member, ran }),
                          ),
                      )),
                    ];
                    const matching = explained.flatMap(({ member, ran }) => {
                      const nodes = nodesOfPlan(ran.plan);
                      const walked = nodes
                        .filter((node) => node.on.relation === "LiveEntry")
                        .reduce(
                          (most, node) =>
                            Math.max(most, Math.ceil(node.actual.rows * node.actual.loops)),
                          0,
                        );
                      const keys =
                        member === "filterCountOf"
                          ? items.filter((row) => row.live).length
                          : walked;

                      return nodes
                        .filter((node) => node.on.relation === "MetadataString")
                        .map((node) => ({
                          bound: keys * clauses.length,
                          loops: node.actual.loops,
                          member,
                          node: node.node,
                        }));
                    });
                    yield* Console.log(
                      `filter ~ plan law, ${junction} of ${String(clauses.length)}: ${JSON.stringify(matching)}`,
                    );
                    assert.ok(matching.length > 0, "each member reads MetadataString");
                    assert.deepStrictEqual(
                      matching.filter((one) => one.loops > one.bound),
                      [],
                      `${junction} of ${String(clauses.length)} \`~\` clauses over ${String(orgItemCount)} keys: each node reading the matched strings runs at most once per key read and clause row`,
                    );
                  }),
              ),
            );
          }),
          Layer.merge(reader, scan),
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
  it.live.fails(
    "reads LiveEntry once a key and once a clause beside an owner ~ and a metadata ~ clause, no scan (known red: grizzle e09f6a89's per-key ~ test re-reads the key's own LiveEntry row, 386 reads against 385; grizzle PERKEY-BOUND part 2, ~19:00Z 12-12, car P its witness, turns it green)",
    () =>
      Effect.gen(function* budgetCase() {
        const { items, reader, scan } = yield* filtersStore("filters_budget");

        yield* Effect.provide(
          Effect.gen(function* read() {
            const scanDb = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const budgetRows = noRows();
            matchClause("owner", (row) => row.owner, textPatterns.owner[0]).program(
              budgetRows,
              true,
            );
            metaMatchClause("level", metaPatterns.level[0]).program(budgetRows, true);
            const budgetParams = { ...budgetRows, kind: "item" } as const;
            const measured = [
              {
                measure: yield* scanDb.workload.filterIdentifierAsc.measure({
                  facts: {},
                  params: budgetParams,
                  window: { anchor: { kind: "start" }, size: 3 },
                }),
                member: "filterIdentifierAsc",
              },
              {
                measure: yield* scanDb.workload.filterCountOf.measure({
                  facts: {},
                  params: budgetParams,
                }),
                member: "filterCountOf",
              },
            ];
            const liveItems = items.filter((row) => row.live).length;
            const budgetClauses = budgetRows.matchAll.length + budgetRows.metaMatchAll.length;
            const budgetPage = 3;
            const budget = liveItems + budgetPage + 1 + budgetClauses * liveItems;
            const reads = measured.flatMap(({ measure, member }) =>
              measure.tables.map((table) => ({
                member,
                rows:
                  table.scanned +
                  table.fetched +
                  table.indexes.reduce((sum, index) => sum + index.entries, 0),
                scans: table.scans,
                searches: table.indexes.reduce((sum, index) => sum + index.searches, 0),
                table: table.table,
              })),
            );
            assert.deepStrictEqual(
              measured.map(({ measure }) => measure.tables.length <= 1 + budgetClauses),
              measured.map(() => true),
              `each call reads LiveEntry and the one fact relation of each clause, no other: ${JSON.stringify(reads)}`,
            );
            yield* Console.log(`filter ~ budget ${String(budget)}: ${JSON.stringify(reads)}`);
            assert.deepStrictEqual(
              reads.filter(
                (one) => one.scans > 0 || one.searches > budget || one.rows > 2 * budget,
              ),
              [],
              `an owner ~ and a metadata ~ clause, each required: each relation read by index alone, no scan, the kind's live keys read once and once a clause (descents within live + page + 1 + clauses x live = ${String(budget)}, rows within twice that), `,
            );
          }),
          Layer.merge(reader, scan),
          { local: true },
        );
      }).pipe(bounded, Effect.scoped, Effect.provide(NodeServices.layer)),
  );
  it.live(
    "drives an item's subject= beside type= from the item facet's tests, type= tested a key, never the type's keys",
    (ctx) =>
      Effect.gen(function* itemFacetBesideType() {
        const { items, scan, tests } = yield* filtersStore("filters_item_type");
        const all = [...items, ...tests];
        const choice = items.filter((row) => row.live && row.type === "choice").length;
        const heldBy = (row: Row, facet: "grade" | "subject", value: string) =>
          all.some(
            (test) =>
              test.kind === "test" &&
              test.live &&
              test[facet] === value &&
              test.refs.includes(row.identifier),
          );
        const facetTests = tests.filter((test) => test.live && test.subject === "Math");
        const refs = facetTests.reduce((sum, test) => sum + test.refs.length, 0);
        const reached = new Set(facetTests.flatMap((test) => test.refs)).size;
        const wideReads = (plan: gRuntime.ExecutedPlan, bound: number) =>
          nodesOf(plan)
            .filter(
              (node) =>
                node.actual.loops > 0 &&
                (node.on.kind === "relation" || node.on.kind === "index") &&
                (node.node === "Seq Scan" || node.actual.rows * node.actual.loops > 2 * bound),
            )
            .map((node) => ({ node: node.node, on: node.on, rows: node.actual.rows }));

        yield* Effect.provide(
          Effect.gen(function* read() {
            const scanDb = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const window = { anchor: { kind: "start" }, size: items.length } as const;

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "an item's subject=Math beside type=choice, with and without grade=5, the page, the general walk, the count and the reads",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<
                    "subject beside type" | "subject and grade beside type"
                  >(["subject beside type", "subject and grade beside type"]),
                  generator: (source) => ({ grade: source.draw(element(["", "5"] as const)) }),
                  literal: Formatter.format,
                  oracle: {
                    kind: "second-implementation",
                    name: "the loaded rows: each live choice item some live Math test names (and some live grade-5 test), and the general walk filter* sent the same clauses",
                  },
                  suite: "timeback/filters/item-facet-beside-type",
                },
                ({ grade }, c) =>
                  Effect.gen(function* oneCase() {
                    c.note(grade === "" ? "subject beside type" : "subject and grade beside type");
                    const rows = noRows();
                    rows.textAll.push({ field: "type", op: "eq", value: "choice" });
                    if (grade !== "") {
                      rows.itemFacets.push({ facet: "grade", value: grade });
                    }
                    const params = {
                      ...rows,
                      facet: "subject",
                      kind: "item",
                      value: "Math",
                    } as const;
                    const expected = items
                      .filter(
                        (row) =>
                          row.live &&
                          row.type === "choice" &&
                          heldBy(row, "subject", "Math") &&
                          (grade === "" || heldBy(row, "grade", grade)),
                      )
                      .map((row) => row.identifier);
                    const walkRows = noRows();
                    walkRows.textAll.push({ field: "type", op: "eq", value: "choice" });
                    for (const facet of rows.itemFacets) {
                      walkRows.itemFacets.push(facet);
                    }
                    walkRows.itemFacets.push({ facet: "subject", value: "Math" });
                    const listed = [
                      ...(yield* scanDb.workload.filterItemFacetIdentifierAsc.once({
                        facts: {},
                        params,
                        window,
                      })),
                    ].map((row) => row.identifier);
                    assertThat(listed, setOf(expected), "the keys listed");
                    const walked = [
                      ...(yield* scanDb.workload.filterIdentifierAsc.once({
                        facts: {},
                        params: { ...walkRows, kind: "item" },
                        window,
                      })),
                    ].map((row) => row.identifier);
                    assert.deepStrictEqual(
                      listed,
                      walked,
                      "the general walk lists the same keys in the same order",
                    );
                    const [counted] = [
                      ...(yield* scanDb.workload.filterItemFacetCountOf.once({
                        facts: {},
                        params,
                      })),
                    ];
                    assert.strictEqual(counted?.found ?? 0n, BigInt(expected.length), "the count");
                    const bound =
                      1 + facetTests.length + refs + reached * (2 + (grade === "" ? 1 : 2));
                    assert.isAbove(
                      choice,
                      2 * bound,
                      `the type's ${String(choice)} live keys exceed the bound, so a read of them fails it`,
                    );
                    assert.deepStrictEqual(
                      wideReads(
                        (yield* scanDb.workload.filterItemFacetIdentifierAsc.explainAnalyze({
                          facts: {},
                          params,
                          window,
                        })).plan,
                        bound,
                      ),
                      [],
                      "the page: driven from the item facet's tests, type= tested a key, no read of the type's keys",
                    );
                    assert.deepStrictEqual(
                      wideReads(
                        (yield* scanDb.workload.filterItemFacetCountOf.explainAnalyze({
                          facts: {},
                          params,
                        })).plan,
                        bound,
                      ),
                      [],
                      "the count: driven from the item facet's tests, type= tested a key, no read of the type's keys",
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
    "tests a facet-driven filter's title~ and query= on the walked facet row, never a probe of LiveEntry",
    (ctx) =>
      Effect.gen(function* facetRowText() {
        const { items, scan } = yield* filtersStore("filters_facet_row");
        const window = { anchor: { kind: "start" }, size: items.length } as const;
        const choices = items.filter((row) => row.live && row.type === "choice");
        const entryReads = (plan: gRuntime.ExecutedPlan) =>
          nodesOf(plan)
            .filter(
              (node) =>
                node.actual.loops > 0 &&
                (node.node === "Seq Scan" ||
                  (node.on.kind === "index" && node.on.index.name.includes("live_entry"))),
            )
            .map((node) => ({ loops: node.actual.loops, node: node.node, on: node.on }));

        yield* Effect.provide(
          Effect.gen(function* read() {
            const scanDb = yield* gRuntime.Db.open(scanLogin.roles.scan, {});

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "type=choice beside a title~ or a query=, each pattern, the page, the count and the reads",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<"a title~" | "a query=">(["a title~", "a query="]),
                  generator: (source) => ({
                    pattern: source.draw(
                      element(["o0", "-o0[0-4]", "Essay", "^nothing$"] as const),
                    ),
                    query: source.draw(element([false, true] as const)),
                  }),
                  literal: Formatter.format,
                  oracle: {
                    kind: "second-implementation",
                    name: "the loaded rows: each live choice item whose title (or, for a query=, its identifier) matches the pattern under isu",
                  },
                  suite: "timeback/filters/facet-row-text",
                },
                ({ pattern, query }, c) =>
                  Effect.gen(function* oneCase() {
                    c.note(query ? "a query=" : "a title~");
                    const rows = noRows();
                    rows.matchAll.push({ clause: "0", field: "title", pattern });
                    if (query) {
                      rows.matchAll.push({ clause: "0", field: "identifier", pattern });
                    }
                    const params = {
                      ...rows,
                      facet: "type",
                      kind: "item",
                      value: "choice",
                    } as const;
                    const matchesText = (text: string) => regex.as(pattern, "isu").test(text);
                    const expected = choices
                      .filter(
                        (row) =>
                          matchesText(folded(row.title)) || (query && matchesText(row.identifier)),
                      )
                      .map((row) => row.identifier);
                    const listed = [
                      ...(yield* scanDb.workload.filterFacetIdentifierAsc.once({
                        facts: {},
                        params,
                        window,
                      })),
                    ].map((row) => row.identifier);
                    assertThat(listed, setOf(expected), "the keys listed");
                    const [counted] = [
                      ...(yield* scanDb.workload.filterFacetCountOf.once({ facts: {}, params })),
                    ];
                    assert.strictEqual(counted?.found ?? 0n, BigInt(expected.length), "the count");
                    assert.deepStrictEqual(
                      entryReads(
                        (yield* scanDb.workload.filterFacetIdentifierAsc.explainAnalyze({
                          facts: {},
                          params,
                          window,
                        })).plan,
                      ),
                      [],
                      "the page: the walked facet row tested, no LiveEntry read and no scan",
                    );
                    assert.deepStrictEqual(
                      entryReads(
                        (yield* scanDb.workload.filterFacetCountOf.explainAnalyze({
                          facts: {},
                          params,
                        })).plan,
                      ),
                      [],
                      "the count: the walked facet row tested, no LiveEntry read and no scan",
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
});
