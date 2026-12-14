/**
 * The work crust's run-time test asks of crust in each realm it runs in
 * (`#tools/crust-runtime.test.ts`): read a document, write it back as text and canonicalize it,
 * through crust's own entries. The test runs this module in Node and in a realm with no Node
 * globals (`#tools/crust-realm.ts`) and holds the two to the same bytes, so it is one module, the
 * same code in both.
 *
 * @module
 */
import { canonicalize } from "@qti-pie/crust/canonical.ts";
import { readXml } from "@qti-pie/crust/read.ts";
import { writeXml } from "@qti-pie/crust/write.ts";
import { Effect, Option, Result } from "effect";

/**
 * A document whose reading and writing reach every part of crust a document can: an XML
 * declaration with its encoding, a DOCTYPE with an internal entity, a comment and an instruction in
 * the prolog, namespaces default and prefixed, an attribute holding a reference, text beyond ASCII
 * (two bytes, three and four), an entity reference, a CDATA section and an epilog comment.
 */
export const document =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<!DOCTYPE root [<!ENTITY who "wörld">]>\n' +
  "<!-- before -->\n" +
  "<?keep this?>\n" +
  '<root xmlns="urn:a" xmlns:b="urn:b" b:at="x &amp; y">' +
  "<b:child>héllo &who; €\u{1f600}</b:child>" +
  "<![CDATA[<raw & kept>]]>" +
  "</root>\n" +
  "<!-- after -->\n";

/**
 * What the work gives: the document written back as text, and its canonical form's bytes, as
 * numbers, so either realm hands back plain data.
 */
export interface Worked {
  readonly canonical: readonly number[];
  readonly text: string;
}

/**
 * Do the work on a document's bytes, given as numbers so the bytes are this realm's own
 * `Uint8Array`.
 *
 * @param bytes The document's bytes.
 * @returns What crust gives for them ({@link Worked}).
 */
export const work = (bytes: readonly number[]): Worked => {
  const read = Effect.runSync(readXml(Uint8Array.from(bytes)));

  return {
    canonical: [...Result.getOrThrow(canonicalize(read))],
    text: Effect.runSync(writeXml(read, Option.none())),
  };
};
