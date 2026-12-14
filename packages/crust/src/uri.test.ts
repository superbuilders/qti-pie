/**
 * URI reference resolution (`uri.ts` resolveReference), RFC 3986 §5.2: the target of a reference
 * read against a base.
 *
 * - Property: over drawn bases (a scheme, an authority or none, a path of drawn segments, a query or
 *   none, the RFC's own example base among them) and drawn references (each of the five components
 *   stated or not, a path of `.`, `..`, empty and named segments, absolute or relative),
 *   resolveReference gives the oracle's target. Oracle: a second implementation, the RFC's text
 *   read by other means: Appendix B's own regular expression splits each reference into its
 *   components, §5.2.4's rules A to E rewrite the path by their own patterns over its input buffer,
 *   and §5.2.2 and §5.3 transform and recompose the components (`test/uri-oracle.ts`).
 * - Property: over the same drawn bases and references, percent-encoded dots among their segments
 *   (`%2E`, which is no dot segment), resolveWithin answers Within exactly when no `..` of the path
 *   the resolution walks climbs past its root, its target then resolveReference's and the oracle's,
 *   and AboveBase otherwise, by the count of such climbs. Oracle: a depth over the walked path's
 *   segments, read apart from §5.2.4's rules (`test/uri-oracle.ts` climbsOf).
 * - Property: over drawn percent-encoded paths (literals, escapes of one- to four-octet UTF-8 in
 *   either case, and, half the time, one refused token: ill-formed octets, an escape run broken by
 *   a literal, an escaped `/` or U+0000, a segment of dots written `%2E`, a stray `%`), decodedPath
 *   gives the oracle's decoded path, undefined where it gives none. Oracle: a second
 *   implementation, patterns over the whole text for the refusals and the strict UTF-8 reader over
 *   every octet the text writes (`test/uri-oracle.ts` decodedPathOf).
 *
 * Features: a reference with a scheme, with an authority, with an empty path, with an absolute
 * path, a relative path, a dot segment, a `..` past the root, an undefined query against a base's,
 * the RFC's example base, a percent-encoded dot, a `..` after an empty segment a walked relative
 * path's leading dot segments stand before (`g:.//..`).
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { drawn, explore } from "@bjornpagen/testing/explore";
import { required } from "@bjornpagen/testing/features";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { Effect, Formatter, Option } from "effect";
import { unplanted } from "#crust/test/kills.ts";
import type { Kill } from "#crust/test/kills.ts";
import { caseHang } from "#crust/test/trees.ts";
import { climbsOf, decodedPathOf, resolvedReference } from "#crust/test/uri-oracle.ts";
import {
  drawnPathFeatures,
  encodedPathGen,
  pathTextOf,
  referenceCaseGen,
} from "#crust/test/uri.fixtures.ts";
import type { PathFeature, UriFeature } from "#crust/test/uri.fixtures.ts";
import { decodedPath, resolveReference, resolveWithin } from "#crust/uri.ts";

/**
 * The floor stream's cases, and the steered phases' below, are the witness budget each property
 * ran under before it was a Vitest suite: the testing library's runner's own (`floorCases`,
 * `steeredCases`), as none stated its own.
 */
const FLOOR = 38;

/**
 * The steered phase's cases, as `FLOOR` says.
 */
const STEERED = 200;

/**
 * The bugs the properties must catch: the first resolveReference's, the next two resolveWithin's,
 * the last four decodedPath's.
 */
const kills: readonly Kill[] = [
  {
    file: "packages/crust/src/uri.ts",
    original: '  const path = walked(r.path.startsWith("/") ? r.path : merge(b, r.path));',
    replacement:
      '  const path = { path: r.path.startsWith("/") ? r.path : merge(b, r.path), climbed: 0 };',
    why: "A relative reference's dot segments are left in its target's path; a reference of `.` or `..` resolves to a path that still holds them.",
  },
  {
    file: "packages/crust/src/uri.ts",
    original:
      "    if (depth === 0) {\n      climbed += 1;\n    } else {\n      depth -= 1;\n    }\n",
    replacement: "    depth = Math.max(0, depth - 1);\n",
    why: "A `..` past the root is clamped, as the RFC clamps it, and not counted: a reference that climbs above its base resolves Within.",
  },
  {
    file: "packages/crust/src/uri.ts",
    original: '    if (input.startsWith("/")) {\n      depth += 1;\n    }\n',
    replacement: "",
    why: "The empty segment a leading `./` or `../` leaves before a `/` is not passed, so the `..` that steps back up from it, as `.//..` does, is counted a climb past the root and the reference resolves AboveBase.",
  },
  {
    file: "packages/crust/src/uri.ts",
    original: "    if (octet === 0x00 || octet === 0x2f) {",
    replacement: "    if (octet === 0x00) {",
    why: "An escaped slash stands, so `a%2Fb` decodes to `a/b`, two segments, where the oracle refuses it.",
  },
  {
    file: "packages/crust/src/uri.ts",
    original: '  return literal.length < segment.length && literal.replaceAll(".", "") === "";',
    replacement: '  return literal.length < segment.length && literal === "";',
    why: "A segment of a literal dot and a `%2E`, `.%2E`, decodes to the dot segment `..`, where the oracle refuses it.",
  },
  {
    file: "packages/crust/src/uri.ts",
    original: "  digits.length === 2 &&\n  hexDigits.includes(digits.charAt(0)) &&",
    replacement: "  hexDigits.includes(digits.charAt(0)) &&",
    why: "A `%` before one hex digit at the text's end, `%4`, decodes to its octet, where §2.1 gives it none.",
  },
  {
    file: "packages/crust/src/uri.ts",
    original: "      path += decoded + piece.slice(2);\n      run = [];\n",
    replacement: "      path += decoded + piece.slice(2);\n",
    why: "A run is not ended by the literal after it, so its escapes are written again with the next run's, the decoded path doubling them.",
  },
];

describe("resolveReference", () => {
  it.effect(
    "gives every drawn reference's target against every drawn base as RFC 3986 §5.2 defines it",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang,
            coverage: required<UriFeature>(
              [
                "a reference with a scheme",
                "a reference with an authority",
                "a reference with an empty path",
                "a reference with an absolute path",
                "a reference with a relative path",
                "a dot segment",
                "a .. past the root",
                "an undefined query against a base's",
                "the RFC's example base",
                "a percent-encoded dot",
              ],
              { cases: STEERED, sense: notesOnly },
            ),
            draw: drawn(referenceCaseGen),
            floor: FLOOR,
            kept: [],
            literal: Formatter.format,
            oracle: {
              kind: "second-implementation",
              name: "RFC 3986 read by other means: Appendix B's expression, §5.2.4's rules as patterns, §5.2.2 and §5.3",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "crust/uri/resolve-reference",
          },
          ({ base, features, reference }, c) =>
            Effect.sync(() => {
              c.noteAll(features);
              assert.strictEqual(
                resolveReference(base, reference),
                resolvedReference(base, reference),
                `${reference} against ${base}`,
              );
            }),
        ),
      ),
  );
});

describe("resolveWithin", () => {
  it.effect(
    "is Within exactly when no `..` of the walked path climbs past its root, AboveBase by how many do",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang,
            coverage: required<UriFeature>(
              [
                "a reference with a relative path",
                "a dot segment",
                "a .. past the root",
                "a percent-encoded dot",
                "a .. after a dot-led empty segment",
              ],
              { cases: STEERED, sense: notesOnly },
            ),
            draw: drawn(referenceCaseGen),
            floor: FLOOR,
            kept: [],
            literal: Formatter.format,
            oracle: {
              kind: "second-implementation",
              name: "a depth over the walked path's segments, read apart from §5.2.4's rules, and RFC 3986 read by other means",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "crust/uri/resolve-within",
          },
          ({ base, features, reference }, c) =>
            Effect.sync(() => {
              c.noteAll(features);
              const climbs = climbsOf(base, reference);
              assert.deepStrictEqual(
                resolveWithin(base, reference),
                climbs === 0
                  ? { _tag: "Within", target: resolvedReference(base, reference) }
                  : { _tag: "AboveBase", climbed: climbs },
                `${reference} within ${base}`,
              );
            }),
        ),
      ),
  );
});

describe("decodedPath", () => {
  it.effect(
    "gives every drawn path's decoded path, undefined where RFC 3986 gives it none, as the oracle reads it",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang,
            coverage: required<PathFeature>(
              [
                "the empty path",
                "a path decoded",
                "an escape beyond the BMP decoded",
                "an escape run broken by a literal",
                "ill-formed UTF-8 refused",
                "an escaped slash refused",
                "an escaped NUL refused",
                "a written dot segment refused",
                "a stray percent refused",
              ],
              { cases: STEERED, sense: notesOnly },
            ),
            draw: drawn(encodedPathGen),
            floor: FLOOR,
            kept: [],
            literal: Formatter.format,
            oracle: {
              kind: "second-implementation",
              name: "patterns over the whole text for a stray %, an escaped / and a written dot segment, and the strict UTF-8 reader over every octet the text writes, none where it holds U+0000 (RFC 3986 §2.1, §2.2, §2.5)",
            },
            shrink: completeShrink,
            steerEvery: 16,
            suite: "crust/uri/decoded-path",
          },
          (path, c) =>
            Effect.sync(() => {
              c.noteAll(drawnPathFeatures(path));
              const text = pathTextOf(path);
              assert.strictEqual(
                decodedPath(text),
                Option.getOrUndefined(decodedPathOf(text)),
                text,
              );
            }),
        ),
      ),
  );
});

describe("the kills of resolution and decoding", () => {
  it("names, for each kill, an original its file holds exactly once", () => {
    assert.deepStrictEqual(unplanted(kills), []);
  });
});
