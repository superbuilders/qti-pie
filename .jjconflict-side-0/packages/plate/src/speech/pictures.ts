/**
 * The pictures a document shows whose text alternative is missing or no alternative, each with what
 * a describer needs to write one: where it stands, its source, the alternative it has, and the
 * words around it. Pure and synchronous: one walk of the source tree, the same paths `walk` gives
 * (`#plate/document/source.ts`) and `saidOf` locates parts by (`#plate/speech/said.ts`).
 *
 * A picture is an `img` of a shown root (an item's body, a modal feedback, a stimulus's body) not
 * silenced by `data-qti-suppress-tts`. Its alternative is missing where it writes no `alt` (HTML:
 * "the alt attribute must be specified"), and no alternative where its `alt` is a placeholder, a
 * programming reference or a file name (WCAG 2.2 failure F30, `isPlaceholder`). An `alt=""` is a
 * decorative image, an author's statement, and is not listed.
 *
 * @module
 * @see https://html.spec.whatwg.org/multipage/images.html#alt
 * @see https://www.w3.org/WAI/WCAG22/Techniques/failures/F30
 */
import { regex } from "arkregex";
import type { SourceDocument, SourceElement } from "#plate/document/source.ts";
import { qtiNamespace, walk } from "#plate/document/source.ts";
import { isPlaceholder, saidOf, silences } from "#plate/speech/said.ts";

/**
 * A choice of the interaction a picture stands in: its identifier and its said text, none where it
 * says nothing.
 */
export interface PictureChoice {
  readonly identifier: string;
  readonly text: string | undefined;
}

/**
 * A picture to describe: its element's path, its `src`, the `alt` it writes (none where it writes
 * none), the interaction it stands in by its local name and the choice it stands in by its
 * identifier (none outside one), the said text of the parts of the document outside every choice
 * (the stem, in document order), and that interaction's choices.
 */
export interface Picture {
  readonly alt: string | undefined;
  readonly choice: string | undefined;
  readonly choices: readonly PictureChoice[];
  readonly interaction: string | undefined;
  readonly path: string;
  readonly src: string;
  readonly stem: readonly string[];
}

/**
 * The choices a child acts on, by their QTI local names.
 */
const choiceKinds: ReadonlySet<string> = new Set([
  "qti-simple-choice",
  "qti-inline-choice",
  "qti-gap-text",
  "qti-gap-img",
  "qti-hottext",
  "qti-simple-associable-choice",
  "qti-hotspot-choice",
  "qti-associable-hotspot",
]);

/**
 * The roots of what a document shows.
 */
const shownRoots: ReadonlySet<string> = new Set([
  "qti-item-body",
  "qti-modal-feedback",
  "qti-stimulus-body",
]);

/**
 * The value of an attribute of no namespace.
 *
 * @param element The element.
 * @param local Its local name.
 * @returns Its value, none where it is not written.
 */
const attributeOf = (element: SourceElement, local: string): string | undefined =>
  element.attributes.find((attribute) => attribute.namespace === "" && attribute.local === local)
    ?.value;

/**
 * A path step's sibling index.
 */
const stepIndex = regex("\\[[0-9]+\\]$", "u");

/**
 * A path step's element name, its sibling index dropped.
 *
 * @param step A step.
 * @returns Its name.
 */
const nameOf = (step: string): string => step.replace(stepIndex, "");

/**
 * The step of a path that ends a path's element, the step's sibling index dropped.
 *
 * @param path A path.
 * @returns Its last element's name.
 */
const lastName = (path: string): string => nameOf(path.split("/").at(-1) ?? "");

/**
 * Where an element stands: the choice and the interaction it is inside, none outside one.
 */
interface Context {
  readonly choice: string | undefined;
  readonly interaction: string | undefined;
  readonly interactionPath: string | undefined;
}

/**
 * The context outside every interaction.
 */
const outside: Context = { choice: undefined, interaction: undefined, interactionPath: undefined };

/**
 * Every picture of a document to describe, in document order.
 *
 * @param document The document's source.
 * @returns Its pictures whose text alternative is missing or no alternative.
 */
export const picturesToDescribe = (document: SourceDocument): readonly Picture[] => {
  const parts = saidOf(document).parts;
  const byPath = new Map(parts.map((part) => [part.path, part.text] as const));
  const isChoicePath = (path: string): boolean =>
    path.split("/").some((step) => choiceKinds.has(nameOf(step)));
  const stem = parts.filter((part) => !isChoicePath(part.path)).map((part) => part.text);
  const silenced = new Set<string>();
  const shown = new Set<string>();
  const context = new Map<string, Context>();
  const choicesOf = new Map<string, PictureChoice[]>();
  const pictures: Picture[] = [];
  for (const { element, parent, path } of walk(document)) {
    const above = parent._tag === "Some" ? path.slice(0, path.lastIndexOf("/")) : "";
    const name = element.namespace === qtiNamespace ? element.local : "";
    const inherited = context.get(above) ?? outside;
    const here: Context = {
      choice: choiceKinds.has(name) ? attributeOf(element, "identifier") : inherited.choice,
      interaction: name.endsWith("-interaction") ? name : inherited.interaction,
      interactionPath: name.endsWith("-interaction") ? path : inherited.interactionPath,
    };
    context.set(path, here);
    if (choiceKinds.has(name) && here.interactionPath !== undefined) {
      const list = choicesOf.get(here.interactionPath) ?? [];
      list.push({ identifier: attributeOf(element, "identifier") ?? "", text: byPath.get(path) });
      choicesOf.set(here.interactionPath, list);
    }

    if (silenced.has(above) || silences(element)) {
      silenced.add(path);
      continue;
    }

    if (shownRoots.has(name) || shown.has(above)) {
      shown.add(path);
    }

    const alt = attributeOf(element, "alt");
    if (
      name === "img" &&
      shown.has(above) &&
      (alt === undefined || isPlaceholder(alt)) &&
      lastName(path) === "img"
    ) {
      pictures.push({
        alt,
        choice: here.choice,
        choices: [],
        interaction: here.interaction,
        path,
        src: attributeOf(element, "src") ?? "",
        stem,
      });
    }
  }

  return pictures.map((picture) => {
    const interactionPath = context.get(picture.path)?.interactionPath;

    return {
      ...picture,
      choices: interactionPath === undefined ? [] : (choicesOf.get(interactionPath) ?? []),
    };
  });
};
