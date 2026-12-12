/**
 * The filter of an items' `search=` clause (`filterPrompt*` of `#timeback/filters.ts`, lane
 * FILTER-F, c10): TimeBack's `lower(body->>'qti-prompt-text') LIKE '%' || term || '%'`, its term's
 * `%`, `_` and `\` escaped, so a substring of the folded prompt, never a pattern. Its pages list,
 * in each sort, and its count counts, exactly the live items whose folded prompt holds the folded
 * term (an oracle over the loaded rows: `folded(prompt).includes(folded(term))`) that pass every
 * other clause sent: never an item without a prompt, never a withdrawn item, and never an item a
 * `%` or `_` of the term would match as a pattern but not as text.
 *
 * The bound, from first principles: a substring of a text no index key orders is found only by
 * reading every text, so the driver reads `VersionPrompt` once, whole, O(|VersionPrompt|), the
 * order of upstream's sequential scan of its items, then probes `LiveEntry` once per match at the
 * match's own version and sorts the m live matches, O(m log m). So a page and a count read
 * `VersionPrompt` in one pass and no other table sequentially, each other read held to the m
 * matches: `1 + m · (1 + c)` probes, c a key's probes for the clauses sent, each match's
 * `LiveEntry` row by its `(kind, identifier)` key, O(m log n), never a hash join that reads
 * `LiveEntry` whole (SEARCH-EQ's raw bounds on the full store: a top-N page 1.0–5.4 s by that hash
 * join, about 1–2 s by a keyed probe a match), and never the kind's keys in page order testing each
 * key's prompt.
 *
 * @module
 */
import { randomBytes } from "node:crypto";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";
import { fileConnections } from "@qti-pie/pantry/test/file-database.ts";
import { Duration, Effect, Formatter } from "effect";
import loaderLogin from "#migrations/qti/served/timeback_loader_app.ts";
import scanLogin from "#migrations/qti/served/timeback_scan_app.ts";
import { folded } from "#timeback/fold.ts";
import { publishedOf } from "#timeback/sla/documents.ts";
import {
  analyzed,
  documentTime,
  itemsInputOf,
  laterChangeOf,
  nodesOf,
  orderedOf,
  sorts,
} from "#timeback/test/driven.ts";

/**
 * The live items the store holds besides the prompted ones, a third of them with a prompt of their
 * own that holds no term a case sends: many against the few a term matches.
 */
const otherCount = 3000;

/**
 * The prompts the cases search, each held by one item: a word in another case, a dotted capital
 * I whose fold lengthens (`İ` to `i̇`), a `%`, a `_` and a `\` held as text, and texts a term's `%`
 * or `_` would match as a LIKE pattern but not as text; and the shapes of TimeBack's recorded
 * `search=` terms (SEARCH-EQ's 620 terms, `merge/search-eq-terms.tsv`): a TeX command's backslash,
 * U+2212 and `³`, an identifier's underscores, and a phrase across a space.
 */
const prompts = [
  "Look at the PICTURE below.",
  "Which picture shows 3 apples?",
  "Describe the picture of İstanbul.",
  "What is 50% of 10?",
  "What is 50 of 10?",
  "Name the file a_b.txt",
  "Name the file axb.txt",
  "Escape a back\\slash here",
  "Count the dots.",
  "Solve $3 \\cdot 4$ and $x \\le 2$.",
  "Compute 9 − 4 in ft³.",
  "Read mobymax_reading_415 aloud.",
  "Read mobymaxxreading_415 aloud.",
] as const;

/**
 * The terms the cases send, as a caller writes them: each folded before it is sent, as the general
 * family's `prompts` clause's term is.
 */
const terms = [
  "picture",
  "PICTURE",
  "i̇stanbul",
  "İstanbul",
  "50%",
  "a_b",
  "back\\slash",
  "dots.",
  "no prompt holds this",
  "\\cdot",
  "−",
  "ft³",
  "mobymax_reading_4",
  "read mobymax",
] as const;

/**
 * The first microsecond of the loaded times, a millisecond's, and the `updatedAt>=` bound a case
 * may send beside the term.
 */
const epoch = 1_700_000_000_000_000n;
const millisecond = 1000n;
const since = epoch + 5n * 1000n * millisecond;

/**
 * A loaded item as the cases read it.
 */
interface Row {
  readonly createdAt: bigint;
  readonly identifier: string;
  readonly ordinal: number;
  readonly prompt?: string;
  readonly title: string;
  readonly updatedAt: bigint;
}

/**
 * The clauses a case may send besides its driving term, each with the loaded rows it keeps: none;
 * an `updatedAt>=` clause; a `title~` clause; a `query=` (the identifier's and the title's `~`
 * rows of one clause number, either holding); and a second `search=` term, which the general
 * family's `prompts` clause tests at the key. Each states the probes of a key it costs (`reads`):
 * a time clause one, a `~` row two, a prompt term one, and the composition point's probe besides
 * whenever any clause is sent.
 */
const besideOptions = [
  { keeps: () => true, name: "the term alone", params: {}, reads: 0 },
  {
    keeps: (row: Row) => row.updatedAt >= since,
    name: "a clause besides the term",
    params: { timeAll: [{ field: "updatedAt", op: "ge", value: documentTime(since) }] },
    reads: 1,
  },
  {
    keeps: (row: Row) => regex.as("[0-9]1", "isu").test(row.title),
    name: "a ~ clause besides the term",
    params: { matchAll: [{ clause: "0", field: "title", pattern: "[0-9]1" }] },
    reads: 2,
  },
  {
    keeps: (row: Row) =>
      regex.as("-0[0-4]", "isu").test(row.identifier) || regex.as("-0[0-4]", "isu").test(row.title),
    name: "a query= besides the term",
    params: {
      matchAll: [
        { clause: "0", field: "identifier", pattern: "-0[0-4]" },
        { clause: "0", field: "title", pattern: "-0[0-4]" },
      ],
    },
    reads: 4,
  },
  {
    keeps: (row: Row) => row.prompt !== undefined && folded(row.prompt).includes("the"),
    name: "a second search= term besides",
    params: { prompts: [{ term: "the" }] },
    reads: 1,
  },
] as const;

/**
 * What a case reaches.
 */
type Situation =
  | "a term many items hold"
  | "a term one item holds"
  | "a term no item holds"
  | "a term whose fold differs from it"
  | "a term with a LIKE metacharacter"
  | "a withdrawn item of the term"
  | "a clause besides the term"
  | "a ~ clause besides the term"
  | "a query= besides the term"
  | "a second search= term besides"
  | "the term alone";

describe("a filter of an items' search= clause", () => {
  it.live(
    "lists and counts the live items whose folded prompt holds the term, one pass, never a walk",
    (ctx) =>
      Effect.gen(function* promptFilter() {
        const { connection, database } = yield* fileConnections("filter_prompt");
        const run = `d${randomBytes(4).toString("hex")}`;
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
        const template = yield* publishedOf(`${run}-template`, {
          bytes: 0,
          kind: "item",
          media: 0,
          stimulusRefs: 0,
        });
        const count = prompts.length + otherCount;
        const rows: readonly Row[] = Array.from({ length: count }, (_, k) => {
          const own = prompts[k];
          const row = {
            createdAt: epoch + BigInt((k * 7) % count) * 1000n * millisecond,
            identifier: `${run}-${String(k).padStart(4, "0")}`,
            ordinal: k,
            title: `${run}-title-${String((k * 13) % count)}`,
            updatedAt: epoch + BigInt((k * 11) % count) * 1000n * millisecond,
          };

          return own !== undefined
            ? { ...row, prompt: own }
            : k % 3 === 0
              ? { ...row, prompt: `Item ${String(k)}: choose one.` }
              : row;
        });
        const withdrawnAt = 1;
        const { changes, input } = itemsInputOf(template, rows);
        const promptOf = new Map(rows.map((row) => [row.identifier, row.prompt] as const));
        const loadInput = {
          ...input,
          facts: {
            insert: {
              ...input.facts.insert,
              VersionPrompt: input.facts.insert.VersionListing.flatMap((listing) => {
                const prompt = promptOf.get(listing.identifier);

                return prompt === undefined
                  ? []
                  : [
                      {
                        identifier: listing.identifier,
                        kind: listing.kind,
                        number: listing.number,
                        promptFolded: folded(prompt),
                      },
                    ];
              }),
            },
          },
        };

        yield* Effect.provide(
          Effect.gen(function* fill() {
            const db = yield* gRuntime.Db.open(loaderLogin.roles.loader, {});
            yield* db.workload.floorWrite.once({
              facts: {},
              params: { feedbackOrdinal: 0n, floor: 0n, ordinal: 0n },
            });
            const loaded = yield* db.workload.loadItemPublished.once(loadInput);
            assert.strictEqual(loaded._tag, "accepted", "the items are loaded");
            const gone = changes.find(
              (change) => change.identifier === rows[withdrawnAt]?.identifier,
            );
            if (gone === undefined) {
              return yield* Effect.die(new Error("the withdrawn item is loaded"));
            }
            const withdrawn = yield* db.workload.loadWrite.once(
              laterChangeOf(gone, { kind: "withdrawn" }),
            );
            assert.strictEqual(withdrawn._tag, "accepted", "one prompted item is withdrawn");
          }),
          loader,
          { local: true },
        );
        yield* analyzed(database);

        yield* Effect.provide(
          Effect.gen(function* readDriven() {
            const db = yield* gRuntime.Db.open(scanLogin.roles.scan, {});
            const members = {
              createdAt: {
                asc: db.workload.filterPromptCreatedAtAsc,
                desc: db.workload.filterPromptCreatedAtDesc,
              },
              identifier: {
                asc: db.workload.filterPromptIdentifierAsc,
                desc: db.workload.filterPromptIdentifierDesc,
              },
              title: {
                asc: db.workload.filterPromptTitleAsc,
                desc: db.workload.filterPromptTitleDesc,
              },
              updatedAt: {
                asc: db.workload.filterPromptUpdatedAtAsc,
                desc: db.workload.filterPromptUpdatedAtDesc,
              },
            };
            const live = rows.filter((_, k) => k !== withdrawnAt);
            const window = { anchor: { kind: "start" }, size: count } as const;

            yield* searched(
              ctx,
              exhaust(
                {
                  box: "each term, its fold and its LIKE metacharacters, with and without a clause besides, every sort, the count, and the reads",
                  caseHang: Duration.minutes(2),
                  coverage: requiredInSpace<Situation>([
                    "a term many items hold",
                    "a term one item holds",
                    "a term no item holds",
                    "a term whose fold differs from it",
                    "a term with a LIKE metacharacter",
                    "a withdrawn item of the term",
                    "a clause besides the term",
                    "a ~ clause besides the term",
                    "a query= besides the term",
                    "a second search= term besides",
                    "the term alone",
                  ]),
                  generator: (source) => ({
                    beside: source.draw(element(besideOptions)),
                    term: source.draw(element(terms)),
                  }),
                  literal: Formatter.format,
                  oracle: {
                    kind: "second-implementation",
                    name: "the loaded rows: each live item whose folded prompt holds the folded term as a substring (upstream's LIKE with its metacharacters escaped) and that meets the clause besides, sorted in JavaScript as TimeBack's lists sorted them",
                  },
                  suite: "timeback/filter-prompt/terms",
                },
                ({ beside, term }, c) =>
                  Effect.gen(function* oneCase() {
                    const fold = folded(term);
                    const held = rows.filter(
                      (row) => row.prompt !== undefined && folded(row.prompt).includes(fold),
                    );
                    c.note(
                      held.length > 1
                        ? "a term many items hold"
                        : held.length === 1
                          ? "a term one item holds"
                          : "a term no item holds",
                    );
                    if (fold !== term) {
                      c.note("a term whose fold differs from it");
                    }
                    if (regex.as("[%_\\\\]", "u").test(term)) {
                      c.note("a term with a LIKE metacharacter");
                    }
                    if (held.some((row) => row.identifier === rows[withdrawnAt]?.identifier)) {
                      c.note("a withdrawn item of the term");
                    }
                    c.note(beside.name);
                    const expected = live.filter(
                      (row) =>
                        row.prompt !== undefined &&
                        folded(row.prompt).includes(fold) &&
                        beside.keeps(row),
                    );
                    const params = { kind: "item", term: fold, ...beside.params } as const;
                    for (const { order, sort } of sorts) {
                      assert.deepStrictEqual(
                        [...(yield* members[sort][order].once({ facts: {}, params, window }))].map(
                          (row) => row.identifier,
                        ),
                        orderedOf(expected, sort, order),
                        `${sort} ${order}: the live items whose prompt holds the term, in the page's order`,
                      );
                    }
                    const [counted] = [
                      ...(yield* db.workload.filterPromptCountOf.once({ facts: {}, params })),
                    ];
                    assert.strictEqual(counted?.found ?? 0n, BigInt(expected.length), "the count");

                    const bound = 1 + held.length * (1 + beside.reads + (beside.reads > 0 ? 1 : 0));
                    const plans = {
                      count: (yield* db.workload.filterPromptCountOf.explainAnalyze({
                        facts: {},
                        params,
                      })).plan,
                      page: (yield* members.createdAt.desc.explainAnalyze({
                        facts: {},
                        params,
                        window,
                      })).plan,
                    };
                    for (const [member, plan] of Object.entries(plans)) {
                      const nodes = nodesOf(plan).filter((node) => node.actual.loops > 0);
                      const ofPrompts = (node: (typeof nodes)[number]) =>
                        (node.on.kind === "relation" || node.on.kind === "index") &&
                        regex.as("version_?prompt", "iu").test(node.on.relation);
                      const wide = nodes.filter(
                        (node) =>
                          (node.on.kind === "relation" || node.on.kind === "index") &&
                          (node.node === "Seq Scan" ||
                            node.actual.rows * node.actual.loops > 2 * bound),
                      );
                      assert.deepStrictEqual(
                        wide.map((node) => ({
                          loops: node.actual.loops,
                          prompts: ofPrompts(node),
                        })),
                        wide.length === 0 ? [] : [{ loops: 1, prompts: true }],
                        `${member}: VersionPrompt read once in one pass, LiveEntry probed per match by key, no LiveEntry seq scan or read whole for a hash join, every other read held to the term's matches`,
                      );
                    }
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
