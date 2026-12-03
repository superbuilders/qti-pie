/**
 * Alpha's drawn words: the read-aloud QC refusal of content whose visible words a renderer draws
 * from an attribute, so no text of the document holds them and the said sentence would have a hole
 * where they stand ("A bus travels miles in minutes." where the page shows "25 miles in 30
 * minutes"). Alpha's form is `data-latex`: an element whose LaTeX AlphaTest's renderer draws, which
 * no QTI 3.0.1 reader shows. The attributes a renderer draws from are one list, core's (`drawnFrom`
 * in `#plate/speech/said.ts`, which compares choices by what they draw); the refusal of such words
 * is Alpha's (the `alpha/` boundary), so this check lives here and a host runs it beside core's
 * `qcOf` (`#plate/speech/qc.ts`): content says such words in canonical QTI, MathML with its
 * `alttext` (MathML 3 section 2.2.1) or text.
 *
 * @module
 */
import type { SourceDocument, SourceElement } from "#plate/document/source.ts";
import { walk } from "#plate/document/source.ts";
import type { Refusal } from "#plate/speech/qc.ts";
import { drawnFrom, silences } from "#plate/speech/said.ts";

/**
 * The roots of what a document shows, whose content is said.
 */
const shownRoots: ReadonlySet<string> = new Set([
  "qti-item-body",
  "qti-modal-feedback",
  "qti-stimulus-body",
]);

/**
 * Whether an element writes one of the attributes a renderer draws its words from.
 *
 * @param element The element.
 * @returns The attribute, or none.
 */
const drawnAttribute = (element: SourceElement): string | undefined =>
  element.attributes.find(
    (attribute) => attribute.namespace === "" && drawnFrom.get(attribute.local) === "words",
  )?.local;

/**
 * Every refusal of drawn words in a document: each element in a shown root, not silenced by
 * `data-qti-suppress-tts` on it or an ancestor, that writes an attribute a renderer of Alpha's
 * draws its words from (law `sayable`).
 *
 * @param document The document's source.
 * @returns Its refusals, none where it holds no drawn words that are said.
 */
export const drawnRefusals = (document: SourceDocument): readonly Refusal[] => {
  const silenced = new Set<string>();
  const shown = new Set<string>();
  const refusals: Refusal[] = [];
  for (const { element, parent, path } of walk(document)) {
    const above = parent._tag === "Some" ? path.slice(0, path.lastIndexOf("/")) : "";
    if (silenced.has(above) || silences(element)) {
      silenced.add(path);
      continue;
    }

    if (shown.has(above) || shownRoots.has(element.local)) {
      shown.add(path);
      const attribute = drawnAttribute(element);
      if (attribute !== undefined && shown.has(above)) {
        refusals.push({
          law: "sayable",
          path,
          why: `a renderer draws these words from ${attribute}, which no reading holds: write them as MathML with alttext, or as text`,
        });
      }
    }
  }

  return refusals;
};
