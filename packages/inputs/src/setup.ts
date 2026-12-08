/**
 * How a suite fetches its inputs itself: {@link inputsSetup}, the global setup its Vitest
 * configuration runs before every other one, and {@link runInputs}, the same run from the command
 * line (`node src/test/inputs.ts` in the suite's package). Both put the suite's list in the cache
 * with {@link ensureInputs}, on Node's file system and processes, WebCrypto's SHA-256 and `fetch`.
 *
 * @module
 */
import * as NodeRuntime from "@effect/platform-node/NodeRuntime";
import * as NodeServices from "@effect/platform-node/NodeServices";
import { Console, Effect, Layer } from "effect";
import { Digest } from "effect/crypto";
import { FetchHttpClient } from "effect/http";
import { ensureInputs, summaryOf } from "#inputs/inputs.ts";
import type { Input } from "#inputs/inputs.ts";

/**
 * The services {@link ensureInputs} runs on: Node's file system, paths and child processes,
 * WebCrypto's digests, and `fetch`.
 */
const services = Layer.mergeAll(NodeServices.layer, Digest.layerWebCrypto, FetchHttpClient.layer);

/**
 * Put a suite's inputs in the cache and say what the run did.
 *
 * @param inputs - The suite's list.
 * @param each - Whether to write one line per input, its outcome and path, before the summary.
 * @returns Nothing once every input is in the cache as pinned; {@link ensureInputs}'s failure.
 */
const ensureAndSay = Effect.fn("inputs.ensureAndSay")(function* ensureAndSay(
  inputs: readonly Input[],
  each: boolean,
) {
  const report = yield* ensureInputs(inputs);

  if (each) {
    yield* Effect.forEach(
      report.settled,
      ({ outcome, path }) => Console.log(`${outcome.padEnd(8)} ${path}`),
      { discard: true },
    );
  }

  yield* Console.log(summaryOf(report));
}, Effect.provide(services));

/**
 * Make a suite's global setup: the function its Vitest configuration's `globalSetup` runs before
 * any test file opens, which puts the suite's inputs in the cache and writes one line saying what
 * it did.
 *
 * @param inputs - The suite's list.
 * @returns The setup; it rejects with the run's error, whose message names each input that could
 *   not be settled and the repair, so Vitest runs no test of a suite whose inputs are not in place.
 */
export const inputsSetup = (inputs: readonly Input[]) => (): Promise<void> =>
  Effect.runPromise(ensureAndSay(inputs, false));

/**
 * Put a suite's inputs in the cache from the command line, writing each input's outcome and path,
 * then the summary; on failure the process exits non-zero with the run's error.
 *
 * @param inputs - The suite's list.
 */
export const runInputs = (inputs: readonly Input[]): void => {
  NodeRuntime.runMain(ensureAndSay(inputs, true));
};
