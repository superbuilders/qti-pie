/**
 * TimeBack's keys no child can enter, written as the mom test reads them (QTI-service's ruling,
 * 2026-12-11; docs/spec-readings.md, reading `census-retired-timeback-fallbacks`): the core
 * refuses an item whose key its own interactions cannot take (`enterableKey`, QTI 3.0.1 §7.19.7),
 * where TimeBack's old service graded it and credited no child. {@link enterableKeys} repairs such
 * a key where its defect is mechanical and its intent plain, and drops it otherwise, so the item
 * grades as it did:
 *
 * - A correct response that repeats a value (`A`, `B`, `A` for a choice interaction; a gap match's
 *   `comma P1` twice) loses each later repeat, where that alone makes every key enterable: the key
 *   the author meant, now one a child can enter (a fate: the item credits what it never could).
 * - Otherwise, where TimeBack's old service compiled the item, each credited answer no child can
 *   enter is dropped: a correct response, or a map entry crediting a value no child can post. The
 *   old service compiled every such item and scored its posted key 0 (QTI-service's compile census:
 *   stubs with no choices, directed pairs turned around, keys naming nothing, a label or a choice
 *   in another case), so every answer grades as before, and the item is listed for its authors.
 * - A mapping whose every entry would be dropped is never left empty (XML Schema requires one): one
 *   no processing reads (beside a `match_correct` template) credits nothing and is dropped whole;
 *   one the processing reads keeps its entries, each mapping to the mapping's default value, as a
 *   posting would map were they absent (`map_response` items whose every key names a gap text by
 *   another identifier; upstream scored them 0).
 * - Where the old service refused the item for a repeated choice (two of one kind with one identifier
 *   in one interaction, or among those outside every interaction: YAE_4's two `choice_1`, incept's
 *   stray hottexts), an unenterable key is left as written, its choices' repairs notwithstanding:
 *   the core refuses the item at compile (`unenterable-key`), as the old service refused it, and
 *   the fate (`left`) names the response and why (QTI-service's ruling of 2026-12-11: admission
 *   takes every TimeBack item, and a key that cannot be graded refuses at compile; no converter
 *   makes such a key gradable).
 *
 * The judge is the core's own compile, so a repaired item is one the core compiles past its key
 * gate, or one it refuses there.
 *
 * @module
 */
import { collapsed } from "@bjornpagen/grizzle-text/text";
import { compileItem } from "#processing/entries.ts";
import type { Checked } from "#processing/operators/operator.ts";
import type { CompiledItem } from "#processing/program.ts";
import { noRubrics } from "#processing/rubric.ts";
import { attributeOf, qtiChildren } from "#processing/xml.ts";
import type { XmlElement, XmlNode } from "#processing/xml.ts";

/**
 * What became of one response's key.
 */
export type KeyFate =
  | {
      readonly kind: "deduplicated";
      /**
       * The values dropped, each a later repeat of one kept.
       */
      readonly removed: readonly string[];
      readonly response: string;
    }
  | {
      readonly kind: "dropped";
      /**
       * What was dropped: the correct response, or map entries.
       */
      readonly part: "correct-response" | "map-entry";
      /**
       * The core's words for why no child could enter it.
       */
      readonly reason: string;
      readonly response: string;
      /**
       * The values dropped: the correct response's, or each entry's key.
       */
      readonly values: readonly string[];
    }
  | {
      readonly kind: "defaulted";
      /**
       * The core's words for why no child could post them.
       */
      readonly reason: string;
      readonly response: string;
      /**
       * Each entry's key, now mapping to the mapping's default value.
       */
      readonly values: readonly string[];
    }
  | {
      readonly kind: "left";
      /**
       * What was left as written: the correct response, or the mapping.
       */
      readonly part: "correct-response" | "map-entry";
      /**
       * The core's words for why no child could enter it, which it refuses the item with.
       */
      readonly reason: string;
      readonly response: string;
    };

/**
 * An item's keys made enterable: the item (itself, the same object, where every key was), and what
 * became of each key it changed.
 */
export interface EnterableKeys {
  readonly fates: readonly KeyFate[];
  readonly root: XmlElement;
}

/**
 * The digest the judging compile takes: the judgment reads no digest.
 */
const judged = { sha256: "0".repeat(64) } as const;

/**
 * The core's judgment of an item.
 *
 * @param root - The item.
 * @returns The compile's result.
 */
const judge = (root: XmlElement): Checked<CompiledItem> => compileItem(root, judged, noRubrics);

/**
 * The response and the part an `unenterable-key` refusal names, where the compile refuses so.
 *
 * @param checked - The compile's result.
 * @returns The response, the part, and the refusal's words.
 */
const unenterable = (
  checked: Checked<CompiledItem>,
):
  | {
      readonly detail: string;
      readonly part: "correct-response" | "map-entry";
      readonly response: string;
    }
  | undefined => {
  if (checked.ok || checked.refusal.code !== "unenterable-key") {
    return undefined;
  }

  const { detail } = checked.refusal;
  const mapEntry = "'s a map entry it credits ";
  const correct = "'s its correct response ";
  const at = detail.indexOf(mapEntry);
  const correctAt = detail.indexOf(correct);
  if (at > 0) {
    return { detail, part: "map-entry", response: detail.slice(0, at) };
  }

  return correctAt > 0
    ? { detail, part: "correct-response", response: detail.slice(0, correctAt) }
    : undefined;
};

/**
 * An element's text children's text, collapsed.
 *
 * @param element - The element.
 * @returns The text.
 */
const textIn = (element: XmlElement): string =>
  collapsed(element.children.map((child) => (child.kind === "text" ? child.value : "")).join(""));

/**
 * An item with one response declaration's children rewritten.
 *
 * @param root - The item.
 * @param response - The response.
 * @param rewrite - The rewrite of its children.
 * @returns The item.
 */
const withDeclaration = (
  root: XmlElement,
  response: string,
  rewrite: (children: readonly XmlNode[]) => readonly XmlNode[],
): XmlElement => ({
  ...root,
  children: root.children.map((child) =>
    child.kind === "element" &&
    child.local === "qti-response-declaration" &&
    collapsed(attributeOf(child, "identifier") ?? "") === response
      ? { ...child, children: rewrite(child.children) }
      : child,
  ),
});

/**
 * The response declarations of an item.
 *
 * @param root - The item.
 * @returns The declarations.
 */
const declarationsOf = (root: XmlElement): readonly XmlElement[] =>
  qtiChildren(root).filter((child) => child.local === "qti-response-declaration");

/**
 * An item whose correct responses lose each later repeat of a value, and what each lost.
 *
 * @param root - The item.
 * @returns The item and its fates; the item itself where no value repeats.
 */
const withoutRepeats = (root: XmlElement): EnterableKeys => {
  let item = root;
  const fates: KeyFate[] = [];
  for (const declaration of declarationsOf(root)) {
    const response = collapsed(attributeOf(declaration, "identifier") ?? "");
    const removed: string[] = [];
    item = withDeclaration(item, response, (children) =>
      children.map((part) => {
        if (part.kind !== "element" || part.local !== "qti-correct-response") {
          return part;
        }

        const seen = new Set<string>();
        const kept = part.children.filter((value) => {
          if (value.kind !== "element" || value.local !== "qti-value") {
            return true;
          }

          const text = textIn(value);
          if (seen.has(text)) {
            removed.push(text);

            return false;
          }

          seen.add(text);

          return true;
        });

        return kept.length === part.children.length ? part : { ...part, children: kept };
      }),
    );
    if (removed.length > 0) {
      fates.push({ kind: "deduplicated", removed, response });
    }
  }

  return { fates, root: fates.length === 0 ? root : item };
};

/**
 * An item with a response's correct response dropped, and its values.
 *
 * @param root - The item.
 * @param response - The response.
 * @returns The item and the values dropped.
 */
const withoutCorrect = (
  root: XmlElement,
  response: string,
): { readonly root: XmlElement; readonly values: readonly string[] } => {
  const values: string[] = [];
  const item = withDeclaration(root, response, (children) =>
    children.filter((part) => {
      if (part.kind !== "element" || part.local !== "qti-correct-response") {
        return true;
      }

      for (const value of qtiChildren(part)) {
        values.push(textIn(value));
      }

      return false;
    }),
  );

  return { root: item, values };
};

/**
 * The map entries of a response that credit more than nothing.
 *
 * @param root - The item.
 * @param response - The response.
 * @returns The entries.
 */
const creditingEntries = (root: XmlElement, response: string): readonly XmlElement[] =>
  entriesOf(root, response).filter(
    (entry) => Number(collapsed(attributeOf(entry, "mapped-value") ?? "0")) > 0,
  );

/**
 * Every map entry of a response's mapping.
 *
 * @param root - The item.
 * @param response - The response.
 * @returns The entries.
 */
const entriesOf = (root: XmlElement, response: string): readonly XmlElement[] =>
  declarationsOf(root)
    .filter((declaration) => collapsed(attributeOf(declaration, "identifier") ?? "") === response)
    .flatMap((declaration) => qtiChildren(declaration))
    .filter((part) => part.local === "qti-mapping")
    .flatMap((mapping) => qtiChildren(mapping))
    .filter((entry) => entry.local === "qti-map-entry");

/**
 * An item with some map entries dropped.
 *
 * @param root - The item.
 * @param response - The response.
 * @param dropped - The entries.
 * @returns The item.
 */
const withoutEntries = (
  root: XmlElement,
  response: string,
  dropped: ReadonlySet<XmlElement>,
): XmlElement =>
  withDeclaration(root, response, (children) =>
    children.map((part) =>
      part.kind === "element" && part.local === "qti-mapping"
        ? {
            ...part,
            children: part.children.filter(
              (entry) => !(entry.kind === "element" && dropped.has(entry)),
            ),
          }
        : part,
    ),
  );

/**
 * Whether an item's processing reads a response's mapping: a `qti-map-response` or
 * `qti-map-response-point` of it, or a template that maps (`map_response`, `map_response_point`).
 *
 * @param root - The item.
 * @param response - The response.
 * @returns Whether it does.
 */
const mappingRead = (root: XmlElement, response: string): boolean => {
  const reads = (element: XmlElement): boolean =>
    ((element.local === "qti-map-response" || element.local === "qti-map-response-point") &&
      collapsed(attributeOf(element, "identifier") ?? "") === response) ||
    (element.local === "qti-response-processing" &&
      (attributeOf(element, "template") ?? "").includes("map_response")) ||
    qtiChildren(element).some(reads);

  return qtiChildren(root).some(
    (child) =>
      child.local !== "qti-item-body" && child.local !== "qti-response-declaration" && reads(child),
  );
};

/**
 * An item with some map entries mapping to their mapping's default value, which a posting they
 * match then maps to as it would were they absent: where dropping them would leave a mapping the
 * processing reads with no entry, which XML Schema refuses.
 *
 * @param root - The item.
 * @param response - The response.
 * @param defaulting - The entries.
 * @returns The item.
 */
const defaulted = (
  root: XmlElement,
  response: string,
  defaulting: ReadonlySet<XmlElement>,
): XmlElement =>
  withDeclaration(root, response, (children) =>
    children.map((part) => {
      if (part.kind !== "element" || part.local !== "qti-mapping") {
        return part;
      }

      const value = attributeOf(part, "default-value") ?? "0";

      return {
        ...part,
        children: part.children.map((entry) =>
          entry.kind === "element" && defaulting.has(entry)
            ? {
                ...entry,
                attributes: entry.attributes.map((attribute) =>
                  attribute.local === "mapped-value" ? { ...attribute, value } : attribute,
                ),
              }
            : entry,
        ),
      };
    }),
  );

/**
 * The choice classes TimeBack's old service held to an identifier of their own, each with the kinds
 * it shares identifiers with (beyond-qti-2 9d08345, `src/qti/rules/interactions.ts`'s `CHOICES`).
 */
const choiceKinds: ReadonlyMap<string, readonly string[]> = new Map([
  ["qti-simple-choice", ["choice"]],
  ["qti-simple-associable-choice", ["choice"]],
  ["qti-inline-choice", ["choice"]],
  ["qti-hotspot-choice", ["choice", "hotspot"]],
  ["qti-associable-hotspot", ["hotspot"]],
  ["qti-gap", ["gap"]],
  ["qti-gap-img", ["image"]],
  ["qti-gap-text", ["text"]],
  ["qti-hottext", ["hottext"]],
]);

/**
 * Whether an item gives two choices of one kind one identifier where TimeBack's old service refused
 * it (`duplicate-identifier`, qti-pie 9b4f7067's dated fallback `choice-identity-per-interaction`
 * under beyond-qti-2 9d08345, as `checkChoiceIdentifier` scopes it): within one interaction, or
 * among the choices outside every interaction, a choice writing no identifier counting as the
 * empty one. A choice inside an interaction and one outside it, or two in different interactions,
 * may share one, as the old service read it.
 *
 * @param root - The item as written.
 * @returns Whether the old service refused it for a repeated choice.
 */
const repeatsAChoice = (root: XmlElement): boolean => {
  const scopes = new Map<XmlElement, Set<string>>();
  const repeats = (element: XmlElement, scope: XmlElement): boolean => {
    const inner = element.local.endsWith("-interaction") ? element : scope;
    const kinds = choiceKinds.get(element.local);
    const identifier = attributeOf(element, "identifier") ?? "";
    if (kinds !== undefined) {
      const seen = scopes.get(scope) ?? new Set<string>();
      scopes.set(scope, seen);
      const keys = kinds.map((kind) => `${kind} ${collapsed(identifier)}`);
      if (keys.some((key) => seen.has(key))) {
        return true;
      }

      for (const key of keys) {
        seen.add(key);
      }
    }

    return qtiChildren(element).some((child) => repeats(child, inner));
  };

  return repeats(root, root);
};

/**
 * Drop an item's unenterable keys one refusal at a time, each where a test allows it, else leave it
 * and stop: the core refuses the item at that key.
 *
 * @param root - The item.
 * @param may - Whether an unenterable key may be dropped.
 * @returns The item and the fates.
 */
const dropped = (root: XmlElement, may: () => boolean): EnterableKeys => {
  let item = root;
  const fates: KeyFate[] = [];
  for (
    let refused = unenterable(judge(item));
    refused !== undefined && fates.length <= declarationsOf(root).length * 2;
    refused = unenterable(judge(item))
  ) {
    const { detail, part, response } = refused;
    const left: KeyFate = { kind: "left", part, reason: detail, response };
    if (!may()) {
      return { fates: [...fates, left], root: item };
    }

    if (part === "correct-response") {
      const without = withoutCorrect(item, response);
      item = without.root;
      fates.push({ kind: "dropped", part, reason: detail, response, values: without.values });
      continue;
    }

    const entries = creditingEntries(item, response);
    const bad = entries.filter((entry) => {
      const alone = withoutEntries(
        withoutCorrect(item, response).root,
        response,
        new Set(entries.filter((other) => other !== entry)),
      );

      return unenterable(judge(alone))?.response === response;
    });
    const dropping = new Set(bad.length === 0 ? entries : bad);
    if (entriesOf(item, response).every((entry) => dropping.has(entry))) {
      const read = mappingRead(item, response);
      const unmapped = read
        ? defaulted(item, response, dropping)
        : withDeclaration(item, response, (children) =>
            children.filter(
              (child) => !(child.kind === "element" && child.local === "qti-mapping"),
            ),
          );
      if (unenterable(judge(unmapped))?.response === response) {
        return { fates: [...fates, left], root: item };
      }

      item = unmapped;
      if (read) {
        fates.push({
          kind: "defaulted",
          reason: detail,
          response,
          values: [...dropping].map((entry) => collapsed(attributeOf(entry, "map-key") ?? "")),
        });
        continue;
      }
    } else {
      item = withoutEntries(item, response, dropping);
    }

    fates.push({
      kind: "dropped",
      part,
      reason: detail,
      response,
      values: [...dropping].map((entry) => collapsed(attributeOf(entry, "map-key") ?? "")),
    });
  }

  return { fates, root: item };
};

/**
 * Make an item's keys enterable, by the rules this module's comment gives.
 *
 * @param written - The item as written, before the converter's gap and choice repairs
 *   (`repeatedGaps` to `choiceIdentity`): what decides whether the old service compiled it.
 * @param root - The item's `qti-assessment-item`, after every other TimeBack repair.
 * @returns The item and what became of each key it changed or left.
 */
export const enterableKeys = (written: XmlElement, root: XmlElement): EnterableKeys => {
  if (unenterable(judge(root)) === undefined) {
    return { fates: [], root };
  }

  const repeats = withoutRepeats(root);
  if (repeats.root !== root && unenterable(judge(repeats.root)) === undefined) {
    return repeats;
  }

  const compiledUpstream = !repeatsAChoice(written);

  return dropped(root, () => compiledUpstream);
};
