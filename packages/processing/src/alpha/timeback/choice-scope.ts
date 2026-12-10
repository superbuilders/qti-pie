/**
 * TimeBack fallback `choice-identity-per-interaction` (docs/spec-readings.md, reading
 * `census-retired-timeback-fallbacks`): on TimeBack's entry alone, a choice's identifier is its
 * class's alone within the interaction that holds it, where QTI 3.0.1 makes it the document's
 * (reading `choice-identifier-scope`, the core's `repeatedChoice`, which only the core's entry
 * checks). TimeBack's store holds items whose interactions repeat one another's choice identifiers
 * (`option_0`..`option_3` in each of five Inline Choice interactions), and its players post those
 * identifiers, each under its own interaction's response; the old service (beyond-qti-2 0f3d7b96)
 * bound each response to its own declaration and never read a choice. Renaming them would change
 * what the players post, so the item is read as written: each interaction's choices are told apart
 * from one another, and admission already judges a response against its own interaction's choices.
 * Two choices of one class in ONE interaction still share no identifier, nor do two that no
 * interaction holds. It goes once a census of the store shows no item needs it
 * (`#processing/alpha/timeback/census.ts`): then TimeBack's entry checks the core's law again.
 *
 * @module
 */
import { collapsed } from "@bjornpagen/grizzle-text/text";
import { choiceClasses } from "#processing/compile/body.ts";
import type { Refusal } from "#processing/operators/operator.ts";
import { attributeOf, qtiChildren } from "#processing/xml.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * A body element still to visit, with the nearest interaction holding it (`undefined` where none
 * does: the document's scope).
 */
interface Pending {
  readonly element: XmlElement;
  readonly scope: XmlElement | undefined;
}

/**
 * The refusal of an item where two elements of one choice class share an identifier within the
 * nearest interaction holding both, or where neither is held by any interaction.
 *
 * @param root - The item's `qti-assessment-item`, after the other TimeBack fallbacks.
 * @returns The refusal, or `undefined` where every identifier is its class's alone in its scope.
 */
export const repeatedChoiceInInteraction = (root: XmlElement): Refusal | undefined => {
  const seen = new Map<XmlElement | undefined, Map<string, Set<string>>>();
  const pending: Pending[] = qtiChildren(root)
    .filter((child) => child.local === "qti-item-body")
    .slice(0, 1)
    .map((body) => ({ element: body, scope: undefined }));
  for (let next = pending.pop(); next !== undefined; next = pending.pop()) {
    const { element } = next;
    const scope = element.local.endsWith("-interaction") ? element : next.scope;
    if (choiceClasses.has(element.local)) {
      const written = attributeOf(element, "identifier");
      const identifier = written === undefined ? "" : collapsed(written);
      const classes = seen.get(scope) ?? new Map<string, Set<string>>();
      const held = classes.get(element.local) ?? new Set<string>();
      if (held.has(identifier)) {
        return {
          code: "duplicate-identifier",
          detail: `give each ${element.local} of one interaction an identifier of its own: ${identifier} is borne twice (QTI 3.0.1 §5.7.1 and its siblings; TimeBack's fallback choice-identity-per-interaction scopes it to the interaction)`,
          place: element.start,
        };
      }

      held.add(identifier);
      classes.set(element.local, held);
      seen.set(scope, classes);
    }

    for (const child of element.children) {
      if (child.kind === "element") {
        pending.push({ element: child, scope });
      }
    }
  }

  return undefined;
};
