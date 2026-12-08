/**
 * Pantry's public inputs, which its suite fetches itself: the global setup its Vitest configuration
 * runs before every other one puts each in the cache, `~/.cache/qti-pie/`, checked against its
 * SHA-256 pin (`@qti-pie/inputs`). They are the pinned XSDs (`#pantry/vocab/derive/sources.ts`),
 * the specifications and their text renderings (`#pantry/test/spec-cache/pins.ts`), and 1EdTech's
 * QTI 3 examples tarball, which the fixtures are made from (`#pantry/test/fixtures.ts`).
 *
 * Run by itself, `node src/test/inputs.ts` from `packages/pantry` fetches them the same way and
 * writes what it did with each.
 *
 * @module
 */
import { examplesTarball } from "@qti-pie/inputs/examples.ts";
import { download } from "@qti-pie/inputs/inputs.ts";
import type { Input } from "@qti-pie/inputs/inputs.ts";
import { inputsSetup, runInputs } from "@qti-pie/inputs/setup.ts";
import { specPins } from "#pantry/test/spec-cache/pins.ts";
import { sourcePaths, sources, xsdFolder } from "#pantry/vocab/derive/sources.ts";

/**
 * Every public input pantry's tests read, the XSDs first.
 */
export const inputs: readonly Input[] = [
  ...sourcePaths.map((path) => download({ path: `${xsdFolder}/${path}`, ...sources[path] })),
  ...specPins,
  examplesTarball,
];

/**
 * The global setup: put {@link inputs} in the cache before any test file opens.
 */
export default inputsSetup(inputs);

if (import.meta.main) {
  runInputs(inputs);
}
