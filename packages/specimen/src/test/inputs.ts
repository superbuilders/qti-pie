/**
 * Specimen's public inputs, which its suite fetches itself: the global setup its Vitest
 * configuration runs before every other one puts each in the cache, `~/.cache/qti-pie/`, checked
 * against its SHA-256 pin (`@qti-pie/inputs`). They are 1EdTech's QTI 3 examples, the tarball and
 * its extraction, which plate's UI suite shows (`#specimen/ui/corpus.ts`).
 *
 * Run by itself, `node src/test/inputs.ts` from `packages/specimen` fetches them the same way and
 * writes what it did with each.
 *
 * @module
 */
import { examplesCorpus, examplesTarball } from "@qti-pie/inputs/examples.ts";
import type { Input } from "@qti-pie/inputs/inputs.ts";
import { inputsSetup, runInputs } from "@qti-pie/inputs/setup.ts";

/**
 * Every public input specimen's tests read.
 */
export const inputs: readonly Input[] = [examplesTarball, examplesCorpus];

/**
 * The global setup: put {@link inputs} in the cache before any test file opens.
 */
export default inputsSetup(inputs);

if (import.meta.main) {
  runInputs(inputs);
}
