/**
 * A live PUT's version, held to its work: the sent document's read (`readSentXml` of
 * `#qti-history/sent.ts`) and the version's facts (`publishFactsOf` of `#qti-history/publish.ts`),
 * over a fixed sample of items shaped as LearnWith's (paragraphs, emphasis, `&nbsp;`, four
 * choices, feedback), each counted where it works, as values returned beside the read and the
 * facts, so no load on the machine moves the verdict.
 *
 * The bound, from first principles, for a sent text whose tree holds `E` elements and whose
 * converted text admission reads as a tree of `E'` elements, `C'` nodes held by an element and
 * `A'` attributes, beside the publish's manifest of one document (8 elements, 9 children and 5
 * attributes):
 *
 * - **The read** (`SentReadWork`) parses the text once (a second time only where the first refused a
 *   text holding C0 control characters), scans each of the `E` elements once for a name the content
 *   cannot store, and builds each once into its JSON `content`: 1, `E` and `E`. Every other pass
 *   over the text (the markup pass, its declaration's cut, its UTF-8) is native and linear in its
 *   length.
 * - **The facts** (`PublishWork`) parse the converted text once beside admission, to read its
 *   references (a second time only where an item's rubrics are compiled, which no sample item
 *   holds), and admission's judge judges the manifest's and the document's trees: `E' + 8`
 *   elements, `C' + 9` children, `A' + 5` attributes and `r_e·(E' + 8) + 2·r_d` rule calls
 *   (`judgeWork`, held for the 1EdTech corpus by `admit.budget.test.ts`).
 *
 * Each call's work equals the bound its own trees state, counted by their shape alone (the read's
 * root, and the tree admission's reader makes of the converted text, `canonicalOf`), and every
 * round's work the first's. A second parse, a second walk or a second judgment is a count above
 * the bound and fails; the retried parse of a text holding a control character witnesses that the
 * count sees a second parse.
 *
 * The CPU time stays only as a coarse sanity check, each measure a multiple of crust's bare parse
 * of the text the markup pass hands it (`readXml` of `@qti-pie/crust/read.ts`, each `&nbsp;`
 * written as `&#160;`), taken in the same loop. The multiples move with the machine's load by more
 * than a ratchet near them can hold: allocation-heavy work inflates more than the parse under
 * contention. Each figure is this thread's CPU, user and system together
 * (`process.threadCpuUsage`), over all of its rounds after a warm-up, never one round's: a parse
 * of a few dozen microseconds can read as none under contention, where the thread's clock advances
 * by the scheduler's tick; Linux splits a thread's time between user and system by sampling at that
 * tick, so either share alone is a sample, and the read spends a real share in the kernel.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { int, map } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { readXml } from "@qti-pie/crust/read.ts";
import type { Element } from "@qti-pie/crust/tree.ts";
import type { JudgeWork } from "@qti-pie/qti/grammar/judge.ts";
import { documentRules, elementRules } from "@qti-pie/qti/grammar/judge-rules.ts";
import { canonicalOf } from "@qti-pie/qti/import/admit.ts";
import { PackagePath } from "@qti-pie/qti/qti/limits.ts";
import { Duration, Effect, Option } from "effect";
import { noMungedStructure, type Munged } from "#qti-history/munged.ts";
import { documentNameOf } from "#qti-history/name.ts";
import { noMediaVerdicts, publishFactsOf } from "#qti-history/publish.ts";
import { readSentXml } from "#qti-history/sent.ts";
import type { SentReadWork } from "#qti-history/sent.ts";
import type { PublishWork } from "#qti-history/publish.ts";

/**
 * A coarse ceiling on a sent document's read, as a multiple of crust's parse of its text: a sanity
 * bound kept far from the noise, never the budget, which is the read's work count.
 *
 * @derivation ten times the most measured on user and system CPU, 3.266, rounded up
 * @measure the CPU, user and system together, of 60 runs after 40 of each, over the sample, at
 *   seed 763711628, at bounded load (four CPUs' quota, load average 33 to 44 on metis-box's 64)
 * @observed 1.51 to 2.47 over six runs (2026-12-14,
 *   ~/.cache/qti-pie/BC/logs/v1-clock-measure.log); 1.43 to 3.27 as the median of one run's
 *   readings (lane D5, ~/.cache/metis/GATE-SUITES-scratch/clock-measure.log), where a ceiling of 3
 *   failed for the same code
 */
const READ_SANITY = 33;

/**
 * A coarse ceiling on a version's read and facts, as a multiple of crust's parse of its text: a
 * sanity bound kept far from the noise, never the budget, which is the version's work count.
 *
 * @derivation ten times the most measured on user and system CPU, 43.818, rounded up
 * @measure the CPU, user and system together, of 60 runs after 40 of each, over the sample, at
 *   seed 763711628, at bounded load (four CPUs' quota, load average 33 to 44 on metis-box's 64)
 * @observed 24.7 to 40.6 over six runs (2026-12-14,
 *   ~/.cache/qti-pie/BC/logs/v1-clock-measure.log); 22.9 to 43.8 as the median of one run's
 *   readings (lane D5, ~/.cache/metis/GATE-SUITES-scratch/clock-measure.log)
 */
const VERSION_SANITY = 439;

/**
 * How many times each measure runs before it is read, and how many runs its reading spans.
 */
const WARM = 40;
const ROUNDS = 60;

/**
 * An item shaped as LearnWith's: a prompt of `paragraphs` paragraphs with emphasis and `&nbsp;`,
 * four choices, each a paragraph, and modal feedback.
 *
 * @param identifier - The item's identifier.
 * @param paragraphs - How many paragraphs the prompt holds.
 * @returns The item's text, its XML declaration first.
 */
const itemOf = (identifier: string, paragraphs: number) => {
  const paragraph = (k: number) =>
    `<p>Paragraph ${String(k)} of the passage: the <strong>number line</strong> runs from 0 to 1,&nbsp;and each <em>unit fraction</em> sits at its own mark, so a student reads where 1/${String(k + 2)} lands before choosing.</p>`;
  const choice = (id: string, k: number) =>
    `<qti-simple-choice identifier="${id}"><p>The mark at 1/${String(k + 2)}, which is ${String(k)} of ${String(k + 2)} equal parts&nbsp;from zero.</p></qti-simple-choice>`;

  return `<?xml version="1.0" encoding="UTF-8"?>\n<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${identifier}" title="Number Line Question" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"/><qti-item-body><div>${Array.from({ length: paragraphs }, (_, k) => paragraph(k)).join("")}</div><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-prompt><p>Which mark shows the fraction?</p></qti-prompt>${["A", "B", "C", "D"].map(choice).join("")}</qti-choice-interaction></qti-item-body><qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/><qti-modal-feedback outcome-identifier="FEEDBACK" identifier="A" show-hide="show"><qti-content-body><p>Count the equal parts&nbsp;from zero to the mark.</p></qti-content-body></qti-modal-feedback></qti-assessment-item>`;
};

/**
 * The sample's items, by how many paragraphs their prompt holds: 16, 32, 48 and 64, from about 5
 * KB, past the dump's median of 4 KB, to about 14 KB, its largest items'.
 */
const paragraphsDrawn = map(int(1, 4), (k) => k * 16);

/**
 * Where a sample item's size falls: under 8 KB, where the dump's items mostly fall, or over it.
 *
 * @param bytes - The item's size.
 * @returns Its band.
 */
const bandOf = (bytes: number) => (bytes < 8192 ? "under 8 KB" : "over 8 KB");

const utf8 = (text: string) => new TextEncoder().encode(text);

/**
 * What munge makes of an item: its text, each `&nbsp;` written as the character reference a
 * conversion writes for it.
 *
 * @param sent - The item's text.
 * @returns The munged value.
 */
const mungedOf = (sent: string): Munged => ({
  gapRenames: [],
  interactionType: "choice",
  media: [],
  references: [],
  renames: [],
  repairs: [],
  responseRenames: [],
  responseShifts: [],
  rootTitle: utf8("Number Line Question"),
  rubrics: [],
  sourceRoot: "budget",
  sourceSlots: [],
  structure: noMungedStructure,
  text: sent.slice(sent.indexOf("<qti-assessment-item")).replaceAll("&nbsp;", "&#160;"),
});

/**
 * A live PUT's version of a sent item: its read, then its facts from the read's document.
 *
 * @param sent - The item's text.
 * @returns The read and the facts.
 */
const versionOf = (sent: string) =>
  Effect.gen(function* version() {
    const read = yield* readSentXml(sent);
    const { content, document } = read;
    const facts = yield* publishFactsOf(document, mungedOf(sent), {
      columns: Option.none(),
      identifier: "budget",
      kind: "item",
      received: sent,
      row: Option.some({
        body: utf8(JSON.stringify({ identifier: "budget" })),
        content: utf8(JSON.stringify(content)),
        title: utf8("Number Line Question"),
      }),
      verdicts: noMediaVerdicts,
    });
    return { facts, read };
  });

/**
 * The work a version did: its read's and its facts'.
 */
interface VersionWork {
  readonly facts: PublishWork;
  readonly read: SentReadWork;
}

/**
 * The elements of a crust tree, counted by its shape: the element and each element below it.
 *
 * @param element - The tree's root.
 * @returns How many elements it holds.
 */
const elementsIn = (element: Element): number =>
  1 +
  element.children.reduce(
    (sum, child) => sum + (child.kind === "element" ? elementsIn(child) : 0),
    0,
  );

/**
 * A node of the tree admission's reader makes, as far as its shape tells its size: an element
 * holds attributes and children, a character node neither.
 */
interface Shaped {
  readonly _tag: string;
  readonly attributes?: readonly unknown[];
  readonly children?: readonly Shaped[];
}

/**
 * Count an admitted tree's elements, element-held children and attributes, by its shape alone.
 *
 * @param node - The tree's root element.
 * @returns Its size.
 */
const sizeOf = (
  node: Shaped,
): { readonly attributes: number; readonly children: number; readonly elements: number } => {
  if (node.attributes === undefined || node.children === undefined) {
    return { attributes: 0, children: 0, elements: 0 };
  }

  return node.children.map(sizeOf).reduce(
    (sum, child) => ({
      attributes: sum.attributes + child.attributes,
      children: sum.children + child.children,
      elements: sum.elements + child.elements,
    }),
    { attributes: node.attributes.length, children: node.children.length, elements: 1 },
  );
};

/**
 * The size of the manifest a publish of one document and no media admits beside it: `manifest`,
 * `metadata`, `schema`, `schemaversion`, `organizations`, `resources`, `resource` and `file`; the
 * two texts and the six element children held by an element; and the manifest's `identifier`,
 * the resource's `identifier`, `type` and `href`, and the file's `href`.
 */
const manifestSize = { attributes: 5, children: 9, elements: 8 } as const;

/**
 * The work the bound states for a version of a sent text: the read's one parse and one scan and one
 * build of each of its elements, and the facts' one parse of the converted text and the judge's
 * one judgment of each node and attribute of the manifest's and the document's trees.
 *
 * @param root - The sent text's tree, as the read made it.
 * @param admitted - The converted text's root, as admission's reader makes it.
 * @returns The work.
 */
const boundOf = (root: Element, admitted: Shaped): VersionWork => {
  const sent = elementsIn(root);
  const document = sizeOf(admitted);
  const elements = document.elements + manifestSize.elements;
  const judge: JudgeWork = {
    attributes: document.attributes + manifestSize.attributes,
    children: document.children + manifestSize.children,
    elements,
    rules: elements * elementRules.length + 2 * documentRules.length,
  };

  return { facts: { judge, parses: 1 }, read: { parses: 1, scanned: sent, valued: sent } };
};

/**
 * This thread's CPU, user and system together, in microseconds, read exactly (the testing
 * library's `threadUsageNow`: the process's reading first brings the thread's up to date). Linux
 * samples the split between the two at the scheduler's tick, so only their sum is the thread's
 * time.
 *
 * @returns The CPU.
 */
const workNow = (): number => {
  process.cpuUsage();
  const { system, user } = process.threadCpuUsage();
  return user + system;
};

/**
 * The CPU, user and system together, of {@link ROUNDS} runs of `run`, read once over all of them,
 * after {@link WARM} runs.
 *
 * @param run - What is measured.
 * @returns The CPU, in microseconds.
 */
const cpuOf = (run: () => void): number => {
  for (let k = 0; k < WARM; k += 1) {
    run();
  }
  const start = workNow();
  for (let k = 0; k < ROUNDS; k += 1) {
    run();
  }
  return workNow() - start;
};

describe("a live PUT's version", () => {
  it.effect("does the work its bound states, one parse and one walk of each tree", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "an item shaped as LearnWith's of 16, 32, 48 and 64 prompt paragraphs, about 5 KB to 14 KB",
          caseHang: Duration.minutes(5),
          coverage: requiredInSpace<ReturnType<typeof bandOf>>(["under 8 KB", "over 8 KB"]),
          generator: paragraphsDrawn,
          literal: (paragraphs) => `${String(paragraphs)} paragraphs`,
          oracle: {
            kind: "specification",
            name: "the read is one parse, one scan and one build of each element; the facts one parse of the converted text and one judgment of each node and attribute of its trees; the CPU at most READ_SANITY and VERSION_SANITY times the parse",
          },
          suite: "timeback/version-budget",
        },
        (paragraphs, c) =>
          Effect.gen(function* versionCase() {
            const sent = itemOf(documentNameOf("budget"), paragraphs);
            c.note(bandOf(utf8(sent).length));
            const admitted = yield* canonicalOf({
              bytes: utf8(mungedOf(sent).text),
              path: PackagePath.make("item.xml"),
            });
            const works: VersionWork[] = [];
            for (let round = 0; round < ROUNDS; round += 1) {
              const { facts, read } = yield* versionOf(sent);
              const work: VersionWork = { facts: facts.work, read: read.work };
              assert.deepStrictEqual(
                work,
                boundOf(read.root, admitted.tree.root),
                `the version's work at round ${String(round)}, its bound`,
              );
              works.push(work);
            }
            assert.deepStrictEqual(
              works,
              works.map(() => works[0]),
              "every round's work is the first's",
            );

            const passed = utf8(sent.replaceAll("&nbsp;", "&#160;"));
            const parse = cpuOf(() => Effect.runSync(readXml(passed)));
            const read = cpuOf(() => Effect.runSync(readSentXml(sent)));
            const version = cpuOf(() => Effect.runSync(versionOf(sent)));
            const at = `${String(utf8(sent).length)} bytes, ${String(ROUNDS)} runs each: the parse ${String(parse)} µs, the read ${String(read)} µs, the version ${String(version)} µs`;
            assert.isAtMost(read / parse, READ_SANITY, `the read, ${at}`);
            assert.isAtMost(version / parse, VERSION_SANITY, `the version, ${at}`);
          }),
      ),
    ),
  );

  it.effect(
    "counts a second parse where the first refuses a text holding a control character",
    () =>
      Effect.gen(function* secondParse() {
        const clean = itemOf(documentNameOf("budget"), 16);
        const held = clean.replace("Paragraph 0", "Paragraph\u0001 0");
        const once = yield* readSentXml(clean);
        const twice = yield* readSentXml(held);
        assert.deepStrictEqual(once.work, {
          parses: 1,
          scanned: elementsIn(once.root),
          valued: elementsIn(once.root),
        });
        assert.deepStrictEqual(twice.work, { ...once.work, parses: 2 });
      }),
  );
});
