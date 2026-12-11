/**
 * The laws design T holds at admission, by the law oracle's names (`#pantry/test/oracle.ts`): the
 * host judge's ({@link judgedLaws}), the package laws admission judges ({@link packageLaws}), and
 * the oracle's laws the database holds by a key or a containment over the facts
 * ({@link factRules}, by their rules). The oracle states more (the overlay laws over expressions,
 * the assembly of includes, LOM): those design T leaves to processing's compile (SCHEMA-AUDIT's
 * ruling, design.md §(e)), so a test that holds admission to the oracle reads only these.
 *
 * @module
 */
import type { LawName } from "#pantry/grammar/judge.ts";

/**
 * The laws the judge and the oracle both state, each judged over one document alone. "Document
 * lang" reads a manifest's metadata against its documents, a package law the judge leaves to
 * admission, and the oracle's assembly laws read an include's merged documents, which design T
 * never assembles.
 */
export const judgedLaws: ReadonlySet<LawName> = new Set<LawName>([
  "AL1 admission",
  "AL2 distinct",
  "AL3 required",
  "AL4 data name",
  "AL4 declared data name",
  "AL4 open name key",
  "Attribute prefix",
  "Data SSML",
  "Data SSML text",
  "DocumentId key",
  "Double bound",
  "Foreign attribute class",
  "Foreign element class",
  "Foreign simple content",
  "Idref target",
  "Media source src",
  "MathML align first",
  "MathML align placement",
  "MathML arity",
  "MathML cn form",
  "MathML foreign element",
  "MathML head qualifier",
  "MathML maction selection",
  "MathML share cycle",
  "N5 Follow",
  "N5 admitted",
  "N6 ancestry",
  "N7 Counted",
  "N7 Last",
  "N7 barred by",
  "N8 nearest",
  "Namespace name",
  "OpenElementName canonical",
  "Picture source srcset",
  "SSML lexicon reference",
  "SSML trim mark",
  "Strictly held",
  "Table headers",
  "TextDomain",
  "Track srclang",
  "XsiType available",
  "XsiType derived",
  "default hotspot last slot",
  "value domain",
]);

/**
 * {@link judgedLaws}' names, as the oracle's breaches name laws: plain text.
 */
export const judgedLawNames: ReadonlySet<string> = judgedLaws;

/**
 * The package laws admission judges in the host, beside the grammar's (`admitEntries` of
 * `#pantry/import/admit.ts`).
 */
export const packageLaws: ReadonlySet<LawName> = new Set<LawName>([
  "Document entry",
  "File exists",
  "RootOfType",
  "Structure identifier",
]);

/**
 * {@link packageLaws}' names, as the oracle's breaches name laws: plain text.
 */
export const packageLawNames: ReadonlySet<string> = packageLaws;

/**
 * The rules of the oracle's laws the database holds over design T's facts, each refused there
 * under the facts' own law (rule `stored-fact`): a declaration's key, an interaction's binding to a
 * declared response and its one interaction per response, and a choice's identifier within its
 * response.
 */
export const factRules: ReadonlySet<string> = new Set([
  "binding-declared",
  "binding-unique",
  "choice-identifier-distinct",
  "declaration-key",
]);
