/**
 * The Checks level on one lane database (`#checks/test/install.ts`): pulls opened, paged and closed
 * as a host's steps write them, and the current state following each, read through the reader in
 * the database's order: an empty whole pull, a bad then a fixed reading, an older pull loaded
 * later, a one-test subset reading, an older subset, a plan, a pull never closed, a record kept
 * apart, a test repeated across pages refused with its law named, and a page of 5,000 records with
 * a refusal each, refused by grizzle's immediate-FK defect with its containment named, while the
 * defect stands (when the pin carries the fix the refusal stops, the test fails, and it becomes a
 * "5k page loads" test). Where no
 * lease is named, the suite skips.
 *
 * @module
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, describe, it } from "@effect/vitest";
import { Sha256 } from "@bjornpagen/grizzle";
import { ConfigProvider, Effect, Layer, Option, Schema } from "effect";
import {
  closePull,
  LoaderLayer,
  LoadRefused,
  loadPullPage,
  openPull,
  readerDb,
  ReaderLayer,
} from "#checks/load.ts";
import type { PageRecord, PullStatement } from "#checks/pull.ts";
import { closeOf, loadOf, pullOf } from "#checks/pull.ts";
import { checksSettingsOf } from "#checks/test/install.ts";

/**
 * The lane's lease, where it names one.
 */
const lease = Option.fromNullishOr(process.env["QTI_PIE_PG_DATABASE"]).pipe(
  Option.filter((name) => name !== ""),
);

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
 * One pull opened, its pages loaded, and closed unless `open` is set: the host's steps.
 */
const pulled = (
  statement: PullStatement,
  pages: readonly (readonly PageRecord[])[],
  close: "close" | "leave-open",
) =>
  Effect.gen(function* pullSteps() {
    const opened = pullOf(statement);

    if (opened.kind === "admitted") {
      yield* openPull(opened.facts);
    }

    for (const records of pages) {
      const page = yield* loadOf({ gates: [], pull: statement, records });

      if (page.kind === "admitted") {
        yield* loadPullPage(page.facts);
      }
    }

    const closed = closeOf(statement);

    if (close === "close" && closed.kind === "admitted") {
      yield* closePull(closed.facts);
    }
  });

/**
 * A record at a line.
 */
const at = (line: bigint, test: string, document: string): PageRecord => ({
  document,
  fields: {},
  line,
  test,
});

/**
 * The current refusals and passes of a store, as test, check and code or check alone.
 */
const currentOf = (store: string) =>
  Effect.gen(function* current() {
    const db = yield* readerDb;
    const input = { facts: {}, params: {} };
    const refusals = yield* db.workload.currentRefusals.once(input);
    const passes = yield* db.workload.currentPasses.once(input);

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
    const counts = yield* db.workload.currentTestCounts.once({ facts: {}, params: {} });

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
 * A whole-store reading of store `s` at a source.
 */
const whole = (source: bigint): PullStatement => ({
  kind: "whole-reading",
  source,
  store: "s",
});

describe.skipIf(Option.isNone(lease))("the Checks level, pull after pull", () => {
  /**
   * Both logins' layers, on the lease's Checks database.
   */
  const layer = Layer.merge(LoaderLayer, ReaderLayer).pipe(
    Layer.provide(
      ConfigProvider.layer(
        ConfigProvider.fromUnknown(
          checksSettingsOf(
            process.env,
            Option.getOrElse(lease, () => ""),
          ),
        ),
      ),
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
        { kind: "subset-reading", source: 30n, store: "s" },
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
        { kind: "subset-reading", source: 15n, store: "s" },
        [[at(0n, "t1", bad)]],
        "close",
      );
      yield* pulled(
        { kind: "plan", source: 40n, store: "s" },
        [[at(0n, "t1", bad), at(1n, "t2", bad)]],
        "close",
      );
      yield* pulled(whole(50n), [[at(0n, "t1", bad)]], "leave-open");
      assert.deepStrictEqual((yield* currentOf("s")).refusals, [
        "t2 test-part-modes modes-outside-subset",
      ]);
      assert.deepStrictEqual(yield* testsOf("s"), [2n]);

      const db = yield* readerDb;
      const plan = yield* db.workload.pullRefusedCounts.once({ facts: {}, params: {} });

      assert.deepStrictEqual(
        [...plan]
          .filter((row) => row.kind === "plan")
          .map(({ check, source, tests }) => [source, check, tests]),
        [[40n, "test-part-modes", 2n]],
      );

      yield* pulled(whole(60n), [], "close");
      assert.deepStrictEqual(yield* testsOf("s"), []);
    }).pipe(Effect.provide(layer)),
  );

  it.live(
    "keeps a record apart by its identifier, its digest and reason the database's, current with its reading, and names a test repeated across pages",
    () =>
      Effect.gen(function* apart() {
        const statement = { kind: "whole-reading", source: 1n, store: "apart" } as const;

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
        const kept = yield* db.workload.refusedRecords.once({ facts: {}, params: {} });

        assert.deepStrictEqual(
          [...kept]
            .filter((row) => row.store === "apart")
            .map(({ digest, line, reason }) => [line, reason, digest.toHex()]),
          [
            [0n, "identifier-characters", Sha256.ofBytes(new TextEncoder().encode("a b")).toHex()],
            [2n, "identifier-empty", Sha256.ofBytes(new TextEncoder().encode("")).toHex()],
            [
              3n,
              "identifier-too-long",
              Sha256.ofBytes(new TextEncoder().encode("x".repeat(257))).toHex(),
            ],
          ],
        );

        const again = yield* loadOf({ gates: [], pull: statement, records: [at(2n, "t1", bad)] });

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

        const closed = closeOf(statement);

        if (closed.kind === "admitted") {
          yield* closePull(closed.facts);
        }

        const current = yield* db.workload.currentRefusedRecords.once({ facts: {}, params: {} });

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
      }).pipe(Effect.provide(layer)),
  );

  it.live(
    'a 5k one-stratum page is refused by grizzle\'s immediate-FK defect, naming PullTest(digest, test, registry) in Subject (docs/grizzle-findings.md, "Containment within one stratum at scale"); replaced by a "5k page loads" test once grizzle fixes it',
    () =>
      Effect.gen(function* bulk() {
        const records = Array.from({ length: 5000 }, (_, index) =>
          at(BigInt(index), `b${String(index)}`, bad),
        );
        const refused = yield* Effect.flip(
          pulled({ kind: "whole-reading", source: 1n, store: "bulk" }, [records], "close"),
        );

        const db = yield* readerDb;
        const opened = yield* db.workload.pulls.once({ facts: {}, params: {} });

        assert.deepStrictEqual(
          [...opened].filter((row) => row.store === "bulk").map(({ source }) => source),
          [1n],
          "the pull was opened, so only its page is refused",
        );
        assert.isTrue(refused instanceof LoadRefused, refused.message);
        assert.deepStrictEqual(
          lawNamesOf(refused instanceof LoadRefused ? refused.laws : "{}"),
          new Set(["PullTest(digest, test, registry) in Subject(digest, test, registry)"]),
        );
      }).pipe(Effect.provide(layer)),
  );
});
