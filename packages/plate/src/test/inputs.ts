/**
 * Plate's public inputs, which its suite fetches itself: the global setup its Vitest configuration
 * runs before every other one puts each in the cache, `~/.cache/qti-pie/`, checked against its
 * SHA-256 pin (`@qti-pie/inputs`). They are 1EdTech's QTI 3 examples, the tarball and its
 * extraction, which the corpus tests read (`#plate/test/corpus.ts`); QTI 3's shared vocabulary,
 * whose classes the read-aloud check's suite walks (`#plate/alpha/read-aloud-recorded.test.ts`);
 * and the General Decimal Arithmetic test vectors of the four operations, the calculator
 * evaluator's oracle (`#plate/alpha/calculator.test.ts`).
 *
 * Run by itself, `node src/test/inputs.ts` from `packages/plate` fetches them the same way and
 * writes what it did with each.
 *
 * @module
 */
import { examplesCorpus, examplesTarball } from "@qti-pie/inputs/examples.ts";
import { download, renderHeld } from "@qti-pie/inputs/inputs.ts";
import type { Download, Input, RenderHeld } from "@qti-pie/inputs/inputs.ts";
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
 * The General Decimal Arithmetic Specification's test vectors (Cowlishaw, IBM) of addition,
 * subtraction, multiplication and division, as CPython's `decimal` suite carries them, pinned at
 * CPython v3.13.0 on 2026-12-12: each case an operation, its operands, the context's precision and
 * rounding, and the result.
 */
export const decimalArithmetic: Readonly<
  Record<"add" | "divide" | "multiply" | "subtract", Download>
> = {
  add: download({
    path: "dectest/cpython-v3.13.0/add.decTest",
    sha256: "c807ff5789d9236766419d5da5e6e2b07229a255f3bb5746169d3e1b00ddfc6a",
    url: "https://raw.githubusercontent.com/python/cpython/v3.13.0/Lib/test/decimaltestdata/add.decTest",
  }),
  divide: download({
    path: "dectest/cpython-v3.13.0/divide.decTest",
    sha256: "489bc96d1116a30f307df03858b93b9771b444ade53cd13799995d5883f92528",
    url: "https://raw.githubusercontent.com/python/cpython/v3.13.0/Lib/test/decimaltestdata/divide.decTest",
  }),
  multiply: download({
    path: "dectest/cpython-v3.13.0/multiply.decTest",
    sha256: "c7fe6fd25c1984823d905ce7a72eb1f5a8e80c79ec324b1c51cf6bb26ee59caf",
    url: "https://raw.githubusercontent.com/python/cpython/v3.13.0/Lib/test/decimaltestdata/multiply.decTest",
  }),
  subtract: download({
    path: "dectest/cpython-v3.13.0/subtract.decTest",
    sha256: "2515e665e0c81f2555f9b19e72cff8e9344e7f2ba25a77d9b87a5c9f58bf0510",
    url: "https://raw.githubusercontent.com/python/cpython/v3.13.0/Lib/test/decimaltestdata/subtract.decTest",
  }),
};

/**
 * Every public input plate's tests read.
 */
export const inputs: readonly Input[] = [
  examplesTarball,
  examplesCorpus,
  sharedVocabulary,
  ...Object.values(decimalArithmetic),
];

/**
 * The global setup: put {@link inputs} in the cache before any test file opens.
 */
export default inputsSetup(inputs);

if (import.meta.main) {
  runInputs(inputs);
}
