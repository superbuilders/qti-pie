/**
 * `bulkLoad` (`#qti/import/bulk.ts`), with its refresh given, the one
 * driver of a load's published writes, over calls of its own (`ImportCalls`, the import's seam):
 * the oracle is the runbook's order, stated by hand. A phase's batches are all admitted on the
 * worker pool and written before the next phase's first; a package admission refuses is recorded
 * as its own refusal under its label, the rest of its phase written and the next phase never
 * started; each phase refreshes the statistics once early, when its committed packages reach
 * the caller's number, and once at its end; every package is written under the name its content
 * gives it, which the caller's label for it names in the outcome; and a load run again finds every
 * package stored, `unchanged`.
 */
import { nameHexOf } from "#qti/qti/limits.ts";
import { assertThat, multisetOf } from "@bjornpagen/testing/matcher";
import { assert, describe, it } from "@effect/vitest";
import * as gRun from "@bjornpagen/grizzle/run";
import { Array as Arr, Effect, Exit, Option } from "effect";
import { BatchPastBound, bulkLoad, contentBytesOf, PhaseRefused } from "#qti/import/bulk.ts";
import type { CallLimits, LoadPhases } from "#qti/import/bulk.ts";
import { admitHeldEntries } from "#qti/import/admit.ts";
import { packageNameOf } from "#qti/import/extract.ts";
import { admitPackage } from "#qti/import/program.ts";
import type { ImportCalls } from "#qti/import/package.ts";
import type { Loaded } from "#qti/import/pool.ts";
import { memoryMediaStore } from "#qti/package/media.ts";
import { base, item, packageOf } from "#qti/test/probe.ts";

/**
 * The base item's entries under a label, its prompt numbered by the label so every package's text,
 * and so its name, differs.
 *
 * @param label - Its label.
 * @returns The document to load.
 */
const packageNamed = (label: string): Loaded => ({
  entries: packageOf({ ...base, "item.xml": item.replace("Pick one.", `Pick ${label}.`) }),
  label,
});

/**
 * Calls that write to a store of their own, recording each write's packages by their labels and
 * founding each package the store does not hold yet, by its name's hex, its `Package` row; each
 * name's label goes to `labels`, a write's `Package` rows in the order of its packages.
 *
 * @param events - Where each write's labels go, sorted, as `write a,b`.
 * @param labels - Each written package's label, by its name's hex.
 * @returns The calls.
 */
const callsOf = (events: string[], labels: Map<string, string>): ImportCalls<Loaded, never> => {
  const stored = new Set<string>();

  return {
    itemTraits: () => Effect.succeed([]),
    storedContent: () => Effect.succeed(new Set()),
    storedPackages: () => Effect.succeed([]),
    write: (insert, packages) =>
      Effect.sync(() => {
        events.push(
          `write ${packages
            .map(({ label }) => label)
            .toSorted()
            .join(",")}`,
        );
        const names = insert.Package.map(({ package: name }) => name);
        names.forEach((name, at) => labels.set(nameHexOf(name), packages[at]?.label ?? ""));
        const founded = names.filter((name) => !stored.has(nameHexOf(name)));
        for (const name of founded) {
          stored.add(nameHexOf(name));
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

/**
 * Limits no batch of these tests reaches but the one a test states: 2 bytes a millisecond of the
 * server and 1 of the wire (2 ms a byte, so an sla of 2b carries b bytes), and the canonical texts
 * as the call's bytes.
 */
const roomy: CallLimits = {
  inputBytesOf: contentBytesOf,
  rate: 2,
  sla: { millis: Number.MAX_SAFE_INTEGER },
  wireBytesPerMs: 1,
};

describe("import/bulk.ts", () => {
  it.effect(
    "writes phase by phase under the names the packages' contents give them, refreshes each phase early and at its end, and finds a load run again unchanged",
    () =>
      Effect.gen(function* load() {
        const names = ["s0000001", "s0000002", "i0000001", "i0000002", "i0000003", "t0000001"];
        const packages = new Map(names.map((name) => [name, packageNamed(name)] as const));
        const events: string[] = [];
        const labels = new Map<string, string>();
        const calls = callsOf(events, labels);
        const phases = {
          items: [[batchOf(packages, ["i0000001", "i0000002"]), batchOf(packages, ["i0000003"])]],
          stimuli: [[batchOf(packages, ["s0000001"])], [batchOf(packages, ["s0000002"])]],
          tests: [[batchOf(packages, ["t0000001"])]],
        };
        const refresh = {
          early: (phase: string) => Effect.sync(() => events.push(`refresh ${phase}`)),
          end: (phase: string) => Effect.sync(() => events.push(`refresh ${phase}`)),
        };

        const first = yield* bulkLoad(calls, phases, 2, refresh, roomy).pipe(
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
          first.flat(3).map(({ outcome, package: pkg }) => `${labels.get(pkg.toHex())} ${outcome}`),
          [
            "s0000001 accepted",
            "s0000002 accepted",
            "i0000001 accepted",
            "i0000002 accepted",
            "i0000003 accepted",
            "t0000001 accepted",
          ],
        );

        const again = yield* bulkLoad(calls, phases, 2, refresh, roomy).pipe(
          Effect.provide(memoryMediaStore),
        );
        assert.deepStrictEqual(
          again.flat(3).map(({ outcome }) => outcome),
          names.map(() => "unchanged"),
          "a load re-run of the same contents finds every package stored",
        );
      }),
  );

  it.effect(
    "records a document admission refuses as its own refusal, writes every other document of its phase, its batch's among them, and stops before the next phase",
    () =>
      Effect.gen(function* refused() {
        const events: string[] = [];
        const broken: Loaded = {
          entries: packageOf({ ...base, "item.xml": item.replace("</qti-item-body>", "") }),
          label: "b0000001",
        };
        const error = yield* Effect.flip(
          bulkLoad(
            callsOf(events, new Map()),
            {
              items: [[[packageNamed("a0000001"), broken]], [[packageNamed("c0000001")]]],
              stimuli: [],
              tests: [[[packageNamed("t0000001")]]],
            },
            1,
            {
              early: (phase) => Effect.sync(() => events.push(`early ${phase}`)),
              end: (phase) => Effect.sync(() => events.push(`end ${phase}`)),
            },
            roomy,
          ).pipe(Effect.provide(memoryMediaStore)),
        );
        assert.instanceOf(error, PhaseRefused);
        assert.strictEqual(error.phase, "items");
        assert.deepStrictEqual(
          error.refused.map(({ cause, package: label }) => [
            label,
            cause._tag === "PackagesRefused" ? cause.packages : [],
          ]),
          [["b0000001", ["b0000001"]]],
        );
        assertThat(
          events.filter((event) => event.startsWith("write")),
          multisetOf(["write a0000001", "write c0000001"]),
        );
        assert.strictEqual(
          events.at(-1),
          "end items",
          "the refused phase refreshes at its end, and the tests phase never starts",
        );
      }),
  );

  it.effect(
    "records a write the database rejects for a fact of one document as that document's outcome, writing the rest of its batch, and ends the load on an error of the run",
    () =>
      Effect.gen(function* rejected() {
        const events: string[] = [];
        const writes = callsOf(events, new Map());
        const serverFailed = new gRun.Unavailable({
          detail: "the server failed",
          phase: "server",
          retry: "safe",
        });
        const rejecting = (failing: string): ImportCalls<Loaded, never> => ({
          ...writes,
          write: (insert, batch) =>
            batch.some(({ label }) => label === failing)
              ? Effect.fail(
                  failing === "f0000001"
                    ? serverFailed
                    : new gRun.InputRefused({
                        fault: {
                          fault: `${failing} holds no value of its type`,
                          path: ["Package"],
                        },
                      }),
                )
              : writes.write(insert, batch),
        });
        const phases = (labels: readonly string[]): LoadPhases => ({
          items: [
            [
              batchOf(
                new Map(labels.map((label) => [label, packageNamed(label)] as const)),
                labels,
              ),
            ],
          ],
          stimuli: [],
          tests: [],
        });
        const noRefresh = { early: () => Effect.void, end: () => Effect.void };

        const error = yield* Effect.flip(
          bulkLoad(
            rejecting("r0000002"),
            phases(["r0000001", "r0000002", "r0000003"]),
            1,
            noRefresh,
            roomy,
          ).pipe(Effect.provide(memoryMediaStore)),
        );
        assert.instanceOf(error, PhaseRefused);
        assert.deepStrictEqual(
          error.refused.map(({ cause, package: label }) => [label, cause._tag]),
          [["r0000002", "DocumentRejected"]],
        );
        assertThat(
          events.filter((event) => event.startsWith("write")),
          multisetOf(["write r0000003", "write r0000001"]),
        );

        const failed = yield* Effect.flip(
          bulkLoad(
            rejecting("f0000001"),
            phases(["f0000001", "f0000002"]),
            1,
            noRefresh,
            roomy,
          ).pipe(Effect.provide(memoryMediaStore)),
        );
        assert.deepStrictEqual(failed, serverFailed, "an error of the run ends the load as it is");
      }),
  );

  it.effect(
    "refreshes early only once the phase's committed packages reach earlyAfter, never counting a write in flight; at a phase's end only after every lane has joined; and last after the last phase",
    () =>
      Effect.gen(function* committedOnly() {
        const packages = new Map(
          ["s0000001", "s0000002", "i0000001", "i0000002"].map(
            (name) => [name, packageNamed(name)] as const,
          ),
        );
        const events: string[] = [];
        const slow = new Set(["s0000002", "i0000002"]);
        const calls: ImportCalls<Loaded, never> = {
          itemTraits: () => Effect.succeed([]),
          storedContent: () => Effect.succeed(new Set()),
          storedPackages: () => Effect.succeed([]),
          write: (insert, batch) =>
            Effect.gen(function* write() {
              const names = batch.map(({ label }): string => label);
              events.push(`begin ${names.join(",")}`);
              if (names.some((name) => slow.has(name))) {
                for (let turn = 0; turn < 64; turn += 1) {
                  yield* Effect.yieldNow;
                }
              }

              events.push(`commit ${names.join(",")}`);

              return insert.Package.map(({ package: name }) => name);
            }),
        };
        yield* bulkLoad(
          calls,
          {
            items: [[batchOf(packages, ["i0000001"])], [batchOf(packages, ["i0000002"])]],
            stimuli: [[batchOf(packages, ["s0000001"])], [batchOf(packages, ["s0000002"])]],
            tests: [],
          },
          2,
          {
            early: (phase) => Effect.sync(() => events.push(`early ${phase}`)),
            end: (phase) => Effect.sync(() => events.push(`end ${phase}`)),
          },
          roomy,
        ).pipe(Effect.provide(memoryMediaStore));

        const at = (event: string) => events.indexOf(event);
        const holdsOrder = (phase: string, first: string, second: string) => {
          const early = at(`early ${phase}`);
          const end = at(`end ${phase}`);
          assert.strictEqual(
            events.filter((event) => event === `early ${phase}` || event === `end ${phase}`).length,
            2,
            events.join(" | "),
          );
          const lastCommit = Math.max(at(`commit ${first}`), at(`commit ${second}`));
          assert.isAbove(
            early,
            lastCommit,
            `${phase}: the early refresh waits for the second commit, whichever lane makes it; one alone is below earlyAfter`,
          );
          assert.isAbove(end, early, `${phase}: the end refresh follows every lane's join`);
        };
        holdsOrder("stimuli", "s0000001", "s0000002");
        holdsOrder("items", "i0000001", "i0000002");

        assert.isBelow(
          at("end stimuli"),
          Math.min(at("begin i0000001"), at("begin i0000002")),
          "the next phase starts only after the last phase's end refresh",
        );
        assert.strictEqual(
          events.at(-1),
          "end items",
          "the last event is the end refresh of the last phase that wrote, the load's final refresh; the empty tests phase refreshes nothing",
        );
      }),
  );
  describe("BatchPastBound", () => {
    it.effect(
      "holds an admitted batch's canonical texts to its sla's bytes before its write: at the cap it is written, one byte over it is refused, and raw bytes under the cap do not hide canonical ones over it",
      () =>
        Effect.gen(function* slaBytes() {
          const held = packageOf({
            ...base,
            "item.xml": item.replace(
              `<p id="intro">Pick one.</p>`,
              Array.from({ length: 400 }, () => "<p><b/><i/><span/></p>").join(""),
            ),
          });
          const expanding: Loaded = { entries: held, label: "e0000001" };
          const admitted = yield* admitHeldEntries(held);
          const canonical = contentBytesOf([
            { program: yield* admitPackage(admitted, packageNameOf(admitted)), source: expanding },
          ]);
          const raw = expanding.entries.reduce(
            (sum, entry) => sum + ("bytes" in entry ? entry.bytes.byteLength : 0),
            0,
          );
          assert.isAbove(canonical, raw, "Canonical XML writes each empty element out whole");
          const loadAt = (millis: number) => {
            const events: string[] = [];

            return Effect.map(
              Effect.exit(
                bulkLoad(
                  callsOf(events, new Map()),
                  { items: [[[expanding]]], stimuli: [], tests: [] },
                  1,
                  { early: () => Effect.void, end: () => Effect.void },
                  { ...roomy, sla: { millis } },
                ).pipe(Effect.provide(memoryMediaStore)),
              ),
              (exit) => ({ events, exit }),
            );
          };

          const atCap = yield* loadAt(2 * canonical);
          assert.deepStrictEqual(atCap.events, ["write e0000001"]);
          const refusedAt = (millis: number) =>
            Effect.map(loadAt(millis), ({ events, exit }) => {
              assert.deepStrictEqual(events, [], "refused before its write");
              assert.deepStrictEqual(
                Option.map(Exit.findErrorOption(exit), (error) =>
                  error instanceof BatchPastBound
                    ? `${error.bound} ${error.measured} > ${error.limit}`
                    : error._tag,
                ),
                Option.some(`slaBytes ${canonical} > ${Math.floor(millis / 2)}`),
              );
            });
          yield* refusedAt(2 * canonical - 1);
          yield* refusedAt(2 * raw);
        }).pipe(Effect.provide(memoryMediaStore)),
    );
  });
});
