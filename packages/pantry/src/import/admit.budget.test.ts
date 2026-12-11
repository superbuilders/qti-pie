/**
 * Admission's CPU budget (design T, finding H1): the host's cost of admitting a package, read,
 * HTML5 entities written as characters, NFC, Canonical XML, shred, the grammar judge, the package
 * laws and the extraction of every fact, per 5 KB of XML, held to a ratchet so a regression fails.
 *
 * - **Bound.** Reading and judging a 5 KB document is one linear pass: 50 to 200 µs.
 * - **Target.** 0.5 ms per 5 KB TimeBack item, 2.5 to 10 times the bound, set by lane SCHEMA-AUDIT
 *   from the bound, not by Bjorn.
 * - **Measured** (lane T-ADMIT, 400 TimeBack items from 40 DEC31 shards, mean 5,286 B, one fork,
 *   steady state): crust's `readXml` 0.23 ms, crust's `canonicalize` 0.25 ms, shred 0.36 ms, the
 *   judge 0.15 ms, extraction 0.085 ms; the whole of `admitEntries` 0.93 ms, the whole publish's
 *   host part 2.28 ms mean with its first sight of each kind. The gap above the target is open
 *   defect H1-b (design.md, "Host admission CPU"): crust's reader and canonicalizer alone exceed
 *   it.
 * - **Ratchet.** {@link ratchetMsPer5KB}, the measured steady state of this suite's corpus with
 *   headroom for a shared machine; tighten it as each stage improves.
 *
 * The cost is the process's CPU time (`process.cpuUsage`, user and system), not the wall clock, and
 * each package's least over {@link rounds} admissions: contention on a shared machine (other
 * processes' cache and SMT pressure) only ever adds CPU time, so the least approaches the code's
 * own cost. Oracle: the clock. Bound: every package of the 1EdTech corpus and the fixture specs
 * admission admits, each admitted once to warm, then {@link rounds} times measured.
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Effect, Exit } from "effect";
import { admitEntries, heldEntriesOf } from "#pantry/import/admit.ts";
import { factsOf, packageNameOf } from "#pantry/import/extract.ts";
import type { QtiPackage } from "#pantry/import/admit.ts";
import { PackageLocation, readEntries } from "#pantry/package/read.ts";
import type { PackageFile } from "#pantry/package/read.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { fixtureNames, materializeCorpus, materializeSpec, specOf } from "#pantry/test/fixtures.ts";

/**
 * A package's rows under the name its content gives it (`packageNameOf`).
 *
 * @param pkg - The package, as admission kept it.
 * @returns Its rows and foreign item refs.
 */
const namedFactsOf = (pkg: QtiPackage) => factsOf(pkg, packageNameOf(pkg));

/**
 * The most CPU time admission may spend per 5 KB of XML, in milliseconds: the steady state measured
 * on this corpus, 2.09 ms as a mean of 3 rounds (lane T-ADMIT, 2026-12-11; the corpus's documents
 * are smaller than TimeBack's, so each document's fixed costs weigh more per 5 KB than the 1.0 ms
 * TimeBack's measure above), with a fifth of headroom. The least of 7 rounds per package measured
 * 1.65 ms over 163 packages at a load average of 580 on the 64 cores of metis-box (2026-12-11),
 * where the mean of 3 rounds read 2.73 to 2.92 ms. The target is 0.5 ms (above).
 */
const ratchetMsPer5KB = 2.5;

/**
 * How many times each package is admitted after its warming admission, its least CPU time kept.
 */
const rounds = 7;

layer(NodeServices.layer, { excludeTestServices: true })(
  "import/admit.ts, its CPU budget",
  (suite) => {
    suite.effect("admits a package within the ratchet's CPU time per 5 KB of XML", () =>
      Effect.gen(function* budget() {
        const directories = (yield* materializeCorpus())
          .map(({ dir }) => dir)
          .concat(
            yield* Effect.forEach(fixtureNames, (fixture) => materializeSpec(specOf(fixture))),
          );
        const packages: (readonly PackageFile[])[] = [];
        let bytes = 0;
        for (const dir of directories) {
          const held = yield* readEntries(PackageLocation.Directory({ path: dir }));
          const stored = yield* Effect.exit(
            heldEntriesOf(held).pipe(Effect.provide(memoryMediaStore)),
          );
          if (Exit.isFailure(stored)) {
            continue;
          }

          const entries = stored.value;
          if (Exit.isSuccess(yield* Effect.exit(admitEntries(entries)))) {
            packages.push(entries);
            bytes += held
              .filter(({ path }) => path.endsWith(".xml"))
              .reduce((sum, { bytes: file }) => sum + file.length, 0);
          }
        }

        const least = packages.map(() => Number.POSITIVE_INFINITY);
        for (let round = 0; round < rounds; round += 1) {
          for (const [at, entries] of packages.entries()) {
            const before = process.cpuUsage();
            namedFactsOf(yield* admitEntries(entries));
            const spent = process.cpuUsage(before);
            least[at] = Math.min(least[at] ?? Number.POSITIVE_INFINITY, spent.user + spent.system);
          }
        }

        const msPer5KB = (least.reduce((sum, micros) => sum + micros, 0) / 1000 / bytes) * 5120;

        assert.isAbove(packages.length, 20, "the corpus admits packages to measure");
        assert.isAtMost(
          msPer5KB,
          ratchetMsPer5KB,
          `admission spent ${msPer5KB.toFixed(3)} ms of CPU per 5 KB of XML over ${String(packages.length)} packages`,
        );
      }),
    );
  },
);
