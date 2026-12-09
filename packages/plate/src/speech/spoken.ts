/**
 * The one resolver of read-aloud's audio: part -> catalog -> spoken card -> file -> address. A said
 * part that the page plays is the whole said content of an element that references a catalog
 * (`data-catalog-idref`), whose one `spoken` card holds its author's recording (implementation
 * guide 5.2.8.3), and the recording is that card's files, each a file of the package. The page
 * plays a file at the address the configuration's `assets` gives its package path, which the host
 * signs when it opens the item (ledger's `Host.mediaUrlOf`), so every read-aloud control, the
 * accommodation's and an explicit one alike, plays the same file by the same rule. Pure and
 * synchronous.
 *
 * - {@link spokenCardsOf} reads a document's recorded cards, by catalog id: the rule of what a
 *   recording is, which the read-aloud QC level and the part finder (`saidOf` in
 *   `#plate/speech/said.ts`) read too.
 * - {@link recordingSourcesOf} gives a recording's sources as the page plays them, and
 *   {@link missingRecordingOf} the first of its files `assets` gives no address.
 *
 * Two readers of spoken cards stand apart from it until AlphaTest's live content is retired with
 * AlphaTest, by Bjorn's ruling of 2026-12-09 ("Let them die with alpha test"): AlphaTest's
 * activation check (`#plate/alpha/read-aloud-recorded.ts`) and the body flow's card scan
 * (`spokenCards` in `#plate/alpha/body-flow.ts`), which read the legacy cards AlphaTest's player
 * plays today. Neither is on metis's path.
 *
 * @module
 */
import { regex } from "arkregex";
import { Option, Result } from "effect";
import type { SourceDocument, SourceElement } from "#plate/document/source.ts";
import { qtiNamespace, walk } from "#plate/document/source.ts";
import { addressUrl, classifyUrl, missingPathOf } from "#plate/model/url.ts";
import type { Asset, PackagePath } from "#plate/model/url.ts";

/**
 * The value of an attribute of no namespace, none where the element does not write it.
 *
 * @param element The element.
 * @param local The attribute's local name.
 * @returns Its value as written.
 */
const attributeOf = (element: SourceElement, local: string): string | undefined =>
  element.attributes.find((attribute) => attribute.namespace === "" && attribute.local === local)
    ?.value;

/**
 * An element's local name where it is in QTI's namespace, none elsewhere.
 *
 * @param element The element.
 * @returns Its name.
 */
const qtiName = (element: SourceElement): string | undefined =>
  element.namespace === qtiNamespace ? element.local : undefined;

/**
 * XML's white space.
 */
const xmlSpaces = regex("[ \\t\\n\\r]+", "gu");

/**
 * Collapse a text's XML white space to single spaces, trimmed.
 *
 * @param text The text.
 * @returns The text, collapsed.
 */
const collapsed = (text: string): string => text.replaceAll(xmlSpaces, " ").trim();

/**
 * One of a recorded card's files: its href as written, a package path, and its `mime-type`, an
 * audio type.
 */
export interface CardFile {
  readonly href: string;
  readonly mimeType: string;
}

/**
 * A prerecorded reading of a portion of the content: the files of the one `qti-card-entry` of a
 * catalog's `spoken` card (implementation guide 5.2.8.3, "Spoken (prerecorded or catalog
 * pronunciation)": "The intended audience for the prerecorded sound files is the reading-type
 * computer-read-aloud candidates, so the files are stored within a qti-card-entry ... The intent of
 * the storage of the audio files is to present the audio as an alternative to the written text
 * provided in the default content"), each a format of the one recording ("use the mime-type
 * attribute to differentiate between the file types, where the delivery system determines which
 * file type is most appropriate", section 3.7.10), and the catalog's id.
 */
export interface Recording {
  readonly catalog: string;
  readonly files: readonly [CardFile, ...CardFile[]];
}

/**
 * The `support` of a catalog card for the spoken support (implementation guide 5.2.8.3).
 */
const spokenSupport = "spoken";

/**
 * The reading type a recording is for: the Access for All PNP's `computer-read-aloud`, the reading
 * type read-aloud presents (spec reading `read-aloud-controls`).
 */
const recordedReadingType = "computer-read-aloud";

/**
 * Give an element's element children, none where it holds text other than white space or an
 * entity reference: the content of a card or a card entry that holds only elements.
 *
 * @param element The element.
 * @returns Its element children, none where it holds any other content.
 */
const elementsOnly = (element: SourceElement): readonly SourceElement[] | undefined => {
  const elements: SourceElement[] = [];
  for (const child of element.children) {
    if (child.kind === "element") {
      elements.push(child);
    } else if (child.kind === "entity" || collapsed(child.text) !== "") {
      return undefined;
    }
  }

  return elements;
};

/**
 * Give the files of a recorded `spoken` card, none where the card is no recording: a `qti-card` of
 * `support` `spoken` holding one `qti-card-entry`, its `data-reading-type`
 * `computer-read-aloud` (implementation guide 5.2.8.3: "the files are stored within a
 * qti-card-entry, and a custom attribute is used to specify that the sound files are only for the
 * reading-type computer-read-aloud candidates"), which holds one or more `qti-file-href`, each a
 * file of the package (a package path, never a remote URL a page would fetch) of an `audio/` media
 * type, and nothing else. A spoken card of any other content, text for a speech engine
 * (`qti-html-content`) among it, is no recording.
 *
 * @param card The `qti-card`.
 * @returns Its files, none where it is no recording.
 */
const cardFilesOf = (card: SourceElement): Recording["files"] | undefined => {
  if (qtiName(card) !== "qti-card" || attributeOf(card, "support")?.trim() !== spokenSupport) {
    return undefined;
  }

  const [entry, ...others] = elementsOnly(card) ?? [];
  if (
    entry === undefined ||
    others.length > 0 ||
    qtiName(entry) !== "qti-card-entry" ||
    attributeOf(entry, "data-reading-type")?.trim() !== recordedReadingType
  ) {
    return undefined;
  }

  const files = (elementsOnly(entry) ?? []).map((file): CardFile | undefined => {
    const href = collapsed(
      file.children.map((child) => (child.kind === "text" ? child.text : "")).join(""),
    );
    const mimeType = attributeOf(file, "mime-type")?.trim() ?? "";

    return qtiName(file) === "qti-file-href" &&
      file.children.every((child) => child.kind === "text") &&
      mimeType.startsWith("audio/") &&
      classifyUrl("resource", href).kind === "package"
      ? { href, mimeType }
      : undefined;
  });
  const [first, ...rest] = files;
  if (first === undefined || files.some((file) => file === undefined)) {
    return undefined;
  }

  return [first, ...rest.filter((file): file is CardFile => file !== undefined)];
};

/**
 * A document's recorded cards ({@link spokenCardsOf}): the recording of each catalog that holds
 * one, by the catalog's id, and each recorded card and its entry, which the dialect law admits.
 */
export interface SpokenCards {
  readonly cards: ReadonlySet<SourceElement>;
  readonly recordings: ReadonlyMap<string, Recording>;
}

/**
 * Find a document's recorded cards: each `qti-catalog` whose one `spoken` card is a recording
 * ({@link cardFilesOf}) holds that recording, by its `id`. A catalog with two `spoken` cards holds
 * none, since nothing says which is played; its cards are no recording.
 *
 * @param document The document's source.
 * @returns Its recorded cards.
 */
export const spokenCardsOf = (document: SourceDocument): SpokenCards => {
  const cards = new Set<SourceElement>();
  const recordings = new Map<string, Recording>();
  for (const { element } of walk(document)) {
    const id = attributeOf(element, "id")?.trim() ?? "";
    if (qtiName(element) !== "qti-catalog" || id === "" || recordings.has(id)) {
      continue;
    }

    const spoken = element.children.filter(
      (child): child is SourceElement =>
        child.kind === "element" &&
        qtiName(child) === "qti-card" &&
        attributeOf(child, "support")?.trim().toLowerCase() === spokenSupport,
    );
    const [card] = spoken;
    const files = spoken.length === 1 && card !== undefined ? cardFilesOf(card) : undefined;
    if (card !== undefined && files !== undefined) {
      recordings.set(id, { catalog: id, files });
      cards.add(card);
      for (const entry of card.children) {
        if (entry.kind === "element") {
          cards.add(entry);
        }
      }
    }
  }

  return { cards, recordings };
};

/**
 * The attribute by which an element references a catalog of alternative content (information
 * model section 5.15.9; implementation guide section 3.7.10.2).
 */
const catalogReference = "data-catalog-idref";

/**
 * Give the recording an element's catalog holds, none where it references none or its catalog
 * holds none.
 *
 * @param element The element.
 * @param cards The document's recorded cards ({@link spokenCardsOf}).
 * @returns The recording.
 */
export const recordingOf = (
  element: SourceElement,
  cards: Pick<SpokenCards, "recordings">,
): Recording | undefined =>
  cards.recordings.get(attributeOf(element, catalogReference)?.trim() ?? "");

/**
 * What the page needs to address a document's files: its location, against which a package path
 * resolves, and the address the host gives each file by its path from the package root.
 */
export interface Located {
  readonly assets: ReadonlyMap<PackagePath, Asset>;
  readonly document: PackagePath;
}

/**
 * Give the sources of a recording as the page plays them: each of its card's files at the address
 * the configuration's `assets` gives it, with its media type, in the card's order, the browser
 * playing the first it can. A file `assets` gives no address is none ({@link missingRecordingOf}
 * refuses the page first), and one the host withholds is none.
 *
 * @param recording The recording.
 * @param located The document's location and the assets.
 * @returns The sources.
 */
export const recordingSourcesOf = (
  recording: Recording,
  located: Located,
): readonly { readonly src: string; readonly type: string }[] =>
  recording.files.flatMap((file) => {
    const url = classifyUrl("resource", file.href);

    return url.kind === "dropped"
      ? []
      : Option.toArray(
          Result.getSuccess(addressUrl(url, located.document, located.assets)).pipe(
            Option.map((src) => ({ src, type: file.mimeType })),
          ),
        );
  });

/**
 * Give the first file of a set of recordings that the configuration's `assets` gives no address,
 * so a page that reads them aloud refuses the document before it writes any of it, as it refuses
 * one whose body names such a file.
 *
 * @param recordings The recordings.
 * @param located The document's location and the assets.
 * @returns The file's path from the package root, or undefined when every file has an address.
 */
export const missingRecordingOf = (
  recordings: readonly Recording[],
  located: Located,
): string | undefined => {
  for (const file of recordings.flatMap((recording) => recording.files)) {
    const url = classifyUrl("resource", file.href);
    const missing =
      url.kind === "dropped"
        ? Option.none()
        : Option.flatMap(
            Result.getFailure(addressUrl(url, located.document, located.assets)),
            missingPathOf,
          );

    if (Option.isSome(missing)) {
      return missing.value;
    }
  }

  return undefined;
};
