/**
 * The one resolver of read-aloud's audio: part -> catalog -> spoken card -> file -> address. A said
 * part that the page plays is the whole said content of an element that references a catalog
 * (`data-catalog-idref`), whose one `spoken` card holds its author's recording (implementation
 * guide 5.2.8.3), and the recording is that card's one file, a package file named by its digest.
 * The page plays a file at the address the configuration's `assets` gives its package path, which
 * the host signs when it opens the item (ledger's `Host.mediaUrlOf`), so every read-aloud control,
 * the accommodation's and an explicit one alike, plays the same file by the same rule. Pure and
 * synchronous.
 *
 * - {@link spokenCardsOf} reads a document's recorded cards, by catalog id: the rule of what a
 *   recording is, which the read-aloud QC level and the part finder (`saidOf` in
 *   `#plate/speech/said.ts`) read too.
 * - {@link addressOf} gives a package file's one signed address, the one address step of every file a
 *   page plays, a recording's and a Media interaction's source alike; {@link recordingSourceOf} a
 *   recording's one source, and {@link missingRecordingOf} the first file `assets` gives no
 *   address, which fails the page.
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
import { Result } from "effect";
import type { SourceDocument, SourceElement } from "#plate/document/source.ts";
import { qtiNamespace, walk } from "#plate/document/source.ts";
import { addressUrl, classifyUrl } from "#plate/model/url.ts";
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
 * A prerecorded reading of a portion of the content: the one file of the one `qti-card-entry` of a
 * catalog's `spoken` card (implementation guide 5.2.8.3, "Spoken (prerecorded or catalog
 * pronunciation)": "The intended audience for the prerecorded sound files is the reading-type
 * computer-read-aloud candidates, so the files are stored within a qti-card-entry ... The intent of
 * the storage of the audio files is to present the audio as an alternative to the written text
 * provided in the default content"), WebM of Opus named by the SHA-256 of its bytes, and the
 * catalog's id. One file a recording, so the page plays one source and the content names one take
 * (spec reading `baked-audio-only`).
 */
export interface Recording {
  readonly catalog: string;
  readonly file: CardFile;
}

/**
 * The one media type of a recording: WebM holding Opus.
 *
 * @see https://www.rfc-editor.org/rfc/rfc7845#section-9
 */
const recordingType = "audio/webm";

/**
 * A package file named by the SHA-256 of its bytes: its last path segment 64 lowercase hex digits
 * and an extension (`media/<sha256>.<extension>`), the content-addressed name of every file a page
 * plays.
 */
export const digestNamed = regex("(?:^|/)[0-9a-f]{64}\\.[a-z0-9]+$", "u");

/**
 * A recording's file name: 64 lowercase hex digits and `.webm`.
 */
const recordingNamed = regex("(?:^|/)[0-9a-f]{64}\\.webm$", "u");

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
 * Give the file of a recorded `spoken` card, none where the card is no recording: a `qti-card` of
 * `support` `spoken` holding one `qti-card-entry`, its `data-reading-type`
 * `computer-read-aloud` (implementation guide 5.2.8.3: "the files are stored within a
 * qti-card-entry, and a custom attribute is used to specify that the sound files are only for the
 * reading-type computer-read-aloud candidates"), which holds one `qti-file-href` of `mime-type`
 * `audio/webm`, a file of the package (a package path, never a remote URL a page would fetch)
 * named by the SHA-256 of its bytes (`<sha256>.webm`), and nothing else. A spoken card of any
 * other content, text for a speech engine (`qti-html-content`) or a second file among it, is no
 * recording.
 *
 * @param card The `qti-card`.
 * @returns Its file, none where it is no recording.
 */
const cardFileOf = (card: SourceElement): CardFile | undefined => {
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

  const [file, ...more] = elementsOnly(entry) ?? [];
  if (file === undefined || more.length > 0 || qtiName(file) !== "qti-file-href") {
    return undefined;
  }

  const texts = file.children.flatMap((child) => (child.kind === "text" ? [child.text] : []));
  if (texts.length !== file.children.length) {
    return undefined;
  }

  const href = collapsed(texts.join(""));
  const mimeType = attributeOf(file, "mime-type")?.trim() ?? "";

  return mimeType === recordingType &&
    recordingNamed.test(href) &&
    classifyUrl("resource", href).kind === "package"
    ? { href, mimeType }
    : undefined;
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
 * ({@link cardFileOf}) holds that recording, by its `id`. A catalog with two `spoken` cards holds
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
    const file = spoken.length === 1 && card !== undefined ? cardFileOf(card) : undefined;
    if (card !== undefined && file !== undefined) {
      recordings.set(id, { catalog: id, file });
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
 * Give a package file's one signed address, the one address step of every file a page plays, a
 * card's recording and a Media interaction's source alike: its href resolved against the
 * document's location and looked up in the configuration's `assets`, where the host put the
 * address it signed for the file's digest (ledger's `Host.mediaUrlOf`). A file `assets` gives no
 * address, or withholds, has none: the page refuses it first ({@link missingRecordingOf}), and
 * nothing falls back.
 *
 * @param href The file's URL as written.
 * @param located The document's location and the assets.
 * @returns Its address, or the package path `assets` gives none.
 */
export const addressOf = (href: string, located: Located): Result.Result<string, string> => {
  const url = classifyUrl("resource", href);
  if (url.kind === "dropped") {
    return Result.fail(href);
  }

  return Result.mapError(
    addressUrl(url, located.document, located.assets),
    (unaddressed) => unaddressed.path,
  );
};

/**
 * Give the one source of a recording as the page plays it: its card's file at its signed address,
 * with its media type.
 *
 * @param recording The recording.
 * @param located The document's location and the assets.
 * @returns The source, or the package path `assets` gives no address.
 */
export const recordingSourceOf = (
  recording: Recording,
  located: Located,
): Result.Result<{ readonly src: string; readonly type: string }, string> =>
  Result.map(addressOf(recording.file.href, located), (src) => ({
    src,
    type: recording.file.mimeType,
  }));

/**
 * Give the first file of a set of recordings that the configuration's `assets` gives no address or
 * withholds, so a page that reads them aloud refuses the document before it writes any of it, as
 * it refuses one whose body names such a file.
 *
 * @param recordings The recordings.
 * @param located The document's location and the assets.
 * @returns The file's path from the package root, or undefined when every file has an address.
 */
export const missingRecordingOf = (
  recordings: readonly Recording[],
  located: Located,
): string | undefined => {
  for (const recording of recordings) {
    const source = recordingSourceOf(recording, located);
    if (Result.isFailure(source)) {
      return source.failure;
    }
  }

  return undefined;
};
