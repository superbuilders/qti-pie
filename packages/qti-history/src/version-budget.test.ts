/**
 * The CPU a live PUT's version costs Node's event loop, held to its budget: the sent document's
 * read (`readSentXml` of `#qti-history/sent.ts`) and the version's facts (`publishFactsOf` of
 * `#qti-history/publish.ts`), over a fixed sample of items shaped as LearnWith's (paragraphs,
 * emphasis, `&nbsp;`, four choices, feedback), each measured as a multiple of crust's bare parse of
 * the text the markup pass hands it (`readXml` of `@qti-pie/crust/read.ts`, each `&nbsp;` written
 * as `&#160;`), taken in the same loop, so the machine's speed and its load divide out.
 *
 * The bound, from first principles: a sent document is read in one pass of the parse (about 10 µs
 * a KB, its floor) and one walk of its tree for its JSON `content`; the markup pass before it is a
 * native search from opener to opener, and every other pass over the text (its declaration's cut,
 * its UTF-8, base64 and SHA-256, NFC) is native, about 1 µs a KB. So the read is about twice the
 * parse. Before lane HOT-PUBLISH it was 6 to 13 times the parse over this sample (a markup pass one
 * character at a time through Effect's `String`, an `Effect.gen` per element), and the publish
 * parsed the sent text a second time. Pantry's admission of the converted text is most of the
 * version (lane ADMIT-PERF), so the version's budget is a ceiling over its measured multiple, which
 * falls as admission's cost does.
 *
 * Each figure is user-mode CPU of this thread (`process.threadCpuUsage`), the testing library's
 * measure of work (its `cpu.ts`), the median over rounds after a warm-up, so the JIT has compiled
 * what it runs.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { int, map } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { readXml } from "@qti-pie/crust/read.ts";
import { Duration, Effect, Option } from "effect";
import { noMungedStructure, type Munged } from "#qti-history/munged.ts";
import { documentNameOf } from "#qti-history/name.ts";
import { noMediaVerdicts, publishFactsOf } from "#qti-history/publish.ts";
import { readSentXml } from "#qti-history/sent.ts";

/**
 * The most a sent document's read may cost, as a multiple of crust's parse of its text: one parse
 * and one walk of its tree, about twice the parse; measured at 1.8 to 2.5 times over the sample,
 * and 5.6 to 13.4 times before lane HOT-PUBLISH (2026-12-12), so a return to a pass a character at
 * a time fails it.
 */
const READ_BUDGET = 3;

/**
 * The most a version's read and facts may cost, as a multiple of crust's parse of its text:
 * measured at 33 to 56 times over the sample, and 40 to 68 times before lane HOT-PUBLISH
 * (2026-12-12), pantry's admission most of it. Lower it as admission's cost falls.
 */
const VERSION_BUDGET = 70;

/**
 * How many times each measure runs before it is read, and how many readings its median is taken
 * over.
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
 * @returns The facts.
 */
const versionOf = (sent: string) =>
  Effect.gen(function* version() {
    const { content, document } = yield* readSentXml(sent);
    return yield* publishFactsOf(document, mungedOf(sent), {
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
  });

/**
 * This thread's user-mode CPU, in microseconds, read exactly (the testing library's
 * `threadUsageNow`: the process's reading first brings the thread's up to date).
 *
 * @returns The CPU.
 */
const workNow = (): number => {
  process.cpuUsage();
  return process.threadCpuUsage().user;
};

/**
 * The median user-mode CPU of one run of `run`, over {@link ROUNDS} readings after {@link WARM}
 * runs.
 *
 * @param run - What is measured.
 * @returns The median, in microseconds.
 */
const medianOf = (run: () => void): number => {
  for (let k = 0; k < WARM; k += 1) {
    run();
  }
  const readings = Array.from({ length: ROUNDS }, () => {
    const start = workNow();
    run();
    return workNow() - start;
  }).toSorted((left, right) => left - right);
  return readings[Math.floor(ROUNDS / 2)] ?? Number.POSITIVE_INFINITY;
};

describe("a live PUT's version", () => {
  it.effect("costs at most its budget's multiple of crust's parse of the sent text", (ctx) =>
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
            name: "the read is one parse and one walk of the tree, about twice the parse (READ_BUDGET); the version at most VERSION_BUDGET times the parse",
          },
          suite: "timeback/version-budget",
        },
        (paragraphs, c) =>
          Effect.sync(() => {
            const sent = itemOf(documentNameOf("budget"), paragraphs);
            c.note(bandOf(utf8(sent).length));
            const passed = utf8(sent.replaceAll("&nbsp;", "&#160;"));
            const parse = medianOf(() => Effect.runSync(readXml(passed)));
            const read = medianOf(() => Effect.runSync(readSentXml(sent)));
            const version = medianOf(() => Effect.runSync(versionOf(sent)));
            const at = `${String(utf8(sent).length)} bytes: the parse ${String(parse)} µs, the read ${String(read)} µs, the version ${String(version)} µs`;
            assert.isAtMost(read / parse, READ_BUDGET, `the read, ${at}`);
            assert.isAtMost(version / parse, VERSION_BUDGET, `the version, ${at}`);
          }),
      ),
    ),
  );
});
