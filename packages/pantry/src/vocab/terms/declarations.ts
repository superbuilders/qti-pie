/**
 * The terms of declarations that the schema (`#pantry/qti/declarations.ts`,
 * `#pantry/qti/interactions.ts`) and the importer (`#pantry/import/overlays/declarations.ts`) both
 * read: the XSD's attribute defaults. Each is a function of the attribute inventory's defaults
 * alone, as production's stored grammar holds them (`attributeDefaults`), so loading this module
 * builds no relation of the schema and loads no inventory.
 */
import { Option } from "effect";
import type { Kind, Name } from "#pantry/grammar/compose.ts";
import { grammar } from "#pantry/grammar/production.ts";

/**
 * The XSD default of each attribute a kind declares with one, keyed by kind and name: the inventory
 * leaf's defaults, the one statement of the XSD's defaults, as production's stored grammar holds
 * them (`attributeDefaults`), read by any handle.
 */
const xsdDefaults: ReadonlyMap<string, string> = new Map(
  grammar.attributeDefaults.map(({ kind, name, value }) => [`${kind} ${name}`, value] as const),
);

/**
 * Read the XSD default of an attribute on a kind, as the inventory leaf declares it.
 *
 * @param kind - The element's kind.
 * @param name - The attribute.
 * @returns Its default's lexical form, or none where the XSD gives none.
 */
export const xsdDefaultOf = (kind: Kind, name: Name): Option.Option<string> =>
  Option.fromNullishOr(xsdDefaults.get(`${kind} ${name}`));

/**
 * The `normal-minimum` an outcome declaration has where it writes none (spec reading
 * `normal-minimum-default`): QTI 3.0.1's `default="0.0"` (`imsqti_asiv3p0p1_v1p0.xsd` line 30137;
 * information model §4.5.8, "Default = "0.0"" and "It is set to 0 by default"), as the inventory
 * leaf states it and the stored grammar holds it. The pinned XSD states it, so a grammar that holds
 * none is a defect of the inventory, thrown where this module loads: the laws that judge an
 * unwritten minimum by it read it as present, and never lapse with it.
 */
export const normalMinimumDefault: string = Option.getOrThrowWith(
  xsdDefaultOf("qti-outcome-declaration", "normal-minimum"),
  () =>
    new Error(
      "The attribute inventory states no default of qti-outcome-declaration's normal-minimum, which the pinned XSD gives as 0.0 and the normal-minimum laws read.",
    ),
);
