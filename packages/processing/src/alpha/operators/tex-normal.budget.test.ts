/**
 * The work budget of tex-normal (alpha/operators/tex-normal.ts): linear in the text's length, a
 * constant per rule, on every adversarial run whose old fixpoint was quadratic or worse (a run of
 * `\frac12`, nested fractions, vulgar fractions, white space, braces, the punctuation T-8 strips a
 * character a pass, backslashes T-1 halves, `\left` chains, nested text commands, roots, scripts,
 * primes, thin spaces, empty templates, escaped braces). Counted as work, never as time: V8's
 * precise coverage counts each block of tex-normal's module each time it runs, from zero at each
 * take, so the machine's load never moves the count.
 *
 * A run of k repetitions costs w(k). A linear count, w(k) = a·k + b, adds the same work for each
 * repetition however many came before: (w(10k) − w(2k)) / 8 equals w(2k) − w(k). A count of
 * k·ln k adds a quarter more for each later one at these sizes (6.39 against 5.08 at k = 40), and
 * a quadratic four times more, so the budget holds the later marginal within a tenth of the
 * earlier, under half the smallest gap.
 *
 * @module
 */
import type { Profiler } from "node:inspector";
import { Session } from "node:inspector/promises";
import { assert, describe, it } from "vitest";
import { texNormal } from "#processing/alpha/operators/tex-normal.ts";

/**
 * The adversarial runs, each of `count` repetitions, by name.
 */
const runs: readonly (readonly [string, (count: number) => string])[] = [
  ["\\frac12 a run", (count) => "\\frac12".repeat(count)],
  ["\\frac{1}{2}+ a run", (count) => "\\frac{1}{2}+".repeat(count)],
  [
    "fractions nested in numerators",
    (count) => `${"\\frac{".repeat(count)}1${"}{2}".repeat(count)}`,
  ],
  [
    "fractions nested in denominators",
    (count) => `${"\\frac{1}{".repeat(count)}2${"}".repeat(count)}`,
  ],
  [
    "a numeral nested in fractions",
    (count) => `${"\\frac{".repeat(count)}${"1".repeat(count)}${"}{1}".repeat(count)}`,
  ],
  ["vulgar fractions", (count) => "½".repeat(count)],
  ["mixed numbers", (count) => "1½ ".repeat(count)],
  ["a numeral before a fraction", (count) => `${"1 ".repeat(count)}\\frac12`],
  ["white space", (count) => `${" ".repeat(count)}x`],
  ["white space before an operator", (count) => `x${" ".repeat(count)}+`],
  ["relations", (count) => "x \\le y ".repeat(count)],
  ["nested braces", (count) => `${"{".repeat(count)}${"}".repeat(count)}`],
  ["final punctuation", (count) => `x${".".repeat(count)}`],
  ["leading =", (count) => `${"=".repeat(count)}x`],
  ["e.g. frames", (count) => `${"e.g.".repeat(count)}1`],
  ["parenthesised e.g. frames", (count) => `${"(e.g.".repeat(count)}1${")".repeat(count)}`],
  ["backslashes", (count) => `${"\\".repeat(count)}x`],
  ["backslashes before a brace", (count) => `${"\\".repeat(count)}{x}`],
  ["\\left chains", (count) => `${"\\lef".repeat(count)}\\left ${"t ".repeat(count)}`],
  ["nested text commands", (count) => `${"\\text{".repeat(count)}x${"}".repeat(count)}`],
  ["fractions in a text command", (count) => `\\text{${"\\frac12".repeat(count)}{x}}`],
  ["roots", (count) => "\\sqrt12".repeat(count)],
  ["roots with indices", (count) => "\\sqrt[3]2".repeat(count)],
  ["unclosed indices", (count) => `${"\\sqrt[".repeat(count)}x`],
  ["scripts", (count) => "x^{2}".repeat(count)],
  ["primes", (count) => "\\prime".repeat(count)],
  ["quotes", (count) => "'".repeat(count)],
  ["thin spaces", (count) => `\\alpha${"\\,".repeat(count)}x`],
  ["empty templates inside a command", (count) => `\\fr${"\\frac{}{}".repeat(count)}ac12`],
  ["escaped empty scripts", (count) => `${"\\^{".repeat(count)}${"}".repeat(count)}{x}`],
  ["closing braces after an escape", (count) => `\\frac{\\\\${"}".repeat(count)}{x}`],
];

/**
 * The repetitions of the smallest run measured.
 */
const fewest = 40;

/**
 * The blocks of tex-normal's module run while `work` runs, by V8's precise coverage.
 *
 * @param session - An inspector session whose precise block counts are on.
 * @param work - The work.
 * @returns The count.
 */
const blocksOf = async (session: Session, work: () => unknown): Promise<number> => {
  await session.post("Profiler.takePreciseCoverage");
  work();
  const { result } = await session.post("Profiler.takePreciseCoverage");

  return result
    .filter((script: Profiler.ScriptCoverage) =>
      script.url.endsWith("/alpha/operators/tex-normal.ts"),
    )
    .flatMap((script) => script.functions)
    .flatMap((fn) => fn.ranges)
    .reduce((n, range) => n + range.count, 0);
};

/**
 * The runs over budget: those where each repetition from 2k to 10k adds more than a tenth more
 * blocks than each from k to 2k, with what each added.
 *
 * @param session - An inspector session whose precise block counts are on.
 * @returns Each such run's report.
 */
const overBudget = async (session: Session): Promise<readonly string[]> => {
  const over: string[] = [];
  for (const [name, run] of runs) {
    const once = await blocksOf(session, () => texNormal(run(fewest)));
    const twice = await blocksOf(session, () => texNormal(run(2 * fewest)));
    const tenfold = await blocksOf(session, () => texNormal(run(10 * fewest)));
    const early = twice - once;
    const late = (tenfold - twice) / 8;
    if (late > early * 1.1) {
      over.push(
        `${name}: each repetition from ${2 * fewest} to ${10 * fewest} adds ${late} blocks, from ${fewest} to ${2 * fewest} ${early}`,
      );
    }
  }

  return over;
};

describe("tex-normal's work budget", () => {
  it("adds the same work for each repetition of every adversarial run, at 10k as at 2k", async () => {
    const session = new Session();
    session.connect();
    await session.post("Profiler.enable");
    await session.post("Profiler.startPreciseCoverage", { callCount: true, detailed: true });
    assert.deepStrictEqual(
      await overBudget(session),
      [],
      "no run's work grows faster than its length",
    );
    await session.post("Profiler.stopPreciseCoverage");
    session.disconnect();
  });
});
