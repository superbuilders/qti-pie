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
 * - Otherwise each credited answer the item's interactions cannot take is dropped: a correct response
 *   no child can enter, or a map entry crediting a value no child can post. No child's answer ever
 *   matched it, so every answer grades as before, and the item is listed for its authors.
 *
 * The judge is the core's own compile, so a repaired item is one the core compiles past its key
 * gate.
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
  declarationsOf(root)
    .filter((declaration) => collapsed(attributeOf(declaration, "identifier") ?? "") === response)
    .flatMap((declaration) => qtiChildren(declaration))
    .filter((part) => part.local === "qti-mapping")
    .flatMap((mapping) => qtiChildren(mapping))
    .filter(
      (entry) =>
        entry.local === "qti-map-entry" &&
        Number(collapsed(attributeOf(entry, "mapped-value") ?? "0")) > 0,
    );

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
 * Make an item's keys enterable, by the rules this module's comment gives.
 *
 * @param root - The item's `qti-assessment-item`, after every other TimeBack repair.
 * @returns The item and what became of each key it changed.
 */
export const enterableKeys = (root: XmlElement): EnterableKeys => {
  const first = unenterable(judge(root));
  if (first === undefined) {
    return { fates: [], root };
  }

  const repeats = withoutRepeats(root);
  if (repeats.root !== root && unenterable(judge(repeats.root)) === undefined) {
    return repeats;
  }

  let item = root;
  const fates: KeyFate[] = [];
  for (
    let refused: ReturnType<typeof unenterable> = first;
    refused !== undefined && fates.length <= declarationsOf(root).length * 2;
    refused = unenterable(judge(item))
  ) {
    const { detail, part, response } = refused;
    if (part === "correct-response") {
      const dropped = withoutCorrect(item, response);
      item = dropped.root;
      fates.push({ kind: "dropped", part, reason: detail, response, values: dropped.values });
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
    const dropping = bad.length === 0 ? entries : bad;
    item = withoutEntries(item, response, new Set(dropping));
    fates.push({
      kind: "dropped",
      part,
      reason: detail,
      response,
      values: dropping.map((entry) => collapsed(attributeOf(entry, "map-key") ?? "")),
    });
  }

  return { fates, root: item };
};
