/**
 * The MathML relations and stored laws (spec reading `mathml-validity`, MathML 3 validity), from
 * the three families: cn (the form of a number's content) and align (action selection and
 * alignment groups) contribute closed relations their queries read, and share (the `share` cycle)
 * stores rows and states laws. The apply laws, "MathML arity" and "MathML head
 * qualifier", read the tree alone, so they are rules over queries and store nothing
 * (`#pantry/qti/overlay-queries/expression.ts`).
 *
 * {@link mathmlRelations} and {@link mathmlLaws} are `#pantry/qti/schema.ts`'s MathML members: the
 * three families' relations and laws, spread in that order; {@link mathmlLawsByName} names each law.
 */
import { alignRelations } from "#pantry/qti/mathml-align.ts";
import { cnRelations } from "#pantry/qti/mathml-cn.ts";
import {
  placedShareResolution,
  shareLaws,
  shareRelations,
  shareResolution,
} from "#pantry/qti/mathml-share.ts";
import { declared } from "#pantry/qti/law-entries.ts";

/**
 * The relations of the three MathML families, in one list, in the order cn, align, share.
 */
export const mathmlRelations = [...cnRelations, ...alignRelations, ...shareRelations] as const;

/**
 * The MathML laws the stored families state, by the law each states, the law's name its key, as
 * every other module names its laws where it states them (`namedLaws`,
 * `#pantry/test/law-namer.ts`):
 *
 * - **Idref target:** a share's resolution ({@link shareResolution}, {@link placedShareResolution}):
 *   a share of a document in no assembly has its target, and a share of an assembled one its
 *   placement under every instance, which one whose id names nothing breaks beside that law's own
 *   statement over its id, so it is refused under that law alone (decision 428);
 * - **E1 derived:** every other statement of the share family, a restatement of the tree (decision
 *   426: uniqueness of derived rows, not a document's identity).
 *
 * "MathML cn form" and the align family's laws are rules over the tree's queries
 * (`#pantry/qti/overlay-queries/mathml-cn.ts`, `mathml-align.ts`).
 */
export const mathmlLawsByName = {
  "E1 derived": declared(
    "E1 derived",
    shareLaws.filter(
      (statement) => statement !== shareResolution && statement !== placedShareResolution,
    ),
  ),
  "Idref target": declared("Idref target", [shareResolution, placedShareResolution]),
} as const;

/**
 * The laws of the three MathML families, each with its entry: {@link mathmlLawsByName}'s groups,
 * which hold every check of the share family.
 */
export const mathmlLaws: readonly (typeof mathmlLawsByName)[keyof typeof mathmlLawsByName][number][] =
  Object.values(mathmlLawsByName).flat();
