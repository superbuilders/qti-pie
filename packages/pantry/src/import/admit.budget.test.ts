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
 * - **Ratchet.** {@link admissionMsPer5KB}, the measured steady state of this suite's corpus with
 *   headroom for a shared machine; tighten it as each stage improves.
 * - **Per call.** One item or one stimulus admitted as Timeback's publish admits each document it is
 *   sent, held to {@link admissionCallMs}, whose bound and measures `budget.ts` states.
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
import { admissionCallMs, admissionMsPer5KB } from "#pantry/import/budget.ts";
import { factsOf, packageNameOf } from "#pantry/import/extract.ts";
import type { QtiPackage } from "#pantry/import/admit.ts";
import { admitPackage } from "#pantry/import/program.ts";
import { PackagePath } from "#pantry/qti/limits.ts";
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
 * How many times each package is admitted after its warming admission, its least CPU time kept.
 */
const rounds = 7;

/**
 * The resource type a one-document package lists its document under, by the document's root.
 */
const resourceTypes = {
  item: "imsqti_item_xmlv3p0",
  stimulus: "imsqti_stimulus_xmlv3p0",
} as const;

/**
 * A package of one item or one stimulus, as Timeback's publish admits each document it is sent: a
 * manifest listing the document alone, and the document's bytes.
 *
 * @param root - The document's root.
 * @param bytes - The document's bytes.
 * @returns The package's entries.
 */
const oneDocumentOf = (root: keyof typeof resourceTypes, bytes: Uint8Array): PackageFile[] => [
  {
    bytes: new TextEncoder().encode(
      `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="R" type="${resourceTypes[root]}" href="d.xml"><file href="d.xml"/></resource></resources></manifest>`,
    ),
    kind: "manifest",
    path: PackagePath.make("imsmanifest.xml"),
  },
  { bytes, kind: "file", path: PackagePath.make("d.xml") },
];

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
          admissionMsPer5KB,
          `admission spent ${msPer5KB.toFixed(3)} ms of CPU per 5 KB of XML over ${String(packages.length)} packages`,
        );
      }),
    );

    suite.effect(
      "admits one item or stimulus, as a publish does, within the ratchet's CPU time per call",
      () =>
        Effect.gen(function* budgetPerCall() {
          const calls: PackageFile[][] = [];
          for (const dir of (yield* materializeCorpus()).map(({ dir: corpus }) => corpus)) {
            const held = yield* readEntries(PackageLocation.Directory({ path: dir }));
            for (const { bytes, path } of held) {
              if (!path.endsWith(".xml") || path.endsWith("imsmanifest.xml")) {
                continue;
              }

              for (const root of ["item", "stimulus"] as const) {
                const entries = oneDocumentOf(root, bytes);
                const admitted = yield* Effect.exit(
                  Effect.flatMap(admitEntries(entries), (pkg) =>
                    admitPackage(pkg, packageNameOf(pkg)),
                  ),
                );
                if (Exit.isSuccess(admitted)) {
                  calls.push(entries);
                }
              }
            }
          }

          const least = calls.map(() => Number.POSITIVE_INFINITY);
          for (let round = 0; round < rounds; round += 1) {
            for (const [at, entries] of calls.entries()) {
              const before = process.cpuUsage();
              const pkg = yield* admitEntries(entries);
              yield* admitPackage(pkg, packageNameOf(pkg));
              const spent = process.cpuUsage(before);
              least[at] = Math.min(
                least[at] ?? Number.POSITIVE_INFINITY,
                spent.user + spent.system,
              );
            }
          }

          const msPerCall = least.reduce((sum, micros) => sum + micros, 0) / 1000 / calls.length;

          assert.isAbove(calls.length, 100, "the corpus admits documents alone to measure");
          assert.isAtMost(
            msPerCall,
            admissionCallMs,
            `admission spent ${msPerCall.toFixed(3)} ms of CPU per call over ${String(calls.length)} one-document packages`,
          );
        }),
    );
  },
);
