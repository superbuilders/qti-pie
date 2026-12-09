/**
 * The `data-ssml` overlay's rows (spec reading `data-ssml-judgement`, `#pantry/qti/data-ssml.ts`):
 * from one document's view (`DocumentView` of `#pantry/import/fold.ts`), each closed `data-ssml`
 * read into its members and their properties as written (`dataSsmlOf` of
 * `#pantry/vocab/data-ssml.ts`).
 *
 * The rows restate what the value says and nothing else, and judge none of it: an unknown member,
 * an unknown property, a value outside its enumeration, a normalized value with a tab and a missing
 * required property are all written as they are, and the database refuses them under "Data SSML". A
 * value that is no JSON object of objects of strings has no rows, and "Data SSML" refuses its
 * attribute for having none. A value one of whose decoded strings no text of the store holds
 * (U+0000, an unpaired surrogate) is its element's row, `unheld`, and no member, which "Data SSML
 * text" refuses.
 */
import type * as g from "@bjornpagen/grizzle";
import { Option } from "effect";
import type { DocumentView } from "#pantry/import/fold.ts";
import { keyTextOf } from "#pantry/import/key-text.ts";
import type { Place } from "#pantry/qti/schema.ts";
import type { DataSsml, DataSsmlMember, DataSsmlProperty } from "#pantry/qti/data-ssml.ts";
import { dataSsmlOf } from "#pantry/vocab/data-ssml.ts";

/**
 * A document's `data-ssml` rows, one keyed set per relation: each map from the text of a row's key
 * to the row as its writer writes it.
 */
export interface DataSsmlRows {
  readonly DataSsml: ReadonlyMap<string, g.Addition<typeof DataSsml>>;
  readonly DataSsmlMember: ReadonlyMap<string, g.Addition<typeof DataSsmlMember>>;
  readonly DataSsmlProperty: ReadonlyMap<string, g.Addition<typeof DataSsmlProperty>>;
}

/**
 * Build the `data-ssml` overlay's rows of one document: for each closed `data-ssml` that reads as
 * one JSON object of objects of strings, its element's row, a row per member and a row per
 * property, each by its place as written.
 *
 * @param view - The document's view: its rows.
 * @param ids - Where it stands in its package: its `package` and `path`, every row's.
 * @param ids.package - The package's name.
 * @param ids.path - The document's entry path.
 * @returns Its rows.
 */
export const rowsOf = (view: DocumentView, ids: Place): DataSsmlRows => {
  const place = { package: ids.package, path: ids.path };
  const elements = new Map<string, g.Addition<typeof DataSsml>>();
  const members = new Map<string, g.Addition<typeof DataSsmlMember>>();
  const properties = new Map<string, g.Addition<typeof DataSsmlProperty>>();

  for (const { lexical, name, start } of view.rows.attributes) {
    if (name !== "data-ssml") {
      continue;
    }

    for (const read of Option.toArray(dataSsmlOf(lexical))) {
      elements.set(keyTextOf(place.package, place.path, start), {
        ...place,
        start,
        text: read._tag === "members" ? "held" : "unheld",
      });
      const held = read._tag === "members" ? read.members : [];
      for (const [memberAt, member] of held.entries()) {
        const at = BigInt(memberAt);
        members.set(keyTextOf(place.package, place.path, start, at), {
          ...place,
          at,
          member: member.name,
          start,
        });
        for (const [propertyAt, property] of member.properties.entries()) {
          properties.set(keyTextOf(place.package, place.path, start, at, String(propertyAt)), {
            ...place,
            at: BigInt(propertyAt),
            member: at,
            memberName: member.name,
            name: property.name,
            start,
            value: property.value,
          });
        }
      }
    }
  }

  return { DataSsml: elements, DataSsmlMember: members, DataSsmlProperty: properties };
};
