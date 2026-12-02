/**
 * The names of a test's or a bank's structure as the database derives them (spec readings
 * `ncname-names` and `unidentified-parts`): each part's, section's, section ref's and item ref's
 * identifier in an assembled document. Every reader of a structure's names reads them here: the
 * test overlays (`#pantry/qti/overlay-queries/tests.ts`) and the banks' members
 * (`#pantry/qti/queries.ts`).
 */
import * as g from "@bjornpagen/grizzle";
import { QtiBase } from "#pantry/qti/base.ts";
import { keyedIdentifier } from "#pantry/qti/limits.ts";
import { attributeValues } from "#pantry/qti/names.ts";
import { AssembledDocument } from "#pantry/qti/tests.ts";
import { namedKinds, stimulusRefKind } from "#pantry/vocab/terms/tests.ts";

/**
 * The `identifier` of each part, section, section ref and item ref, by its element's place, with
 * its element's kind: the attribute's `value`, its lexical form collapsed (`IdentifierDType`'s
 * class), which no row copies (C18, {@link attributeValues}).
 */
const structureIdentifiers = attributeValues("identifier", namedKinds);

/**
 * The names of an assembled document's parts, sections, section refs and item refs ({@link
 * namedKinds}), by their element's place: each such element's `identifier`, its attribute's value
 * collapsed, keyed (`keyedIdentifier`), beside its UTF-8 `bytes`, which "Key text bound" holds
 * within `identifierBytes`, so the cast's empty arm never stands. AL1 holds each to its domain,
 * `IdentifierDType`, an NCName once collapsed, at the attribute's own insert, so in every committed
 * state each names something (spec reading `ncname-names`, decision 457 (2)); one that writes none
 * has no row, and AL3 refuses it alone (reading `unidentified-parts`). A test, a section document
 * and every document a site places is assembled, which holds every document a test's structure
 * stands in.
 */
export const namedRows = g.query(QtiBase).rule((r) => {
  const { kind, package: pkg, path, start, value } = g.v(structureIdentifiers, "identifier");

  return r
    .match(structureIdentifiers, { kind, package: pkg, path, start, value })
    .match(AssembledDocument, { package: pkg, path })
    .find({
      bytes: g.Text.octetLength(value),
      identifier: keyedIdentifier(value),
      package: pkg,
      path,
      start,
    });
});

/**
 * {@link namedRows} as a relation of `Qti`, which "Structure identifier" keys by its document.
 */
export const Named = g.derived("Named", namedRows);

/**
 * Each item's stimulus ref that writes an identifier, by its element (information model §7.6):
 * its `identifier`, its value collapsed and keyed. One that writes none has no row, and AL3
 * refuses it alone (reading `unidentified-parts`).
 */
const stimulusRefRows = g.query(QtiBase).rule((r) => {
  const ref = attributeValues("identifier", [stimulusRefKind]);
  const { package: pkg, path, start, value } = g.v(ref, "ref");

  return r.match(ref, { package: pkg, path, start, value }).find({
    bytes: g.Text.octetLength(value),
    identifier: keyedIdentifier(value),
    package: pkg,
    path,
    start,
  });
});

/**
 * {@link stimulusRefRows} as a relation of `Qti`, which "Stimulus ref key" keys by its item.
 */
export const StimulusRef = g.derived("StimulusRef", stimulusRefRows);
