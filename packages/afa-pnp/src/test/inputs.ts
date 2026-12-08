/**
 * The afa-pnp suite's public inputs, which it fetches itself: the global setup its Vitest
 * configuration runs before every other one puts each in the cache, `~/.cache/qti-pie/`, checked
 * against its SHA-256 pin (`@qti-pie/inputs`). They are the XSD oracle's schemas
 * (`#afa-pnp/test/xsd.ts`) and QTI 3.0's implementation guide, whose PNP examples
 * `src/ig-examples.test.ts` judges.
 *
 * Run by itself, `node src/test/inputs.ts` from `packages/afa-pnp` fetches them the same way and
 * writes what it did with each.
 *
 * @module
 */
import { download, renderHeld } from "@qti-pie/inputs/inputs.ts";
import type { Input, RenderHeld } from "@qti-pie/inputs/inputs.ts";
import { inputsSetup, runInputs } from "@qti-pie/inputs/setup.ts";
import { pins, xsdFolder } from "#afa-pnp/test/xsd.ts";

/**
 * QTI 3.0's Best Practices and Implementation Guide, whose §5 gives the PNP examples. IMS serves
 * the page with a token of its own on every request, inside what the recorded `code` command
 * strips as a tag, so it is held to its rendering alone: the page's text with its tags removed and
 * its references decoded, its code's indentation and line breaks kept, so a line of the text is a
 * line of the page. Pinned as rendered on 2026-12-08.
 */
export const implementationGuide: RenderHeld = renderHeld({
  path: "qti301/docs/impl.html",
  rendering: {
    kind: "code",
    path: "qti301/docs/impl.txt",
    sha256: "d9349faad1d3f85dc7115f119c9b85290839334828e085a7bc66640c8aa35a15",
  },
  url: "https://www.imsglobal.org/spec/qti/v3p0/impl/",
});

/**
 * Every public input afa-pnp's tests read, the schemas first.
 */
export const inputs: readonly Input[] = [
  ...Object.entries(pins).map(([file, pin]) => download({ path: `${xsdFolder}/${file}`, ...pin })),
  implementationGuide,
];

/**
 * The global setup: put {@link inputs} in the cache before any test file opens.
 */
export default inputsSetup(inputs);

if (import.meta.main) {
  runInputs(inputs);
}
