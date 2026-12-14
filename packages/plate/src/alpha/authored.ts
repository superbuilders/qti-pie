/**
 * Alpha's authored-item laws over one item (spec reading `response-domain`): what a host that
 * authors or adopts content runs on every item of a package before it publishes it (metis's gate).
 * Processing's laws and grading proof read the item as the compiler reads it (`authoredRefusalsOf`,
 * `@qti-pie/processing/alpha/response-domain.ts`); the attribute law reads it as plate reads it
 * ({@link nonQtiAttributesOf}). A host hands both readings of the one document: the compiler's
 * input (its root, each element at pantry's `start`, and its digest, the ledger's `treeInputOf`)
 * and the bytes the export writes, the bytes the delivery opens it from.
 *
 * Nothing here refuses publication: the laws are a profile of new content, and a live item outside
 * it is valid QTI 3.0.1, published and graded as written. A host refuses a package where an item
 * has a refusal, and reports each in its words.
 *
 * @module
 */
import type { Digest, Rubrics, XmlElement } from "@qti-pie/processing";
import {
  authoredRefusalsOf,
  authoredRefusalText,
} from "@qti-pie/processing/alpha/response-domain.ts";
import type { AuthoredRefusal } from "@qti-pie/processing/alpha/response-domain.ts";
import { Effect } from "effect";
import { nonQtiAttributesOf } from "#plate/alpha/attributes.ts";

/**
 * One refusal of an authored item, with its words: processing's, or the attribute law's.
 */
export type AuthoredItemRefusal =
  | { readonly kind: "item"; readonly refusal: AuthoredRefusal; readonly words: string }
  | {
      readonly attribute: string;
      readonly kind: "non-qti-attribute";
      readonly path: string;
      readonly words: string;
    };

/**
 * One item as a host reads it for the laws: its location in its package, the bytes the export
 * writes, the compiler's input from the same document, and the rubric versions its package's
 * publication carries, which its `rubric-score` calls compile against (`noRubrics` for none).
 */
export interface AuthoredItem {
  readonly bytes: Uint8Array;
  readonly digest: Digest;
  readonly location: string;
  readonly root: XmlElement;
  readonly rubrics: Rubrics;
}

/**
 * Every refusal of an authored item: processing's laws and grading proof, then the attribute law.
 *
 * @param item - The item, read both ways.
 * @returns The refusals, none where the item holds to the profile; the reader's refusal where the
 *   bytes are no document, or `LocationNotInPackage` where the location is no package path.
 */
export const authoredItemRefusalsOf = Effect.fn("plate.authoredItem")(
  function* authoredItemRefusalsOf(item: AuthoredItem) {
    const attributes = yield* nonQtiAttributesOf(item.location, item.bytes);

    return [
      ...authoredRefusalsOf(item.root, item.digest, item.rubrics).map(
        (refusal): AuthoredItemRefusal => ({
          kind: "item",
          refusal,
          words: authoredRefusalText(refusal),
        }),
      ),
      ...attributes.map(({ attribute, path }): AuthoredItemRefusal => ({
        attribute,
        kind: "non-qti-attribute",
        path,
        words: `The attribute ${attribute} at ${path} is no attribute QTI 3.0.1 defines there, which new content may not carry; state what it says in QTI's own terms (a response domain, an alignment) and delete it.`,
      })),
    ];
  },
);
