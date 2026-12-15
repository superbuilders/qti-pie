/**
 * Admission's budgets (design T, finding H1): the host's cost of admitting a package, read, HTML5
 * entities written as characters, NFC, Canonical XML, shred, the grammar judge, the package laws
 * and the extraction of every fact.
 *
 * Per 5 KB of XML, as CPU time:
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
 *   headroom for a shared machine; tighten it as each stage improves. The cost is the process's CPU
 *   time (`process.cpuUsage`, user and system), each package's least over {@link rounds}
 *   admissions: contention on a shared machine only ever adds CPU time, so the least approaches the
 *   code's own cost. Oracle: the clock.
 *
 * Per call, one item or one stimulus admitted as Timeback's publish admits each document it is
 * sent, as a count of the judge's work, which no load moves, not as time, which the machine's load
 * does: the same code measured 1.422 and 1.470 ms of CPU per call in the move gate's runs, as the
 * machine's load varied:
 *
 * - **Bound.** Admission judges two trees per call, the manifest and the document. For trees of `E`
 *   elements in all, `C` nodes held by an element (every node but the document's own children) and
 *   `A` attributes, with `r_e` element rules and `r_d` document rules
 *   (`#qti/grammar/judge-rules.ts`, 0 and 4), the judge judges `E` elements, steps `C` children
 *   through their parent's content model, judges `A` attributes and calls `r_e·E + 2·r_d` rules.
 *   Each step is a placement and an automaton transition, each attribute an admission and a
 *   compiled pattern's test, each a lookup in a table built once per process, so the judge's work
 *   is linear in the document's nodes and attributes and its values' lengths, beside its document
 *   rules, each called once and reading the elements in document order. A second walk, a child
 *   stepped twice, an attribute judged twice or a rule called more than once per element or tree is
 *   a count above the bound, and fails; what a document rule does inside its call is not counted.
 * - **Fixture.** The 228 one-document packages of the 1EdTech corpus that admit alone (each document
 *   under the root types it admits as, item and stimulus), each manifest 8 elements, 9 children and
 *   5 attributes: in all 13,751 elements, 35,100 children, 13,050 attributes and 1,824 rule calls
 *   (228·2·4), the documents alone 11,927, 33,048 and 11,910.
 * - **Held.** Each call's `judgeWork` equals the bound its own trees state ({@link boundOf}, which
 *   counts each tree by its shape alone), and every round's total the first's.
 * - **Sanity.** The CPU time per call, measured as the 5 KB ratchet measures it, stays under
 *   {@link admissionCallSanityMs}, ten times the most measured, where only a change of the code's
 *   order of cost reaches.
 *
 * Inputs: every package of the 1EdTech corpus and the fixture specs admission admits, each admitted
 * once to warm, then {@link rounds} times measured.
 */
import * as NodeServices from "@effect/platform-node/NodeServices";
import { assert, layer } from "@effect/vitest";
import { Effect, Exit } from "effect";
import { addJudgeWork, noJudgeWork } from "#qti/grammar/judge.ts";
import type { JudgeWork } from "#qti/grammar/judge.ts";
import { documentRules, elementRules } from "#qti/grammar/judge-rules.ts";
import { admitEntries, heldEntriesOf } from "#qti/import/admit.ts";
import { admissionCallSanityMs, admissionMsPer5KB } from "#qti/import/budget.ts";
import { factsOf, packageNameOf } from "#qti/import/extract.ts";
import type { QtiPackage } from "#qti/import/admit.ts";
import { admitPackage } from "#qti/import/program.ts";
import { PackagePath } from "#qti/qti/limits.ts";
import { PackageLocation, readEntries } from "#qti/package/read.ts";
import type { PackageFile } from "#qti/package/read.ts";
import { memoryMediaStore } from "#qti/package/media.ts";
import type { Composed } from "#qti/model/composed.ts";
import type { XdmChild, XdmDocument } from "#qti/model/xdm.ts";
import { fixtureNames, materializeCorpus, materializeSpec, specOf } from "#qti/test/fixtures.ts";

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

/**
 * A tree's size as the bound reads it, counted by its shape alone: an element is a node with
 * attributes, a child a node whose parent is an element, and an attribute each of an element's.
 */
interface Size {
  readonly attributes: number;
  readonly children: number;
  readonly elements: number;
}

/**
 * Count a node's elements, element-held children and attributes, itself included.
 *
 * @param node - The node.
 * @returns Its size.
 */
const sizeOfNode = (node: XdmChild<Composed>): Size => {
  if (!("attributes" in node)) {
    return { attributes: 0, children: 0, elements: 0 };
  }

  return node.children.map(sizeOfNode).reduce(
    (sum, child) => ({
      attributes: sum.attributes + child.attributes,
      children: sum.children + child.children,
      elements: sum.elements + child.elements,
    }),
    { attributes: node.attributes.length, children: node.children.length, elements: 1 },
  );
};

/**
 * The judge's work the bound states for a call's trees: each element judged once, each node an
 * element holds stepped once, each attribute judged once, each element rule called once per
 * element and each document rule once per tree.
 *
 * @param trees - The trees admission judges: the manifest and the stored documents.
 * @returns The work.
 */
const boundOf = (trees: readonly XdmDocument<Composed>[]): JudgeWork => {
  const sizes = trees.map(({ root }) => sizeOfNode(root));
  const elements = sizes.reduce((sum, { elements: each }) => sum + each, 0);

  return {
    attributes: sizes.reduce((sum, { attributes }) => sum + attributes, 0),
    children: sizes.reduce((sum, { children }) => sum + children, 0),
    elements,
    rules: elements * elementRules.length + trees.length * documentRules.length,
  };
};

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
      "admits one item or stimulus, as a publish does, judging each node and attribute once",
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
          const totals: JudgeWork[] = [];
          for (let round = 0; round < rounds; round += 1) {
            let total = noJudgeWork;
            for (const [at, entries] of calls.entries()) {
              const before = process.cpuUsage();
              const pkg = yield* admitEntries(entries);
              yield* admitPackage(pkg, packageNameOf(pkg));
              const spent = process.cpuUsage(before);
              least[at] = Math.min(
                least[at] ?? Number.POSITIVE_INFINITY,
                spent.user + spent.system,
              );
              assert.deepStrictEqual(
                pkg.judgeWork,
                boundOf([pkg.manifest.tree, ...pkg.documents.map(({ tree }) => tree)]),
                `the judge's work admitting ${String(at)}, the call's bound`,
              );
              total = addJudgeWork(total, pkg.judgeWork);
            }

            totals.push(total);
          }

          const msPerCall = least.reduce((sum, micros) => sum + micros, 0) / 1000 / calls.length;

          assert.isAbove(calls.length, 100, "the corpus admits documents alone to measure");
          assert.deepStrictEqual(
            totals,
            totals.map(() => totals[0]),
            "every round's work is the first's",
          );
          assert.isAtMost(
            msPerCall,
            admissionCallSanityMs,
            `admission spent ${msPerCall.toFixed(3)} ms of CPU per call over ${String(calls.length)} one-document packages, judging ${JSON.stringify(totals[0])}`,
          );
        }),
    );
  },
);
