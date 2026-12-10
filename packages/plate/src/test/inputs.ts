/**
 * Plate's public inputs, which its suite fetches itself: the global setup its Vitest configuration
 * runs before every other one puts each in the cache, `~/.cache/qti-pie/`, checked against its
 * SHA-256 pin (`@qti-pie/inputs`). They are 1EdTech's QTI 3 examples, the tarball and its
 * extraction, which the corpus tests read (`#plate/test/corpus.ts`), and QTI 3's shared vocabulary,
 * whose classes the read-aloud check's suite walks (`#plate/alpha/read-aloud-recorded.test.ts`).
 *
 * Run by itself, `node src/test/inputs.ts` from `packages/plate` fetches them the same way and
 * writes what it did with each.
 *
 * @module
 */
import { examplesCorpus, examplesTarball } from "@qti-pie/inputs/examples.ts";
import { renderHeld } from "@qti-pie/inputs/inputs.ts";
import type { Input, RenderHeld } from "@qti-pie/inputs/inputs.ts";
import { inputsSetup, runInputs } from "@qti-pie/inputs/setup.ts";

/**
 * 1EdTech's QTI 3 Standardized Shared Vocabulary and CSS Classes. IMS serves the page with a token
 * of its own on every request, inside what the recorded `code` command strips, so it is held to its
 * rendering alone: the page's text with its tags removed and its references decoded, a line of the
 * text a line of the page. Pinned as rendered on 2026-12-10.
 */
export const sharedVocabulary: RenderHeld = renderHeld({
  path: "qti301/docs/vocab.html",
  rendering: {
    kind: "code",
    path: "qti301/docs/vocab.txt",
    sha256: "3273b948f743a4b6b0afc99ec0677de8b8747acba86e611d2694f32951ee5875",
  },
  url: "https://www.imsglobal.org/spec/qti/v3p0/vocab/",
});

/**
 * Every public input plate's tests read.
 */
export const inputs: readonly Input[] = [examplesTarball, examplesCorpus, sharedVocabulary];

/**
 * The global setup: put {@link inputs} in the cache before any test file opens.
 */
export default inputsSetup(inputs);

if (import.meta.main) {
  runInputs(inputs);
}
