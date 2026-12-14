/**
 * V8's precise block coverage of a script, read as the blocks no run of it reached: the frame
 * boot's suite reads it from node:vm runs, and specimen's Chrome reads it from every frame a suite
 * opened (`#specimen/ui/chrome.ts`). Each run's coverage is a tree of ranges, a function's whole
 * range around its blocks' ranges, each with the count of times it ran; a character's count is
 * that of the innermost range around it.
 *
 * @module
 */

/**
 * One range of a script's coverage: its characters, `startOffset` to `endOffset`, and how many
 * times it ran.
 */
export interface CoverageRange {
  readonly count: number;
  readonly endOffset: number;
  readonly startOffset: number;
}

/**
 * V8's coverage of one script in one run, as `Profiler.takePreciseCoverage` gives it: its URL and
 * each function's ranges, the function's own first.
 */
export interface ScriptCoverage {
  readonly functions: readonly { readonly ranges: readonly CoverageRange[] }[];
  readonly url: string;
}

/**
 * Give each character's count in one script's coverage: the count of the innermost range around
 * it, or 0 past every range.
 *
 * @param length The script's length.
 * @param script The script's coverage.
 * @returns Each character's count.
 */
const countsIn = (length: number, script: ScriptCoverage): number[] => {
  const counts = Array.from({ length }, () => 0);
  const ranges = script.functions
    .flatMap((each) => each.ranges)
    .toSorted(
      (one, other) => one.startOffset - other.startOffset || other.endOffset - one.endOffset,
    );

  for (const range of ranges) {
    counts.fill(range.count, range.startOffset, range.endOffset);
  }

  return counts;
};

/**
 * Give the length of the script a coverage covers: the end of its widest range, the script's own.
 *
 * @param script The script's coverage.
 * @returns Its length.
 */
export const coveredLength = (script: ScriptCoverage): number => {
  let longest = 0;

  for (const range of script.functions.flatMap((each) => each.ranges)) {
    longest = Math.max(longest, range.endOffset);
  }

  return longest;
};

/**
 * Merge many runs' coverage of one script into one: each character's count the sum of its count
 * in each run, written as the script's whole range and a range for each stretch of one count
 * within it.
 *
 * @param url The script's URL.
 * @param length The script's length.
 * @param scripts Each run's coverage of it.
 * @returns One coverage of it.
 */
export const mergedCoverage = (
  url: string,
  length: number,
  scripts: readonly ScriptCoverage[],
): ScriptCoverage => {
  const counts = Array.from({ length }, () => 0);

  for (const script of scripts) {
    for (const [at, count] of countsIn(length, script).entries()) {
      counts[at] = (counts[at] ?? 0) + count;
    }
  }

  const ranges: CoverageRange[] = [{ count: 0, endOffset: length, startOffset: 0 }];
  let start = 0;

  for (const [at, count] of [...counts, -1].entries()) {
    if (at > 0 && count !== counts[at - 1]) {
      ranges.push({ count: counts[at - 1] ?? 0, endOffset: at, startOffset: start });
      start = at;
    }
  }

  return { functions: [{ ranges }], url };
};

/**
 * Give the source of each block of a script that no run of it ran, by V8's block coverage of every
 * run of the script: a block is unrun where every run's count for it is 0.
 *
 * @param source The script's source.
 * @param scripts The coverage of each run of it.
 * @returns Each unrun block's source, trimmed, after the source just before it; whitespace alone
 *   dropped.
 */
export const unrunBlocks = (
  source: string,
  scripts: readonly ScriptCoverage[],
): readonly string[] => {
  const counts = mergedCoverage("", source.length, scripts).functions.flatMap((each) =>
    each.ranges.slice(1),
  );
  const blocks: string[] = [];

  for (const range of counts) {
    const block = source.slice(range.startOffset, range.endOffset).trim();

    if (range.count === 0 && block !== "") {
      blocks.push(
        `${source.slice(Math.max(0, range.startOffset - 60), range.startOffset).trimStart()} ⟨${block}⟩`,
      );
    }
  }

  return blocks;
};
