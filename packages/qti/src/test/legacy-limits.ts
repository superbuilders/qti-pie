/**
 * The key-text bounds of the shredded store design T deleted (`src/qti/limits.ts` at 5fa6c9af),
 * which the law oracle (`#qti/test/oracle.ts`) still states as the laws it judged: the oracle is
 * the second implementation the host judge (`#qti/grammar/judge.ts`) is held to, and its
 * verdicts on the laws the judge states do not read these bounds.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";

/**
 * The most UTF-8 bytes of a language tag a key held.
 */
export const langTextBytes = 1607;

/**
 * The most UTF-8 bytes of an element's namespace name an open attribute's key held.
 */
export const namespaceNameBytes = 1604;

/**
 * The most UTF-8 bytes of a base value's text a key held.
 */
export const literalTextBytes = 1501;

/**
 * The most UTF-8 bytes of a text a query matched by a pattern: PostgreSQL's regex engine's.
 */
export const matchedTextBytes = __v1_g_regexTextMaxBytes__awaits_port(/* v1: g.regexTextMaxBytes */);

/**
 * The most UTF-8 bytes of a foreign element's local name: half of {@link matchedTextBytes}.
 */
export const foreignNameBytes = Math.floor((matchedTextBytes - 1) / 2);

/**
 * The most UTF-8 bytes of a decimal text a query read by a parse: grizzle's `numericText` bound.
 */
export const parsedNumericBytes: number =
  __v1_g_numericText_bytes_kind__awaits_port(/* v1: g.numericText.bytes.kind */) === "within" ? __v1_g_numericText_bytes_octets__awaits_port(/* v1: g.numericText.bytes.octets */) : Number.POSITIVE_INFINITY;
