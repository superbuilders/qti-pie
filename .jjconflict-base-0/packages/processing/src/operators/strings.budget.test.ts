/**
 * The work budget of `qti-pattern-match` (operators/strings.ts): a literal pattern is read, its NFA
 * built and its matcher made once, where its document compiles, and none of it where an answer is
 * graded. Counted as work, never as time: V8's precise coverage counts each call of grizzle-text's
 * xsdPattern, buildNfa and Matcher.of while the item compiles and while answers are graded, and
 * each matcher's subset construction is read from its own count of the work it was charged
 * (Matcher.spent).
 *
 * The item is synthetic, shaped as the typo-tolerant items TimeBack grades (12 literal patterns
 * over one text entry, one of them every one-edit misspelling of a made-up phrase, a class per
 * letter): before car 5 a warm grading of such an item read and built its patterns at every
 * evaluation and took ~250 ms, 53% of it reading the patterns.
 *
 * @module
 */
import type { Profiler } from "node:inspector";
import { Session } from "node:inspector/promises";
import { Matcher } from "@bjornpagen/grizzle-text/regex/match";
import { assert, describe, it } from "vitest";
import { compiledFrom, gradedOnce } from "#processing/test/xml.ts";
import { textValue } from "#processing/value.ts";

/**
 * The functions whose calls the budget counts, by their module's path and their name: the
 * reading of a pattern, its NFA, its matcher.
 */
const counted = [
  { file: "/regex/xsd.ts", name: "xsdPattern" },
  { file: "/regex/nfa.ts", name: "buildNfa" },
  { file: "/regex/match.ts", name: "of" },
] as const;

/**
 * The calls of one counted function in a take of the coverage.
 *
 * @param result - The take's scripts.
 * @param site - The function.
 * @returns Its calls.
 */
const callsIn = (
  result: readonly Profiler.ScriptCoverage[],
  site: (typeof counted)[number],
): number =>
  result
    .filter((script) => script.url.endsWith(site.file))
    .flatMap((script) => script.functions)
    .filter((fn) => fn.functionName === site.name)
    .reduce((n, fn) => n + (fn.ranges[0]?.count ?? 0), 0);

/**
 * The calls of each counted function while `work` runs, by V8's precise coverage, which counts
 * each function's calls exactly, from zero at each take.
 *
 * @param session - An inspector session whose precise call counts are on.
 * @param work - The work.
 * @returns Its value, and the calls of xsdPattern, buildNfa and Matcher.of, in that order.
 */
const callsOf = async <A>(
  session: Session,
  work: () => A,
): Promise<readonly [A, readonly number[]]> => {
  await session.post("Profiler.takePreciseCoverage");
  const value = work();
  const { result } = await session.post("Profiler.takePreciseCoverage");

  return [value, counted.map((site) => callsIn(result, site))];
};

/**
 * The matchers a compiled item holds, each once: every `Matcher` its values reach, through its
 * arrays, maps, sets and objects, as grading reads them.
 *
 * @param compiled - The compiled item.
 * @returns Its matchers.
 */
const matchersIn = (compiled: unknown): readonly Matcher[] => {
  const found = new Set<Matcher>();
  const seen = new Set<unknown>();
  const pending: unknown[] = [compiled];
  while (pending.length > 0) {
    const next = pending.pop();
    if (next instanceof Matcher) {
      found.add(next);
      continue;
    }

    if (typeof next !== "object" || next === null || seen.has(next)) {
      continue;
    }

    seen.add(next);
    const members: Iterable<unknown> =
      next instanceof Map || next instanceof Set ? next.values() : Object.values(next);
    for (const member of members) {
      pending.push(member);
    }
  }

  return [...found];
};

const ns = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * A letter matched in either case, as the typo-tolerant patterns write it.
 */
const either = (letter: string): string => `[${letter}${letter.toUpperCase()}]`;

/**
 * A spelling: its letters' classes, joined.
 */
const spelled = (each: readonly string[]): string => each.join("");

/**
 * Every spelling of a word within one edit (a letter dropped, two neighbours swapped, a letter
 * wild), each letter a class of its two cases, as the alternatives of one pattern.
 *
 * @param word - The word, lower case.
 * @returns The alternatives.
 */
const oneEditSpellings = (word: string): readonly string[] => {
  const letters = word.split("");
  const out = new Set<string>([spelled(letters.map(either))]);
  for (const [i] of letters.entries()) {
    out.add(spelled(letters.filter((_, j) => j !== i).map(either)));
    out.add(spelled(letters.map((l, j) => (j === i ? "[A-Za-z]" : either(l)))));
    if (i + 1 >= letters.length) {
      continue;
    }

    const swapped = [...letters];
    [swapped[i], swapped[i + 1]] = [letters[i + 1] ?? "", letters[i] ?? ""];
    out.add(spelled(swapped.map(either)));
  }

  return [...out];
};

/**
 * The long pattern: a number, then a one-edit spelling of either word of a made-up phrase, or of
 * both.
 */
const longPattern = `\\s*7\\s*(${[
  ...oneEditSpellings("lanterns"),
  ...oneEditSpellings("marbles"),
  ...oneEditSpellings("lanterns").map(
    (first) => `${first} ${oneEditSpellings("marbles")[0] ?? ""}`,
  ),
].join("|")})\\.?\\s*`;

/**
 * The item's literal patterns: the long one, then short checks of the kind such items make.
 */
const patterns: readonly string[] = [
  longPattern,
  "[^\\\\\\^*/+=<>]*",
  ".*\\d\\s*%.*",
  ".*\\d\\.\\d.*",
  ".*\\([^)]*[\\d+\\-*/][^)]*\\).*",
  "\\s*\\d+\\s*",
  "[A-Za-z ]+",
  "\\w+(\\s+\\w+)*",
  ".*\\p{Lu}.*",
  "\\s*-?\\d+(\\.\\d+)?\\s*",
  ".*[?!].*",
  "[^\\d]*",
];

/**
 * An XML attribute's text.
 */
const attribute = (text: string): string =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/**
 * An item of `written` patterns, in that order: one text entry; SCORE counts the patterns the
 * answer matches, one point a pattern.
 */
const itemOf = (written: readonly string[]): string =>
  `<qti-assessment-item xmlns="${ns}" identifier="syn-pattern-budget" title="t" adaptive="false" time-dependent="false"><qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="${written.length}"/><qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body><qti-response-processing>${written
    .map(
      (pattern) =>
        `<qti-response-condition><qti-response-if><qti-pattern-match pattern="${attribute(pattern)}"><qti-variable identifier="RESPONSE"/></qti-pattern-match><qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-base-value base-type="float">1</qti-base-value></qti-sum></qti-set-outcome-value></qti-response-if></qti-response-condition>`,
    )
    .join("")}</qti-response-processing></qti-assessment-item>`;

/**
 * The item: each pattern once.
 */
const item = itemOf(patterns);

/**
 * Answers of the kinds a child types: right, misspelled, wrong, empty, odd.
 */
const answers: readonly string[] = [
  "7 lanterns",
  "7 Lantrens.",
  "  7 marbels ",
  "7 lanterns marbles",
  "8 lanterns",
  "seven",
  "",
  "3.5% (2+1)",
  "Why? Because!",
  "-12.25",
];

describe("qti-pattern-match's work budget", () => {
  it("reads, builds and determinizes each literal pattern once, at compile, and none of it at any grading", async () => {
    const session = new Session();
    session.connect();
    await session.post("Profiler.enable");
    await session.post("Profiler.startPreciseCoverage", { callCount: true, detailed: false });
    const once = patterns.length;
    const none = [0, 0, 0];

    const [compiled, compiling] = await callsOf(session, () => compiledFrom(item));
    assert.ok(compiled.ok, "the item compiles");
    assert.deepStrictEqual(
      compiling,
      [once, once, once],
      "the compile reads each literal pattern once, builds its NFA once and its matcher once",
    );

    const grade = (answer: string) =>
      gradedOnce(compiled.value, new Map([["RESPONSE", textValue("string", answer)]]), new Map());
    const [scores, grading] = await callsOf(session, () =>
      answers.map((answer) => {
        const graded = grade(answer);
        if ("failure" in graded || graded.result.kind !== "done") {
          return assert.fail(`${JSON.stringify(answer)} grades to a done result`);
        }

        return JSON.stringify(graded.result.outcomes.get("SCORE"));
      }),
    );
    assert.deepStrictEqual(grading, none, "no grading reads a pattern, builds an NFA or a matcher");
    assert.ok(new Set(scores).size > 1, "the patterns decide: the answers do not all score alike");

    const matchers = matchersIn(compiled.value);
    assert.strictEqual(matchers.length, once, "one matcher a pattern, each read at grading");

    const spent = (): number => matchers.reduce((n, matcher) => n + matcher.spent, 0);
    const warm = spent();
    const [, again] = await callsOf(session, () => answers.map(grade));
    assert.strictEqual(
      spent(),
      warm,
      "an answer graded again charges no automaton any work: each reads its table",
    );
    assert.deepStrictEqual(again, none, "and reads and builds nothing");

    await session.post("Profiler.stopPreciseCoverage");
    session.disconnect();
  });

  it("reads, builds and determinizes a pattern an item writes many times once, at compile", async () => {
    const session = new Session();
    session.connect();
    await session.post("Profiler.enable");
    await session.post("Profiler.startPreciseCoverage", { callCount: true, detailed: false });
    const once = patterns.length;
    const [compiled, compiling] = await callsOf(session, () =>
      compiledFrom(itemOf([...patterns, ...patterns, ...patterns])),
    );
    assert.ok(compiled.ok, "the item compiles");
    assert.deepStrictEqual(
      compiling,
      [once, once, once],
      "three copies of each pattern read it once, build its NFA once and its matcher once",
    );

    const plain = compiledFrom(item);
    assert.ok(plain.ok, "the item of each pattern once compiles");

    const scoreOf = (compiledItem: typeof plain.value, answer: string): number => {
      const graded = gradedOnce(
        compiledItem,
        new Map([["RESPONSE", textValue("string", answer)]]),
        new Map(),
      );
      if ("failure" in graded || graded.result.kind !== "done") {
        return assert.fail(`${JSON.stringify(answer)} grades to a done result`);
      }

      const score = graded.result.outcomes.get("SCORE");

      return score?.kind === "single" && score.base === "float"
        ? score.value
        : assert.fail("SCORE is a single float");
    };
    assert.deepStrictEqual(
      answers.map((answer) => scoreOf(compiled.value, answer)),
      answers.map((answer) => scoreOf(plain.value, answer) * 3),
      "each copy of a shared matcher matches as a matcher of its own would",
    );

    await session.post("Profiler.stopPreciseCoverage");
    session.disconnect();
  });
});
