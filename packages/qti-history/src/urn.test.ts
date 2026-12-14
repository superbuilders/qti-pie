/**
 * The reference href's encoding (`#qti-history/urn.ts`) against a second implementation, the
 * platform's `encodeURIComponent` and `decodeURIComponent` (ECMA-262 §19.2.6), which percent-encode
 * UTF-8 as RFC 3986 does but keep `!'()*` raw: over every identifier of up to three of the
 * characters a source identifier may hold and an href may not hold raw, the href is the platform's
 * encoding with those five escaped too, reads back as the identifier, and every other spelling of
 * it (lowercase hex, an unreserved character encoded, a raw reserved one) is no href of a key.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { assertNone } from "@effect/vitest/utils";
import { regex } from "arkregex";
import { Duration, Effect, Formatter, Option } from "effect";
import { referenceOfUrn, referenceUrnOf } from "#qti-history/urn.ts";

/**
 * The characters an identifier is drawn from: unreserved ones, reserved and unsafe ones a source
 * identifier holds, and non-ASCII of two, three and four UTF-8 octets.
 */
const alphabet = ["a", "Z", "-", "~", " ", "%", "#", "/", "!", "é", "€", "𝑥"] as const;

/**
 * Every identifier of one to three characters of the alphabet.
 */
const [firstIdentifier = "a", ...identifiers] = Object.freeze(
  alphabet.flatMap((a) => [
    a,
    ...alphabet.flatMap((b) => [`${a}${b}`, ...alphabet.map((c) => `${a}${b}${c}`)]),
  ]),
);

/**
 * The platform's encoding of an identifier with RFC 3986's sub-delimiters it keeps escaped too.
 *
 * @param identifier - The identifier.
 * @returns Its encoding.
 */
const platformEncoded = (identifier: string) =>
  encodeURIComponent(identifier).replace(
    regex("[!'()*]", "gu"),
    (character) => `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );

describe("referenceUrnOf", () => {
  it.effect("writes the platform's encoding and reads back as exactly its identifier", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "every identifier of one to three of 12 characters, unreserved, reserved and non-ASCII",
          caseHang: Duration.seconds(10),
          coverage: requiredInSpace(["item", "stimulus"] as const),
          generator: (source) => ({
            identifier: source.draw(element([firstIdentifier, ...identifiers])),
            kind: source.draw(element(["item", "stimulus"] as const)),
          }),
          literal: Formatter.format,
          oracle: {
            kind: "second-implementation",
            name: "encodeURIComponent and decodeURIComponent, !'()* escaped",
          },
          suite: "timeback/urn",
        },
        ({ identifier, kind }, c) =>
          Effect.sync(() => {
            c.note(kind);
            const href = Option.getOrElse(referenceUrnOf(kind, identifier), () => "");
            const text = href.slice(`urn:timeback:${kind}:`.length);

            assert.strictEqual(text, platformEncoded(identifier));
            assert.strictEqual(decodeURIComponent(text), identifier);
            assert.deepStrictEqual(referenceOfUrn(href), Option.some({ identifier, kind }));
            const lowered = text.replace(regex("%[0-9A-F]{2}", "gu"), (octet) =>
              octet.toLowerCase(),
            );
            if (lowered !== text) {
              assertNone(referenceOfUrn(`urn:timeback:${kind}:${lowered}`));
            }
            assertNone(referenceOfUrn(`urn:timeback:${kind}:${identifier} `));
            assertNone(referenceOfUrn(`urn:timeback:${kind}:%61${text}`));
            assertNone(referenceUrnOf(kind, `${identifier}\ud800`));
            assertNone(referenceUrnOf(kind, `${identifier}\u0007`));
          }),
      ),
    ),
  );
});
