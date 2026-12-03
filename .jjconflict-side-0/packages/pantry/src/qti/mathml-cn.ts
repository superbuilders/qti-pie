/**
 * The MathML cn rosters' one table of pantry's own (spec reading `mathml-validity`, MathML 3
 * §4.2.1): {@link CnPartIndex}, each place of a `cn`'s content, a {@link CnPart}, beside its index
 * from 0. "MathML cn form" judges each `m:cn` whose `type` lists a form, and each part of its
 * content between its `m:sep` children, as rules over queries of `Node` and `Attribute`
 * (`#pantry/qti/overlay-queries/mathml-cn.ts`): no row the import writes holds a `cn`'s type, base
 * or parts.
 */
import * as g from "@bjornpagen/grizzle";
import { CnPart, natural } from "#pantry/grammar/install.ts";

/**
 * `CnPartIndex`: part → index, each {@link CnPart} place beside its index from 0, the number of
 * `m:sep` children before the part, the last place the one no `type` lists.
 */
export const CnPartIndex = g.closed.relation(
  "CnPartIndex",
  { index: natural, part: g.closedId(CnPart) },
  ["part"],
  CnPart.handles.map((part) => ({ index: BigInt(part), part })),
);

/**
 * The relations the cn laws declare, in one list, as `#pantry/qti/schema.ts` composes them.
 */
export const cnRelations = [CnPartIndex] as const;
