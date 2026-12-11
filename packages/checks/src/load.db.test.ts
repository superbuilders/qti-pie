/**
 * The Checks level on the run's Checks database (`#checks/test/install.ts`): pulls opened, paged
 * and closed as a host's steps write them, and the current state following each, read through the
 * reader in the database's order: an empty whole pull, a bad then a fixed reading, an older pull
 * loaded later, a one-test subset reading, an older subset, a plan, a pull never closed, a record
 * kept apart, a test repeated across pages refused with its law named, and a page of 5,000 records
 * with a refusal each loaded as one ChangeSet; a close held to its pages: an empty pull closes with
 * 0, a miscounted close is refused, and a page after the close is refused, each by the law it
 * breaks; and a subject sealed: a run, a refusal or a gate written after it, and a subject that ran
 * no check, each refused by the law it breaks, its verdict unchanged.
 *
 * @module
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import * as g from "@bjornpagen/grizzle";
import { clusterDatabase } from "@qti-pie/pantry/db/connection.ts";
import { ConfigProvider, Effect, Layer, Option, Result, Schema } from "effect";
import {
  closePull,
  LoaderLayer,
  LoadRefused,
  loadPullPage,
  openPull,
  readerDb,
  ReaderLayer,
} from "#checks/load.ts";
import { identifierOf, utf8 } from "#checks/check.ts";
import type { PageFacts, PageRecord, PullName, PullStatement } from "#checks/pull.ts";
import {
  closeOf,
  countedWith,
  loadOf,
  noCounts,
  pullNameOf,
  pullOf,
  registryVersion,
} from "#checks/pull.ts";
import { checksSettingsOf } from "#checks/test/install.ts";
import { bounded } from "@qti-pie/pantry/test/deadline.ts";

/**
 * The run's database, which the suite's global setup names (`#checks/test/install.ts`).
 */
const run = Effect.runSync(clusterDatabase);

/**
 * A test document of one part with the attributes given.
 */
const documentOf = (modes: string): string =>
  `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="t" title="T"><qti-test-part identifier="p" ${modes}><qti-assessment-section identifier="s" title="S" visible="false"><qti-assessment-item-ref identifier="i" href="i.xml"/></qti-assessment-section></qti-test-part></qti-assessment-test>`;

/**
 * A part outside Alpha's pairs.
 */
const bad = documentOf('navigation-mode="linear" submission-mode="simultaneous"');

/**
 * A forward-only part.
 */
const fixed = documentOf('navigation-mode="linear" submission-mode="individual"');

/**
 * A free part.
 */
const free = documentOf('navigation-mode="nonlinear" submission-mode="simultaneous"');

/**
 * A pull's name, read as a host reads it.
 */
const nameOf = (store: string, source: bigint): PullName =>
  Result.getOrThrow(pullNameOf({ source, store }));

/**
 * One pull opened, its pages loaded, each counted, and closed on those counts unless left open: the
 * host's steps.
 */
const pulled = (
  statement: PullStatement,
  pages: readonly (readonly PageRecord[])[],
  close: "close" | "leave-open",
) =>
  Effect.gen(function* pullSteps() {
    yield* openPull(pullOf(statement));

    let counts = noCounts;

    for (const records of pages) {
      const page = yield* loadOf({ gates: [], pull: statement.name, records });

      if (page.kind !== "admitted") {
        continue;
      }

      yield* loadPullPage(page.facts);
      counts = countedWith(counts, page.facts);
    }

    if (close === "close") {
      yield* closePull(closeOf(statement.name, counts));
    }
  });

/**
 * A record at a line, with no metadata and no own fields.
 */
const at = (line: bigint, test: string, document: string): PageRecord => ({
  document: utf8(document),
  fields: {},
  line,
  metadata: Option.none(),
  test,
});

/**
 * The current refusals and passes of a store, as test, check and code or check alone.
 */
const currentOf = (store: string) =>
  Effect.gen(function* current() {
    const db = yield* readerDb;
    const refusals = yield* db.workload.currentRefusals.once();
    const passes = yield* db.workload.currentPasses.once();

    return {
      passes: [...passes]
        .filter((row) => row.store === store)
        .map(({ check, test }) => `${test} ${check}`),
      refusals: [...refusals]
        .filter((row) => row.store === store)
        .map(({ check, code, test }) => `${test} ${check} ${code}`),
    };
  });

/**
 * A store's current test count, as the database counts it.
 */
const testsOf = (store: string) =>
  Effect.gen(function* tests() {
    const db = yield* readerDb;
    const counts = yield* db.workload.currentTestCounts.once();

    return [...counts].filter((row) => row.store === store).map((row) => row.tests);
  });

/**
 * The laws a refusal names, as grizzle reports them (LoadRefused's `laws`, its JSON of every broken
 * law), each by its name, as a set: the laws of one refusal have no order.
 */
const RefusedLaws = Schema.fromJsonString(
  Schema.Struct({
    laws: Schema.Array(
      Schema.Struct({ law: Schema.Struct({ entry: Schema.Struct({ name: Schema.String }) }) }),
    ),
  }),
);

/**
 * The names of the laws a refusal's `laws` reports.
 */
const lawNamesOf = (laws: string): ReadonlySet<string> =>
  new Set(Schema.decodeUnknownSync(RefusedLaws)(laws).laws.map(({ law }) => law.entry.name));

/**
 * A page's facts holding none.
 */
const noFacts: PageFacts = {
  PullTest: [],
  Ran: [],
  Refusal: [],
  RefusedRecord: [],
  Subject: [],
  SubjectGate: [],
};

/**
 * The names of the laws a page's write is refused by, none where it is accepted.
 */
const refusedBy = (facts: PageFacts) =>
  Effect.flip(loadPullPage(facts)).pipe(
    Effect.map((refused) =>
      refused instanceof LoadRefused ? lawNamesOf(refused.laws) : new Set([refused._tag]),
    ),
    Effect.catch(() => Effect.succeed(new Set<string>())),
  );

/**
 * A whole-store reading of store `s` at a source.
 */
const whole = (source: bigint): PullStatement => ({
  kind: "whole-reading",
  name: nameOf("s", source),
});

describe("the Checks level, pull after pull", () => {
  /**
   * Both logins' layers, on the run's Checks database.
   */
  const layer = Layer.merge(LoaderLayer, ReaderLayer).pipe(
    Layer.provide(
      ConfigProvider.layer(ConfigProvider.fromUnknown(checksSettingsOf(process.env, run))),
    ),
    Layer.provide(NodeServices.layer),
  );

  it.live("follows each pull by its source and kind, never a plan or an open pull", () =>
    Effect.gen(function* follows() {
      yield* pulled(whole(1n), [], "close");
      assert.deepStrictEqual(yield* testsOf("s"), []);

      yield* pulled(whole(10n), [[at(0n, "t1", bad), at(1n, "t2", free)]], "close");
      assert.deepStrictEqual((yield* currentOf("s")).refusals, [
        "t1 test-part-modes modes-outside-subset",
      ]);

      yield* pulled(whole(20n), [[at(0n, "t1", fixed)], [at(1n, "t2", free)]], "close");
      assert.deepStrictEqual(yield* currentOf("s"), {
        passes: [
          "t1 record-no-custom-keys",
          "t1 record-readable",
          "t1 test-part-modes",
          "t2 record-no-custom-keys",
          "t2 record-readable",
          "t2 test-part-modes",
        ],
        refusals: [],
      });

      yield* pulled(whole(5n), [[at(0n, "t1", bad)]], "close");
      assert.deepStrictEqual((yield* currentOf("s")).refusals, []);

      yield* pulled(
        { kind: "subset-reading", name: nameOf("s", 30n) },
        [[at(0n, "t2", bad)]],
        "close",
      );
      assert.deepStrictEqual(yield* currentOf("s"), {
        passes: [
          "t1 record-no-custom-keys",
          "t1 record-readable",
          "t1 test-part-modes",
          "t2 record-no-custom-keys",
          "t2 record-readable",
        ],
        refusals: ["t2 test-part-modes modes-outside-subset"],
      });

      yield* pulled(
        { kind: "subset-reading", name: nameOf("s", 15n) },
        [[at(0n, "t1", bad)]],
        "close",
      );
      yield* pulled(
        { kind: "plan", name: nameOf("s", 40n) },
        [[at(0n, "t1", bad), at(1n, "t2", bad)]],
        "close",
      );
      yield* pulled(whole(50n), [[at(0n, "t1", bad)]], "leave-open");
      assert.deepStrictEqual((yield* currentOf("s")).refusals, [
        "t2 test-part-modes modes-outside-subset",
      ]);
      assert.deepStrictEqual(yield* testsOf("s"), [2n]);

      const db = yield* readerDb;
      const plan = yield* db.workload.pullRefusedCounts.once();

      assert.deepStrictEqual(
        [...plan]
          .filter((row) => row.kind === "plan")
          .map(({ check, source, tests }) => [source, check, tests]),
        [[40n, "test-part-modes", 2n]],
      );

      yield* pulled(whole(60n), [], "close");
      assert.deepStrictEqual(yield* testsOf("s"), []);
    }).pipe(bounded, Effect.provide(layer)),
  );

  it.live(
    "keeps a record apart by its identifier, its digest and reason the database's, current with its reading, and names a test repeated across pages",
    () =>
      Effect.gen(function* apart() {
        const statement: PullStatement = { kind: "whole-reading", name: nameOf("apart", 1n) };

        yield* pulled(
          statement,
          [
            [
              at(0n, "a b", free),
              at(1n, "t1", free),
              at(2n, "", free),
              at(3n, "x".repeat(257), free),
            ],
          ],
          "leave-open",
        );

        const db = yield* readerDb;
        const kept = yield* db.workload.refusedRecords.once();

        assert.deepStrictEqual(
          [...kept]
            .filter((row) => row.store === "apart")
            .map(({ digest, line, reason }) => [line, reason, digest.toHex()]),
          [
            [
              0n,
              "identifier-characters",
              g.Sha256.ofBytes(new TextEncoder().encode("a b")).toHex(),
            ],
            [2n, "identifier-empty", g.Sha256.ofBytes(new TextEncoder().encode("")).toHex()],
            [
              3n,
              "identifier-too-long",
              g.Sha256.ofBytes(new TextEncoder().encode("x".repeat(257))).toHex(),
            ],
          ],
        );

        const again = yield* loadOf({
          gates: [],
          pull: statement.name,
          records: [at(2n, "t1", bad)],
        });

        if (again.kind === "admitted") {
          const laws = yield* loadPullPage(again.facts).pipe(
            Effect.map(() => "accepted"),
            Effect.catchTag("LoadRefused", (refused) => Effect.succeed(refused.laws)),
          );

          assert.include(laws, "PullTest");
        }

        const admittedApart = yield* loadPullPage({
          PullTest: [],
          Ran: [],
          Refusal: [],
          RefusedRecord: [{ identifier: "fine", line: 9n, source: 1n, store: "apart" }],
          Subject: [],
          SubjectGate: [],
        }).pipe(
          Effect.map(() => "accepted"),
          Effect.catchTag("LoadRefused", (refused) => Effect.succeed(refused.laws)),
        );

        assert.include(admittedApart, "RefusedRecordIsRefused");

        yield* closePull({ PullDone: [{ refused: 3n, source: 1n, store: "apart", tests: 1n }] });

        const current = yield* db.workload.currentRefusedRecords.once();

        assert.deepStrictEqual(
          [...current]
            .filter((row) => row.store === "apart")
            .map(({ identifier, reason }) => [identifier, reason]),
          [
            ["a b", "identifier-characters"],
            ["", "identifier-empty"],
            ["x".repeat(257), "identifier-too-long"],
          ],
        );
      }).pipe(bounded, Effect.provide(layer)),
  );

  it.live(
    "seals a subject: a run, a refusal or a gate written after it, and a subject that ran no check, are refused by the count it states, and its verdict stands",
    () =>
      Effect.gen(function* sealed() {
        const statement: PullStatement = { kind: "whole-reading", name: nameOf("sealed", 1n) };

        yield* pulled(statement, [[at(0n, "s1", free)]], "close");

        const before = yield* currentOf("sealed");
        const page = yield* loadOf({
          gates: [],
          pull: statement.name,
          records: [at(0n, "s1", free)],
        });
        const digests =
          page.kind === "admitted" ? page.facts.Subject.map(({ digest }) => digest) : [];
        const written = yield* Effect.forEach(digests, (digest) =>
          Effect.all({
            gate: refusedBy({ ...noFacts, SubjectGate: [{ digest, grade: "K" }] }),
            ran: refusedBy({ ...noFacts, Ran: [{ check: "gate-part-modes", digest }] }),
            refusal: refusedBy({
              ...noFacts,
              Refusal: [
                {
                  check: "test-part-modes",
                  code: "modes-outside-subset",
                  digest,
                  path: "qti-test-part[0]",
                  why: "a refusal written after its subject",
                },
              ],
            }),
          }),
        );
        const unrun = yield* refusedBy({
          ...noFacts,
          Subject: [
            {
              digest: g.Sha256.ofBytes(utf8("a subject that ran no check")),
              gated: 0n,
              ran: 0n,
              refusals: 0n,
              registry: registryVersion,
              test: Option.getOrThrow(identifierOf("s2")),
            },
          ],
        });

        assert.deepStrictEqual(written, [
          {
            gate: new Set(["Subject(digest, gated) in SubjectGateTally(digest, n)"]),
            ran: new Set(["Subject(digest, ran) in SubjectRanTally(digest, n)"]),
            refusal: new Set(["Subject(digest, refusals) in SubjectRefusalTally(digest, n)"]),
          },
        ]);
        assert.deepStrictEqual(
          unrun,
          new Set(["Subject(digest, ran) in SubjectRanTally(digest, n)"]),
        );
        assert.deepStrictEqual(yield* currentOf("sealed"), before);
      }).pipe(bounded, Effect.provide(layer)),
  );

  it.live("the 5k page loads: one ChangeSet page of 5,000 records with a refusal each", () =>
    Effect.gen(function* bulk() {
      const records = Array.from({ length: 5000 }, (_, index) =>
        at(BigInt(index), `b${String(index)}`, bad),
      );

      yield* pulled({ kind: "whole-reading", name: nameOf("bulk", 1n) }, [records], "close");
      assert.deepStrictEqual(yield* testsOf("bulk"), [5000n]);
    }).pipe(bounded, Effect.provide(layer)),
  );

  it.live(
    "holds a close to the pull's pages: an empty pull closes with 0, a miscounted close is refused, and a page after the close is refused",
    () =>
      Effect.gen(function* closed() {
        const lawsOf = <A>(
          write: Effect.Effect<
            A,
            Effect.Error<ReturnType<typeof closePull>>,
            Effect.Services<ReturnType<typeof closePull>>
          >,
        ) =>
          Effect.flip(write).pipe(
            Effect.map((refused) =>
              refused instanceof LoadRefused ? lawNamesOf(refused.laws) : new Set([refused._tag]),
            ),
            Effect.catch(() => Effect.succeed(new Set<string>())),
          );
        const tally = new Set(["PullDone(store, source, tests) in TestTally(store, source, n)"]);
        const keptTally = new Set([
          "PullDone(store, source, refused) in RefusalTally(store, source, n)",
        ]);

        yield* pulled({ kind: "whole-reading", name: nameOf("empty", 1n) }, [], "close");
        assert.deepStrictEqual(yield* testsOf("empty"), []);

        const statement: PullStatement = { kind: "whole-reading", name: nameOf("counted", 1n) };

        yield* pulled(statement, [[at(0n, "c1", fixed), at(1n, "c2", fixed)]], "leave-open");

        const closeWith = (counts: { readonly refused: bigint; readonly tests: bigint }) =>
          lawsOf(closePull({ PullDone: [{ ...counts, source: 1n, store: "counted" }] }));

        assert.deepStrictEqual(yield* closeWith({ refused: 0n, tests: 1n }), tally);
        assert.deepStrictEqual(yield* closeWith({ refused: 0n, tests: 3n }), tally);
        assert.deepStrictEqual(yield* closeWith({ refused: 1n, tests: 2n }), keptTally);
        assert.deepStrictEqual(yield* closeWith({ refused: 0n, tests: 2n }), new Set());

        assert.deepStrictEqual(yield* testsOf("counted"), [2n]);

        const late = yield* loadOf({
          gates: [],
          pull: statement.name,
          records: [at(2n, "c3", fixed)],
        });

        if (late.kind === "admitted") {
          assert.deepStrictEqual(yield* lawsOf(loadPullPage(late.facts)), tally);
        }

        const lateApart = yield* loadOf({
          gates: [],
          pull: statement.name,
          records: [at(3n, "a b", fixed)],
        });

        if (lateApart.kind === "admitted") {
          assert.deepStrictEqual(yield* lawsOf(loadPullPage(lateApart.facts)), keptTally);
        }

        assert.deepStrictEqual(yield* testsOf("counted"), [2n]);
      }).pipe(bounded, Effect.provide(layer)),
  );
});
