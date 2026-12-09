/**
 * The terms of declarations that the schema (`#pantry/qti/declarations.ts`,
 * `#pantry/qti/interactions.ts`) and the importer (`#pantry/import/overlays/declarations.ts`) both
 * read: the XSD's attribute defaults. Each is a function of the attribute inventory alone, so
 * loading this module builds no relation of the schema.
 */
import { Option } from "effect";
import type { Kind, Name } from "#pantry/grammar/compose.ts";
import { attributeDefaults } from "#pantry/vocab/inventory/attributes.ts";

/**
 * The XSD default of each attribute a kind declares with one, by kind, then name: the inventory
 * leaf's {@link attributeDefaults}, the one statement of the XSD's defaults, read by any handle.
 */
const xsdDefaults: ReadonlyMap<string, ReadonlyMap<string, string>> = new Map(
  Object.entries(attributeDefaults).map(
    ([kind, defaults]) => [kind, new Map(Object.entries(defaults))] as const,
  ),
);

/**
 * Read the XSD default of an attribute on a kind, as the inventory leaf declares it.
 *
 * @param kind - The element's kind.
 * @param name - The attribute.
 * @returns Its default's lexical form, or none where the XSD gives none.
 */
export const xsdDefaultOf = (kind: Kind, name: Name): Option.Option<string> =>
  Option.fromNullishOr(xsdDefaults.get(kind)?.get(name));

/**
 * The `normal-minimum` an outcome declaration has where it writes none (spec reading
 * `normal-minimum-default`): QTI 3.0.1's `default="0.0"` (`imsqti_asiv3p0p1_v1p0.xsd` line 30137;
 * information model §4.5.8, "Default = "0.0"" and "It is set to 0 by default"), as the inventory
 * leaf states it. The leaf states each default as a literal type, so an inventory that held none
 * would fail to typecheck here: the laws that judge an unwritten minimum by it read it as present,
 * and never lapse with it.
 */
export const normalMinimumDefault: string =
  attributeDefaults["qti-outcome-declaration"]["normal-minimum"];
