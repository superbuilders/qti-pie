import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element as oneOfThe } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { word } from "@bjornpagen/testing/dictionary";
import { searched } from "@bjornpagen/testing/vitest";
import { Effect, Option } from "effect";
import { registeredCharsets } from "#crust/charset.dictionary.ts";
import type { RegisteredCharset } from "#crust/charset.dictionary.ts";
import { classify, writableCharset } from "#crust/charset.ts";
import { encode } from "#crust/encode.ts";
import { readXml } from "#crust/read.ts";
import { boxHolds } from "#crust/test/box.ts";
import { caseHang } from "#crust/test/trees.ts";
import type { Element, XmlDeclaration, XmlDocument } from "#crust/tree.ts";

/**
 * The declarations a document of the box carries: none, one with no `encoding`, and one whose
 * `encoding` names each charset crust writes by its label, or windows-1252, which it only reads.
 */
const DECLARED = [
  "no declaration",
  "no encoding",
  ...registeredCharsets.map(({ label }) => label),
  "windows-1252",
] as const;

/**
 * A case of the box: the label a document is encoded in, and the declaration it carries.
 */
interface Labelled {
  readonly charset: RegisteredCharset;
  readonly declared: (typeof DECLARED)[number];
}

const labelledCase: Gen<Labelled> = (source) => ({
  charset: source.draw(word(registeredCharsets)),
  declared: source.draw(oneOfThe(DECLARED)),
});

const CASES = 6 * (2 + 6 + 1);

/**
 * What a case's declaration is, against the label it is encoded in.
 */
type DeclarationSituation = "absent" | "no encoding" | "names the label" | "names another";

/**
 * A root whose text holds `é`, which every charset crust writes carries, as itself or as a
 * character reference, and which another charset's decoder reads as other characters or refuses.
 */
const root: Element = {
  attributes: [],
  children: [{ cdata: false, kind: "text", value: "café" }],
  kind: "element",
  local: "a",
  namespace: "",
  prefix: "",
  qname: "a",
};

/**
 * The document of a case.
 *
 * @param declared - The declaration it carries.
 * @returns The document.
 */
const documentOf = (declared: Labelled["declared"]): XmlDocument => {
  const declaration = (encoding: Option.Option<string>): Option.Option<XmlDeclaration> =>
    Option.some({ encoding, standalone: Option.none(), version: "1.0" });

  return {
    charset: "UTF-8",
    declaration:
      declared === "no declaration"
        ? Option.none()
        : declaration(declared === "no encoding" ? Option.none() : Option.some(declared)),
    epilog: [],
    prolog: [],
    root,
  };
};

describe("encode", () => {
  it.effect(
    `writes bytes the reader reads back in the label they are encoded in, whatever declaration the document carries, for every charset crust writes: ${String(CASES)} documents`,
    (ctx) =>
      Effect.andThen(
        boxHolds(labelledCase, CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "US-ASCII, ISO-8859-1, UTF-8, UTF-16BE, UTF-16LE and UTF-16 by the label IANA prefers, each encoding a document with no XML declaration, one with no encoding, and one whose encoding names each of the six labels or windows-1252",
              caseHang,
              coverage: requiredInSpace<DeclarationSituation>([
                "absent",
                "no encoding",
                "names another",
                "names the label",
              ]),
              generator: labelledCase,
              literal: ({ charset, declared }) =>
                `{ charset: ${JSON.stringify(charset.label)}, declared: ${JSON.stringify(declared)} }`,
              oracle: {
                kind: "specification",
                name: 'XML 1.0 section 4.3.3: it is a fatal error "for an entity including an encoding declaration to be presented to the XML processor in an encoding other than that named in the declaration, or for an entity which begins with neither a Byte Order Mark nor an encoding declaration to use an encoding other than UTF-8", so the bytes must read back, in the label\'s encoding, to the same root',
              },
              suite: "crust/encode/declaration",
            },
            ({ charset, declared }, c) =>
              Effect.gen(function* readsBackInTheLabel() {
                c.note(
                  declared === "no declaration"
                    ? "absent"
                    : declared === "no encoding"
                      ? "no encoding"
                      : declared === charset.label
                        ? "names the label"
                        : "names another",
                );

                const name = `${charset.label} ${declared}`;
                const read = yield* readXml(
                  yield* encode(
                    documentOf(declared),
                    Option.getOrThrow(writableCharset(charset.label)),
                  ),
                );

                assert.strictEqual(classify(read.charset), charset.class, name);
                assert.deepStrictEqual(read.root, root, name);
              }),
          ),
        ),
      ),
  );
});
