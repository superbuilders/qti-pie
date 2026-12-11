/**
 * Every place a QTI document names a file, as pantry's composed grammar types it: each attribute it
 * reads as a reference, by its element's kind and its name, with the form its value is read in, and
 * each element whose text is a reference. The one table admission's file references read
 * (`fileReferencesOf` of `#pantry/import/references.ts`), exported so a converter's media reader
 * holds itself to the same places (QTICONVERT's munge, by a property over this table) and keeps no
 * list of its own.
 *
 * @module
 */
import { grammar } from "#pantry/grammar/production.ts";

/**
 * Each attribute the grammar reads as a reference: the element's kind, the attribute's name, and
 * the form its value is read in. `uri` is a URI reference resolved against the element's base,
 * `srcset` is HTML's image candidate list, `package` is a path from the package's root, and
 * `module` is a PCI module's path from the package's root with `.js` appended where it lacks it.
 */
export const referenceAttributes: readonly {
  readonly form: string;
  readonly kind: string;
  readonly name: string;
}[] = grammar.references.referenceAttribute.rows.map(({ form, kind, name }) => ({
  form,
  kind,
  name,
}));

/**
 * Each element whose own text is a reference, by its kind, with the whitespace class its text is
 * read in.
 */
export const textReferenceElements: readonly {
  readonly kind: string;
  readonly whiteSpace: string;
}[] = grammar.textReferenceKinds.map(({ kind, whiteSpace }) => ({ kind, whiteSpace }));
