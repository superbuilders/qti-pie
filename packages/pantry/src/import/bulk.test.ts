/**
 * `bulkLoad` (`#pantry/import/bulk.ts`), the one driver of a load's published writes, over calls of
 * its own (`ImportCalls`, the import's seam): the oracle is the runbook's order, stated by hand. A
 * phase's batches are all admitted on the worker pool and written before the next phase's first; a
 * package admission refuses is named by the refusal; each phase refreshes the
 * statistics once early, when its committed packages reach the caller's number, and once at its
 * end; every package is written under its caller's name; and a load run again finds every package
 * stored, `unchanged`.
 */
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Effect } from "effect";
import { bulkLoad } from "#pantry/import/bulk.ts";
import type { ImportCalls } from "#pantry/import/package.ts";
import { PackagesRefused } from "#pantry/import/package.ts";
import type { Loaded } from "#pantry/import/pool.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { StoredName } from "#pantry/qti/limits.ts";
import { base, item, packageOf } from "#pantry/test/probe.ts";

/**
 * The base item's entries under a name, its prompt numbered so every package's text differs.
 *
 * @param pkg - Its name.
 * @returns The document to load.
 */
const packageNamed = (pkg: string): Loaded => ({
  entries: packageOf({ ...base, "item.xml": item.replace("Pick one.", `Pick ${pkg}.`) }),
  name: StoredName.make(pkg),
});

/**
 * Calls that write to a store of their own, recording each write's packages and founding each
 * package the store does not hold yet.
 *
 * @param events - Where each write's names go, as `write a,b`.
 * @returns The calls.
 */
const callsOf = (events: string[]): ImportCalls<Loaded, never> => {
  const stored = new Set<string>();

  return {
    itemTraits: () => Effect.succeed([]),
    storedContent: () => Effect.succeed(new Set()),
    write: (_insert, packages) =>
      Effect.sync(() => {
        events.push(`write ${packages.map(({ name }) => name).join(",")}`);
        const founded = new Set(
          packages.map(({ name }): string => name).filter((name) => !stored.has(name)),
        );
        for (const name of founded) {
          stored.add(name);
        }

        return founded;
      }),
  };
};

/**
 * One batch of the named packages.
 *
 * @param packages - The packages, by name.
 * @param names - The batch's names.
 * @returns The batch.
 */
const batchOf = (packages: ReadonlyMap<string, Loaded>, names: readonly string[]) => {
  const batch = names.flatMap((name) => Arr.fromNullishOr(packages.get(name)));
  if (!Arr.isReadonlyArrayNonEmpty(batch)) {
    throw new Error("an empty batch");
  }

  return batch;
};

describe("import/bulk.ts", () => {
  it.effect(
    "writes phase by phase under the caller's names, refreshes each phase early and at its end, and finds a load run again unchanged",
    () =>
      Effect.gen(function* load() {
        const names = ["s0000001", "s0000002", "i0000001", "i0000002", "i0000003", "t0000001"];
        const packages = new Map(names.map((name) => [name, packageNamed(name)] as const));
        const events: string[] = [];
        const calls = callsOf(events);
        const phases = {
          items: [[batchOf(packages, ["i0000001", "i0000002"]), batchOf(packages, ["i0000003"])]],
          stimuli: [[batchOf(packages, ["s0000001"])], [batchOf(packages, ["s0000002"])]],
          tests: [[batchOf(packages, ["t0000001"])]],
        };
        const statistics = {
          earlyAfter: 2,
          refresh: (phase: string) => Effect.sync(() => events.push(`refresh ${phase}`)),
        };

        const first = yield* bulkLoad(calls, phases, statistics).pipe(
          Effect.provide(memoryMediaStore),
        );
        const stimuli = events.slice(0, events.indexOf("refresh stimuli"));
        assertThat(stimuli, multisetOf(["write s0000001", "write s0000002"]));
        assert.deepStrictEqual(events.slice(stimuli.length), [
          "refresh stimuli",
          "refresh stimuli",
          "write i0000001,i0000002",
          "refresh items",
          "write i0000003",
          "refresh items",
          "write t0000001",
          "refresh tests",
        ]);
        assert.deepStrictEqual(
          first.flat(3).map(({ outcome, package: pkg }) => `${pkg} ${outcome}`),
          [
            "s0000001 accepted",
            "s0000002 accepted",
            "i0000001 accepted",
            "i0000002 accepted",
            "i0000003 accepted",
            "t0000001 accepted",
          ],
        );

        const again = yield* bulkLoad(calls, phases, statistics).pipe(
          Effect.provide(memoryMediaStore),
        );
        assert.deepStrictEqual(
          again.flat(3).map(({ outcome }) => outcome),
          names.map(() => "unchanged"),
          "a load re-run under the same names finds every package stored",
        );
      }),
  );

  it.effect("names a package admission refuses on a worker, writing none of its batch", () =>
    Effect.gen(function* refused() {
      const events: string[] = [];
      const broken: Loaded = {
        entries: packageOf({ ...base, "item.xml": item.replace("</qti-item-body>", "") }),
        name: StoredName.make("b0000001"),
      };
      const error = yield* Effect.flip(
        bulkLoad(
          callsOf(events),
          { items: [[[packageNamed("a0000001"), broken]]], stimuli: [], tests: [] },
          { earlyAfter: 1, refresh: () => Effect.void },
        ).pipe(Effect.provide(memoryMediaStore)),
      );
      assert.instanceOf(error, PackagesRefused);
      assert.deepStrictEqual(error.packages, ["b0000001"]);
      assert.deepStrictEqual(events, []);
    }),
  );
});
