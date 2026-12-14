/**
 * The document name (`#qti-history/name.ts`) against upstream's verdicts: beyond-qti-2 9d08345 keys
 * a document by its identifier and refuses a create only where that identifier is live
 * (`routes/assessment-items/write.ts` 163-166, 409), so two keys of a kind may share a name exactly
 * where they share an identifier, and the "Document key" law `(kind, name)` then refuses exactly
 * what upstream refuses. Over every identifier of one to three of the characters that tell the
 * cases apart, a name is an ASCII NCName and a second implementation, a reader of the escaping,
 * gives back its identifier, so no two identifiers share one, and each identifier's T0-shaped twins
 * (`X` and `_X`, `toNCName`'s spelling, the `_.` prefix) are refused or accepted as upstream does.
 *
 * @module
 */
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { Duration, Effect, Formatter } from "effect";
import { documentNameOf } from "#qti-history/name.ts";

/**
 * The characters an identifier is drawn from: a letter, a hex letter, a digit, the NCName
 * punctuation `_ . -`, a space, a comma and a non-ASCII letter.
 */
const alphabet = ["a", "f", "1", "_", ".", "-", " ", ",", "é"] as const;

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
 * The ASCII subset of `xs:NCName`, as XML 1.0's Namespaces §3 production restricted to ASCII.
 */
const asciiNcName = regex("^[A-Za-z_][A-Za-z0-9_.-]*$");

/**
 * The identifier a name was written for, read independently of the writer: a name not behind `_.`
 * is its identifier; behind it, `__` is `_`, `_<hex>_` the code point, any other character itself.
 *
 * @param name - A document name.
 * @returns Its identifier.
 */
const identifierOfName = (name: string): string => {
  if (!name.startsWith("_.")) {
    return name;
  }
  const escaped = name.slice(2);
  const read = (at: number, out: string): string => {
    if (at >= escaped.length) {
      return out;
    }
    if (escaped[at] !== "_") {
      return read(at + 1, out + escaped[at]);
    }
    if (escaped[at + 1] === "_") {
      return read(at + 2, `${out}_`);
    }
    const end = escaped.indexOf("_", at + 1);
    return read(
      end + 1,
      out + String.fromCodePoint(Number.parseInt(escaped.slice(at + 1, end), 16)),
    );
  };
  return read(0, "");
};

/**
 * Upstream's verdict on a create of `second` while `first` is live, of one kind.
 *
 * @param first - The live key's identifier.
 * @param second - The created key's identifier.
 * @returns `refused` where they are one identifier (409), `accepted` otherwise.
 */
const upstreamVerdict = (first: string, second: string) =>
  first === second ? "refused" : "accepted";

/**
 * The store's verdict by the "Document key" law: refused where the two keys' names are one.
 *
 * @param first - The live key's identifier.
 * @param second - The created key's identifier.
 * @returns `refused` where their document names are one, `accepted` otherwise.
 */
const storeVerdict = (first: string, second: string) =>
  documentNameOf(first) === documentNameOf(second) ? "refused" : "accepted";

/**
 * The identifiers T0's collisions pair an identifier with: itself, `_` and it (TimeBack's
 * `toNCName` of a digit-led identifier is that, so `1292736` and `_1292736` meet), it without a
 * leading `_`, `_.` and it, and the converter's `toNCName` of it (each character no NCName holds
 * written `_`, `_` before a bad first one).
 *
 * @param identifier - An identifier.
 * @returns Its twins.
 */
const twinsOf = (identifier: string): readonly string[] => {
  const cleaned = identifier.replace(regex("[^A-Za-z0-9_.-]", "gu"), "_");

  return [
    identifier,
    `_${identifier}`,
    identifier.replace(regex("^_"), ""),
    `_.${identifier}`,
    regex("^[^A-Za-z_]").test(cleaned) ? `_${cleaned}` : cleaned,
  ];
};

describe("documentNameOf", () => {
  it.effect("names each identifier by an ASCII NCName that reads back as it alone", (ctx) =>
    searched(
      ctx,
      exhaust(
        {
          box: "every identifier of one to three of 9 characters, NCName punctuation, separators and non-ASCII",
          caseHang: Duration.seconds(10),
          coverage: requiredInSpace(["own", "escaped"] as const),
          generator: (source) => ({
            identifier: source.draw(element([firstIdentifier, ...identifiers])),
          }),
          literal: Formatter.format,
          oracle: {
            kind: "second-implementation",
            name: "a reader of the escaping, and upstream's create verdict (409 only on one identifier)",
          },
          suite: "timeback/name",
        },
        ({ identifier }, c) =>
          Effect.sync(() => {
            const name = documentNameOf(identifier);
            c.note(name === identifier ? "own" : "escaped");
            assert.isTrue(asciiNcName.test(name), name);
            assert.strictEqual(identifierOfName(name), identifier);
            if (asciiNcName.test(identifier) && !identifier.startsWith("_.")) {
              assert.strictEqual(name, identifier);
            }
            for (const twin of twinsOf(identifier)) {
              assert.strictEqual(storeVerdict(identifier, twin), upstreamVerdict(identifier, twin));
              assert.strictEqual(storeVerdict(twin, identifier), upstreamVerdict(twin, identifier));
            }
          }),
      ),
    ),
  );
});
