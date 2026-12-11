/**
 * Test support: growth checks, which tell a computation that grows linearly with its input from
 * one that grows quadratically, by how much more it does on {@link growthFactor} times the input.
 * {@link growthRatio} measures the thread CPU time it takes, which sees every step, a builtin's
 * inside itself among them, such as the regex engine's or bigint arithmetic's. Plate counts the
 * blocks of JavaScript instead where a computation's growth lives in JavaScript
 * (`blockGrowth`, `#plate/test/growth.ts`), a number that is the same on every run and under any
 * load. {@link cpuRatio}, the measurement both rest on, also holds a computation to a budget
 * against its floor, a cheaper computation on the same input.
 *
 * @module
 */
import { threadCpuUsage } from "node:process";
import { Effect } from "effect";

/**
 * How many times as large the second input of a growth check is: a linear computation then does
 * about 8 times as much on it, and a quadratic one about 64 times.
 */
export const growthFactor = 8;

/**
 * The most a computation's time may grow by on {@link growthFactor} times the input, 4 times linear
 * and half of quadratic, so a busy machine neither fails a linear computation nor passes a
 * quadratic one.
 */
export const growthLimit = 32;

/**
 * How many samples of each computation a timing takes, alternating the two, before it adds up each
 * one's thread CPU: a busy spell that slows one sample slows its neighbor of the other
 * computation too, and the sums over eight pairs move a few percent under load where one pair's
 * cheapest sample moves by half.
 */
const ratioRounds = 8;

/**
 * The least thread CPU, in milliseconds, a sample accumulates. The thread clock advances in steps
 * of up to a scheduler tick, 1 ms on Linux at `CONFIG_HZ=1000`, so a computation of a millisecond
 * or less often reads 0 ms and any reading may be a tick off. A sample's reading is then never 0,
 * and within 4% of its time at that tick, or 16% at the 4 ms tick of `CONFIG_HZ=250`: inside a
 * growth check's margin of 4 times either way.
 */
const sampleMillis = 25;

/**
 * A sample of a computation: how many times it ran in a row, and the thread CPU those runs took
 * together, at least {@link sampleMillis}.
 */
interface Sample {
  readonly millis: number;
  readonly runs: number;
}

/**
 * Run a computation a number of times in a row and measure the CPU time this thread spent on the
 * runs, which a busy machine inflates far less than wall-clock time: the time other processes hold
 * the CPU is not counted. Effect's `Clock` reads wall-clock time only, so the thread's own clock is
 * read from Node.
 *
 * @param work The computation.
 * @param runs How many times to run it.
 * @returns The thread's CPU time over the runs, in milliseconds.
 * @see https://nodejs.org/api/process.html#processthreadcpuusagepreviousvalue
 */
const threadMillis = (work: () => void, runs: number): number => {
  const before = threadCpuUsage();
  for (let run = 0; run < runs; run += 1) {
    work();
  }

  const { system, user } = threadCpuUsage(before);

  return (system + user) / 1000;
};

/**
 * Take a sample of a computation: run it a number of times in a row, and double that number until
 * the runs together accumulate {@link sampleMillis} of thread CPU. Each run's share of the sample
 * is then a time the thread clock can tell apart from 0, however short one run is.
 *
 * @param work The computation.
 * @param runs How many times to run it first: 1, or the runs an earlier sample of it took.
 * @returns The first sample of at least {@link sampleMillis}.
 */
const sampleOf = (work: () => void, runs: number): Sample => {
  let sample: Sample = { millis: threadMillis(work, runs), runs };
  while (sample.millis < sampleMillis) {
    const doubled = sample.runs * 2;
    sample = { millis: threadMillis(work, doubled), runs: doubled };
  }

  return sample;
};

/**
 * Measure how many times the CPU time of one computation another takes: take one sample of each to
 * warm both, then alternate {@link ratioRounds} samples of each and divide the thread CPU per run
 * the work's samples add up to by the baseline's. Each sample lasts at least {@link sampleMillis},
 * a shorter run repeated as many times in a row as reach it, and a computation's later samples
 * start at the runs its last one took.
 *
 * The thread CPU of a computation moves with the load other processes put on the machine (caches
 * shared with them, the timing of collections), and moves the two computations alike only when
 * they run close together; summing many alternating pairs, rather than keeping each one's
 * cheapest sample, holds the ratio to a few percent of its value on an idle machine.
 *
 * @param baseline The computation the other is measured against.
 * @param work The computation measured.
 * @returns How many times as long one run of `work` took as one run of `baseline`.
 */
export const cpuRatio = (baseline: () => void, work: () => void): Effect.Effect<number> =>
  Effect.sync(() => {
    let baselineSample = sampleOf(baseline, 1);
    let workSample = sampleOf(work, 1);
    let baselineMillis = 0;
    let baselineRuns = 0;
    let workMillis = 0;
    let workRuns = 0;
    for (let round = 0; round < ratioRounds; round += 1) {
      baselineSample = sampleOf(baseline, baselineSample.runs);
      workSample = sampleOf(work, workSample.runs);
      baselineMillis += baselineSample.millis;
      baselineRuns += baselineSample.runs;
      workMillis += workSample.millis;
      workRuns += workSample.runs;
    }

    return workMillis / workRuns / (baselineMillis / baselineRuns);
  });

/**
 * Measure how a computation's CPU time grows with its input: {@link cpuRatio} of the computation
 * on a larger input, {@link growthFactor} times as large in a growth check, to the computation on
 * a smaller one.
 *
 * @param fewer The computation on the smaller input, which may run many times.
 * @param more The computation on the larger input, which may run more than once.
 * @returns How many times as long one run of `more` took as one run of `fewer`.
 */
export const growthRatio = (fewer: () => void, more: () => void): Effect.Effect<number> =>
  cpuRatio(fewer, more);
