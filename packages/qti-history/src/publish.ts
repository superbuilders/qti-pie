/**
 * A TimeBack document's publish, the one implementation the bulk loader and the service's live
 * writer share (QTI-service's P1): from the bytes a writer sent and what the converter's munge
 * (metis's QTICONVERT) made of them, every fact a version of a new one-document package states,
 * pantry's admission of the converted text and Timeback's facts beside it, and the media bytes the
 * caller puts in the bucket before the write. Both callers run munge, put the media, then this; the
 * change's own facts (its row, owner, metadata) are the caller's (`metadataFactsOf` of
 * `#qti-history/metadata.ts` for the metadata).
 *
 * The version's source (Echo) is the sent text as sent, its XML declaration with it: a load sends
 * TimeBack's stored `raw_xml`, served back byte for byte, and a live write the text upstream's
 * `readXmlBody` stored, its declaration cut; each media address munge resolved written as its
 * digest's placeholder (`sourcePlaceholderOf` of `#qti-history/splice.ts`), so the stored bytes
 * name each slot's file and a written-back reply stores the very source it was served from. Its
 * content JSON and its body are the caller's texts (upstream's `content` column and body for a
 * loaded current version, `contentOf` and `createdBodyOf` for a live write; a version TimeBack kept
 * only in its history has neither, and its title is the one its own XML's root names, `namedBy` of
 * upstream's `src/routes/document-version.ts`), each address in them that munge resolved written as
 * its placeholder and slotted; a content JSON whose `rawXml` member is the version's source stores
 * it as its one `xml` slot.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema"
import { readXml } from "@qti-pie/crust/read.ts";
import type { Element } from "@qti-pie/crust/tree.ts";
import { regex } from "arkregex";
import { publishedRubricRowsOf } from "@qti-pie/ledger/rubrics.ts";
import { elementOfText } from "@qti-pie/qti/export/text.ts";
import { admitEntries, extensionOf } from "@qti-pie/qti/import/admit.ts";
import type { JudgeWork } from "@qti-pie/qti/grammar/judge.ts";
import { compileItem, rubricKey, rubricsOf } from "@qti-pie/processing";
import type { Insert } from "@qti-pie/qti/import/extract.ts";
import { extractorVersion, packageNameOf } from "@qti-pie/qti/import/extract.ts";
import { admitPackage, programNamed } from "@qti-pie/qti/import/program.ts";
import type { PackageFile } from "@qti-pie/qti/package/read.ts";
import { configurationMediaTypes } from "@qti-pie/qti/qti/configuration-media-policy.ts";
import { kindedMediaTypes } from "@qti-pie/qti/qti/kinded-media-policy.ts";
import { PackagePath } from "@qti-pie/qti/qti/limits.ts";
import { extensionMediaTypes } from "@qti-pie/qti/qti/media-policy.ts";
import { Effect, Option, Schema, Struct } from "effect";
import type { BundleStructure } from "#qti-history/bundle.ts";
import { bundleDigestOf, noStructure } from "#qti-history/bundle.ts";
import { sourceXmlPlaceholder } from "#qti-history/bounds.schema.ts";
import { folded, titleBoundBreachOf, titleOrderOf } from "#qti-history/fold.ts";
import type {
  Munged,
  MungedMedia,
  MungedReference,
  MungedRule,
  MungedSourceSlot,
} from "#qti-history/munged.ts";
import {
  listFactsOf,
  promptBoundBreachOf,
  type StoredColumns,
  testItemRefsOf,
} from "#qti-history/list-facts.ts";
import type { MediaAbsentStatus } from "#qti-history/relations.schema.ts";
import { documentNameOf } from "#qti-history/name.ts";
import { attributeOf, type SentDocument, sentKeyOf } from "#qti-history/sent.ts";
import { referenceUrnOf } from "#qti-history/urn.ts";
import { holdsPlaceholder, sourcePlaceholderOf } from "#qti-history/splice.ts";
import { insertItem, insertStimulus, insertTest } from "#qti-history/writes-facts.schema.ts";

/**
 * The entry path a Timeback package holds its one document at, by the document's kind: pinned, so
 * a media slot's target is a function of its text (`#qti-history/schema.schema.ts`).
 */
export const documentPaths = { item: "i.xml", stimulus: "s.xml", test: "t.xml" } as const;

/**
 * The extractor admission writes facts with, its literal type kept: a version names it as its
 * document's (`VersionDocument.extractor`).
 */
const extractor: typeof extractorVersion = extractorVersion;

/**
 * The manifest resource type of each kind's document (QTI 3.0.1, `imsqti_*_xmlv3p0`).
 */
const resourceTypes = {
  item: "imsqti_item_xmlv3p0",
  stimulus: "imsqti_stimulus_xmlv3p0",
  test: "imsqti_test_xmlv3p0",
} as const;

/**
 * A publish Timeback cannot make, refused whole: the sent bytes are not UTF-8, the content JSON or
 * body is not a UTF-8 JSON text, one of them holds a stored text's placeholder namespace
 * (`holdsPlaceholder` of `#qti-history/splice.ts`), munge's references do not pair one to one with
 * the converted text's external refs (Neon, TIMEBACK-STRUCT r6), munge's structure does not name
 * the converted test's parts and direct sections one to one, a test's item refs do not name its
 * source's as TimeBack read them (`testItemRefsOf` of `#qti-history/list-facts.ts`), munge's source
 * slots do not fall on the sent text (a slot past its end, out of order, or overlapping), a munged
 * media file breaks {@link mediaFilesOf}'s rule, the converted root does not carry its key's
 * document name (`documentNameOf` of `#qti-history/name.ts`), or munge's rubric versions are not
 * exactly those the converted item's compile resolves against them, or are given for a document
 * that is no item, so the converter and the bytes disagree. Repair the munge, never the bytes. An
 * item the core refuses to compile whatever its versions is stored as the old service stored it,
 * with no version: its grading refuses it as before.
 */
export class PublishRefused extends Schema.TaggedError<PublishRefused>()("PublishRefused", {
  identifier: Schema.String,
  reason: Schema.Literals([
    "itemRefs",
    "json",
    "media",
    "name",
    "references",
    "renames",
    "reserved",
    "rubrics",
    "shift",
    "slots",
    "structure",
    "utf8",
  ]),
}) {
  /**
   * The document and the reason, in one sentence.
   */
  override get message(): string {
    switch (this.reason) {
      case "itemRefs":
        return `The item refs munge gives ${this.identifier} do not name, in document order, the identifiers of the item refs its source holds as TimeBack read them (storedTestStructure's itemRefs), or its source is not XML TimeBack read. Repair the converter's references.`;
      case "json":
        return `The content JSON or body of ${this.identifier} is not a UTF-8 JSON text. Send each as one.`;
      case "media":
        return `A media file munge gives ${this.identifier} has a path with no extension the player's media policy serves (${[...servedExtensions].join(", ")}), or a media/<64 hex>.<extension> path whose hex is not its digest, or bytes to put whose SHA-256 is not its digest, or its digest is named by two extensions. Repair the converter's media: give each file its digest of its bytes and one path ending in a served extension.`;
      case "name":
        return `The converted root of ${this.identifier} does not carry ${documentNameOf(this.identifier)}, its key's document name (documentNameOf of #qti-history/name.ts) as its identifier. Repair the converter's root identifier.`;
      case "references":
        return `Munge's references of ${this.identifier} do not pair one to one, in document order and by kind, with the item and stimulus refs of its converted text, or a ref's href is not the URN of the key munge stores for it (urn:timeback:<kind>:<identifier>). Repair the converter's references.`;
      case "renames":
        return `The renames of ${this.identifier} do not fit: a choice rename names a gap copy, which only its gap renames state, or one source response's renames are of more than one kind, or a response renamed by rule has more than one new identifier. Repair the converter's renames.`;
      case "rubrics":
        return `The rubric versions munge gives ${this.identifier} are not exactly those its converted text's rubric-score calls name, each once, as the text compiles against them, or ${this.identifier} is no item. Repair the converter's rubrics.`;
      case "reserved":
        return `The source, content JSON or body of ${this.identifier} holds urn:timeback:media: or urn:timeback:source, which only Timeback's stored texts write. Send each without it.`;
      case "shift":
        return `A response shift of ${this.identifier} is not a nonzero xs:decimal, or names a response twice. Repair the converter's shifts.`;
      case "slots":
        return `Munge's source slots of ${this.identifier} do not fall in order within its sent text. Repair the converter's slots.`;
      case "structure":
        return `Munge's structure of ${this.identifier} does not name each part and direct section of its converted text exactly once, by its identifier there, or is given for a document that is no test. Repair the converter's structure.`;
      case "utf8":
        return `The document ${this.identifier} was sent in bytes that are not UTF-8. Send it as UTF-8.`;
    }
  }
}

/**
 * The columns a version has beside its XML where it is a key's current row: its column title, its
 * body text and its content JSON text, as TimeBack's current row stored them for a loaded version,
 * or as a live write builds them. A version TimeBack kept only in its history has none: its history
 * tables hold `raw_xml` and `saved_at` alone (beyond-qti-2 9d08345), so its title is the one its
 * own XML names and it has no JSON (`VersionJson` of `#qti-history/schema.schema.ts`).
 */
export interface RowColumns {
  readonly body: Uint8Array<ArrayBuffer>;
  readonly content: Uint8Array<ArrayBuffer>;
  readonly title: Uint8Array<ArrayBuffer>;
}

/**
 * A content-derived file name's address, `<scheme>://<host>/[<path>/]<40 hex digits>.<extension>`:
 * AlphaTest's uploads name a file by a digest, never by a person's choice, so one name under two
 * prefixes is one file wherever every copy holds one digest (munge's `CONTENT_NAME` of metis's
 * `alphatest-import/src/media.ts`, ported exactly).
 */
const contentNamed = regex("^https?://([^/?#]+)/(?:[^?#]*/)?([0-9a-f]{40}\\.[a-z0-9]+)$");

/**
 * An address's content name, its host and file name, where its file name is content-derived:
 * munge's one rule (`contentNameOf` of metis's `alphatest-import/src/media.ts`,
 * C-MEDIA-CONTENT-NAME), which every writer of an address states its `MediaContentName` row by,
 * through {@link mediaVerdictRowsOf}.
 *
 * @param address - The address as documents write it.
 * @returns Its content name, none where its file name is not content-derived.
 */
export const contentNameOf = (address: string): Option.Option<string> =>
  Option.map(
    Option.fromNullishOr(contentNamed.exec(address)),
    (match) => `${match[1]}/${match[2]}`,
  );

/**
 * An address's bytes as text: documents write an address as text, whose UTF-8 bytes the store
 * keeps.
 */
const addressText = new TextDecoder("utf-8", { ignoreBOM: true });

/**
 * The one address each content name is held under, where every copy of it is one file: munge's
 * `indexMedia` rule (metis's `alphatest-import/src/media.ts`, C-MEDIA-CONTENT-NAME), the least
 * address in JavaScript's string order among the name's copies, and none where two copies hold
 * different files. Folds `contentNameKeysOf`'s rows of `#qti-history/writes.schema.ts`, the stored
 * copies of the asked names, into `contentNameKeys` of metis's `StoreReads`.
 *
 * @param copies - Every stored copy of some names: its name, its address's bytes and its file.
 * @returns Each name held by one file, with the least address holding it.
 */
export const contentNameKeysFrom = (
  copies: readonly {
    readonly contentName: string;
    readonly mediaDigest: g.Sha256;
    readonly url: Uint8Array;
  }[],
): readonly (readonly [string, string])[] =>
  [...Map.groupBy(copies, ({ contentName }) => contentName)].flatMap(([name, held]) => {
    const files = new Set(held.map(({ mediaDigest }) => g.Sha256.toHex(mediaDigest)));
    const addresses = held.map(({ url }) => addressText.decode(url)).toSorted();

    return files.size === 1 && addresses[0] !== undefined ? [[name, addresses[0]] as const] : [];
  });

/**
 * The verdicts a publish states of outside media addresses ("Media address", "Media absent", "Media
 * content name", "Module path" of `#qti-history/schema.schema.ts`): each address the writer fetched
 * that the store held no verdict on, by its bytes as documents write it (`url`), either a file
 * (`files`: its digest and extension) or an absence (`absent`: why); and each PCI module resolution
 * file the writer fetched (`configurations`: its digest, its extension and its `paths`, each module
 * id it names with a string, as munge's `configurationPathsOf` reads the file's text). No content
 * name is passed: {@link mediaVerdictRowsOf} states each by {@link contentNameOf}. The loader states
 * MEDIA-CRAWL's beforehand through `mediaVerdictsWrite`, and a load's publish none ({@link
 * noMediaVerdicts}).
 */
export interface MediaVerdicts {
  readonly absent: readonly {
    readonly status: keyof typeof MediaAbsentStatus.value;
    readonly url: Uint8Array<ArrayBuffer>;
  }[];
  readonly configurations: readonly {
    readonly extension: string;
    readonly mediaDigest: g.Sha256;
    readonly paths: readonly { readonly module: string; readonly path: string }[];
  }[];
  readonly files: readonly {
    readonly extension: string;
    readonly mediaDigest: g.Sha256;
    readonly url: Uint8Array<ArrayBuffer>;
  }[];
}

/**
 * No verdicts: a load's publish, whose addresses the loader stated before any document.
 */
export const noMediaVerdicts: MediaVerdicts = { absent: [], configurations: [], files: [] };

/**
 * The rows every writer of outside media verdicts states, the loader's `mediaVerdictsWrite` and
 * every published write alike: each address with its verdict, its file or its absence, its content
 * name wherever {@link contentNameOf} names it (so no writer states a name of its own, and every
 * copy of a name is read over stored rows, `contentNameKeysOf` of `#qti-history/writes.schema.ts`),
 * and each configuration's file with its module paths. A file's rows are a function of its digest,
 * so a repeat of them is no change.
 *
 * @param verdicts - The verdicts to state.
 * @returns The rows, by relation; `MediaFile` holds each configuration's file.
 */
export const mediaVerdictRowsOf = (verdicts: MediaVerdicts) => ({
  MediaAbsent: verdicts.absent.map(({ status, url }) => ({
    status,
    urlDigest: g.Sha256.ofBytes(url),
  })),
  MediaAddress: [
    ...verdicts.files.map(({ url }) => ({ url, verdict: "file" as const })),
    ...verdicts.absent.map(({ url }) => ({ url, verdict: "absent" as const })),
  ],
  MediaContentName: [...verdicts.files, ...verdicts.absent].flatMap(({ url }) =>
    Option.match(contentNameOf(addressText.decode(url)), {
      onNone: () => [],
      onSome: (contentName) => [{ contentName, urlDigest: g.Sha256.ofBytes(url) }],
    }),
  ),
  MediaFile: verdicts.configurations.map(({ extension, mediaDigest }) => ({
    extension,
    mediaDigest,
  })),
  MediaUrl: verdicts.files.map(({ extension, mediaDigest, url }) => ({
    extension,
    mediaDigest,
    urlDigest: g.Sha256.ofBytes(url),
  })),
  ModulePath: verdicts.configurations.flatMap(({ mediaDigest, paths }) =>
    paths.map(({ module, path }) => ({ configDigest: mediaDigest, module, path })),
  ),
});

/**
 * What a publish reads beside the sent bytes and munge's value: the key's identifier (named in a
 * refusal, and naming the document: {@link documentNameOf}) and kind, the version's row columns
 * (`row`, none for a version TimeBack kept only in its history), and a loaded current row's own
 * list columns (`columns`: TimeBack's `type` or `item_identifiers` where it stored them, none for a
 * history row and a live write; `listFactsOf` of `#qti-history/list-facts.ts`). Not the version's
 * number nor its change's seq: a live write's statement computes them under the key's lock
 * (TIMEBACK-PERF's D1), so the version's facts come back key-free ({@link versionFactsAt} states
 * them where the host knows them, as the loader does); and the outside media verdicts the writer's
 * fetch found ({@link MediaVerdicts}).
 */
export interface PublishInput {
  readonly columns: Option.Option<StoredColumns>;
  readonly identifier: string;
  readonly kind: "item" | "stimulus" | "test";
  /**
   * The document as its writer sent it, whose comparison text's digest the version holds
   * (`VersionSent`, `sentKeyOf` of `#qti-history/sent.ts`): a live write's request document, and a
   * loaded version's `raw_xml` as T0 holds it, a repaired version's too, whose stored source is the
   * repair (QTI-service's ruling K): so a re-PUT of the raw form is no change, and the repair
   * stays.
   */
  readonly received: string;
  readonly row: Option.Option<RowColumns>;
  readonly verdicts: MediaVerdicts;
}

/**
 * The root each external reference's kind names (pantry's `RefKindRoot`), which munge's reference
 * at its place must name.
 */
const referenceRoots = { itemRef: "item", stimulusRef: "stimulus" } as const;

/**
 * QTI 3.0.1's namespace, the converted text's elements'.
 */
const qtiNamespace = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

/**
 * The elements whose `href` is an external reference of a TimeBack document.
 */
const referenceElements: ReadonlySet<string> = new Set([
  "qti-assessment-item-ref",
  "qti-assessment-stimulus-ref",
]);

/**
 * Each item and stimulus ref's `href` of a converted text, in its document order: the URN the
 * converter wrote, none where the ref carries no `href`.
 *
 * @param element - An element of the text, its root to begin.
 * @returns Each ref's href, in document order.
 */
const referenceHrefsOf = (element: Element): readonly Option.Option<string>[] => [
  ...(element.namespace === qtiNamespace && referenceElements.has(element.local)
    ? [
        Option.fromNullishOr(
          element.attributes.find(
            (attribute) => attribute.namespace === "" && attribute.local === "href",
          )?.value,
        ),
      ]
    : []),
  ...element.children.flatMap((child) => (child.kind === "element" ? referenceHrefsOf(child) : [])),
];

/**
 * An `xs:decimal`'s lexical form (XML Schema 1.1 Part 2, §3.3.3), which names no NaN and no
 * infinity: the form a response shift's offset takes.
 */
const decimalText = regex("^[+-]?(?:[0-9]+(?:\\.[0-9]*)?|\\.[0-9]+)$");

/**
 * A package entry path that names its file by digest, as munge names a file it made or the store
 * holds (`mediaPathOf` of `#qti-history/munged.ts`): `media/`, 64 hex digits of either case, and an
 * extension. Its digits must be its file's digest; a file at any other path is named by nothing but
 * its path.
 */
const digestNamedPath = regex("^media/([0-9a-fA-F]{64})\\.");

/**
 * Every extension the player's media policy serves a file of: those that fix its type alone
 * (`extensionMediaTypes`), a PCI configuration's (`configurationMediaTypes`), and those whose type
 * the references playing it decide (`kindedMediaTypes`). Each is a `MediaExtension`.
 */
const servedExtensions: ReadonlySet<string> = new Set([
  ...Object.keys(extensionMediaTypes),
  ...Object.keys(configurationMediaTypes),
  ...Object.values(kindedMediaTypes),
]);

/**
 * The `MediaFile` rows of munge's media, one a digest, or none where a file breaks the rule. A QTI
 * package holds a file at any path (a PCI's module beside its item, `equation-editor-question.js`,
 * as much as `media/<sha256>.png`), and `MediaFile` keys a file by its digest alone, so each file
 * is named by its path's own extension (`extensionOf` of `@qti-pie/qti/import/admit.ts`, the one
 * admission types the entry by: its last segment's text after the last `.`, lower-cased), which
 * must be one the media policy serves; a `media/<64 hex>.<extension>` path's hex must be its
 * digest; and one digest is never named by two extensions, while one file at two paths of one
 * extension is one row.
 *
 * The digest is munge's: a publish never reads the bucket, so it holds munge to the digest being
 * the SHA-256 of the file's bytes. The only bytes it is handed are a file's `put` (bytes the
 * conversion made, which the caller puts at `media/<sha256>`), and of those it checks the digest is
 * their SHA-256; a file the bucket already holds carries none, and its digest is munge's alone.
 *
 * @param media - Munge's media files.
 * @returns Each digest's file and extension, or none where a file breaks the rule.
 */
const mediaFilesOf = (
  media: readonly MungedMedia[],
): Option.Option<
  readonly { readonly extension: string; readonly mediaDigest: g.Sha256 }[]
> => {
  const files = new Map<
    string,
    { readonly extension: string; readonly mediaDigest: g.Sha256 }
  >();
  for (const file of media) {
    const hex = g.Sha256.toHex(file.digest);
    const extension = extensionOf(file.path);
    const named = digestNamedPath.exec(file.path)?.[1]?.toLowerCase();
    if (
      !servedExtensions.has(extension) ||
      (named !== undefined && named !== hex) ||
      (files.get(hex)?.extension ?? extension) !== extension ||
      Option.exists(
        file.put,
        (bytes) => g.Sha256.toHex(g.Sha256.ofBytes(bytes)) !== hex,
      )
    ) {
      return Option.none();
    }

    files.set(hex, { extension, mediaDigest: file.digest });
  }

  return Option.some([...files.values()]);
};

/**
 * A text's UTF-8 bytes.
 *
 * @param text - The text.
 * @returns Its bytes.
 */
const utf8 = (text: string): Uint8Array<ArrayBuffer> => new TextEncoder().encode(text);

/**
 * The UTF-8 decoder of a sent text: fatal, so bytes that are not UTF-8 are refused, never read as
 * U+FFFD; keeping a leading U+FEFF, as the old service stored it.
 */
const strict = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true });

/**
 * A slot of a written text: its octet range and its file's digest.
 */
interface Placed {
  readonly digest: g.Sha256;
  readonly from: number;
  readonly to: number;
}

/**
 * The rows of a text's slots, each in byte order, chained by `after`.
 *
 * @param placed - The slots.
 * @param octets - The text's length in bytes.
 * @returns Each slot's fields but its text's key and encoding.
 */
const slotRowsOf = (placed: readonly Placed[], octets: number) =>
  placed.map((slot, place) => ({
    after: place === 0 ? 0n : BigInt(placed[place - 1]?.to ?? 0),
    from: BigInt(slot.from),
    mediaDigest: slot.digest,
    octets: BigInt(octets),
    place: BigInt(place),
    slots: BigInt(placed.length),
    to: BigInt(slot.to),
  }));

/**
 * The stored source: the sent text as sent, its XML declaration with it (TimeBack's `raw_xml` is
 * what a load sends, served back byte for byte; a live write sends the text upstream's
 * `readXmlBody` stored, its declaration cut), each of munge's source slots written as its digest's
 * placeholder, and each placeholder's octet range.
 *
 * @param text - The sent text.
 * @param slots - Munge's source slots, in the sent bytes' octets.
 * @returns The stored bytes and their slots, or none where two slots overlap or a slot leaves the
 *   text or cuts a character (Neon, TIMEBACK-STRUCT r5 e5-1); munge's slots are taken in byte order
 *   whatever order it lists them in.
 */
const storedSourceOf = (
  text: string,
  slots: readonly MungedSourceSlot[],
): Option.Option<{
  readonly bytes: Uint8Array<ArrayBuffer>;
  readonly placed: readonly Placed[];
}> => {
  const bytes = utf8(text);
  const pieces: Uint8Array[] = [];
  const placed: Placed[] = [];
  const startsCharacter = (offset: number) =>
    offset === bytes.length || ((bytes[offset] ?? 0) & 0xc0) !== 0x80;
  let cursor = 0;
  let written = 0;
  for (const slot of slots.toSorted((left, right) => left.from - right.from)) {
    const { from, to } = slot;
    if (
      from < cursor ||
      to <= from ||
      to > bytes.length ||
      !startsCharacter(from) ||
      !startsCharacter(to)
    ) {
      return Option.none();
    }
    const placeholder = utf8(sourcePlaceholderOf(slot.digest));
    pieces.push(bytes.subarray(cursor, from), placeholder);
    written += from - cursor;
    placed.push({ digest: slot.digest, from: written, to: written + placeholder.length });
    written += placeholder.length;
    cursor = to;
  }
  pieces.push(bytes.subarray(cursor));
  const stored = new Uint8Array(written + bytes.length - cursor);
  let at = 0;
  for (const piece of pieces) {
    stored.set(piece, at);
    at += piece.length;
  }

  return Option.some({ bytes: stored, placed });
};

/**
 * Each token of a JSON text a walk of its value strings reads: a string (a member's name exactly
 * where `:` follows it past whitespace, which the token takes with it), or one of the structural
 * characters `{`, `}`, `[`, `]`, `:` and `,`. Numbers and literals are passed over: in a JSON text
 * none stands just before a string, so none decides whether a string is a member's value.
 */
const JSON_TOKEN = regex('"([^"\\\\]*(?:\\\\.[^"\\\\]*)*)"([ \\t\\n\\r]*:)?|[{}\\[\\]:,]', "g");

/**
 * Each string of a JSON text that stands as a value, never a member's name: its UTF-16 range,
 * quotes included, its decoded value, the name of the member it is the value of, if any (an array's
 * element is no member's), and its depth, how many objects and arrays enclose it (1 for a member of
 * the root object). A walk of the text's tokens (RFC 8259 §7) by native search
 * ({@link JSON_TOKEN}): a string is a member's name exactly where the next character past
 * whitespace is `:`, and a string's end is the first `"` no backslash escapes, so every escape form
 * (`\/`, `\u0026`) is read as JSON reads it; a string with no backslash is its characters as
 * written.
 *
 * @param text - A JSON text, already parsed once, so well formed.
 * @returns Its value strings, in text order.
 */
const valueStringsOf = (text: string) => {
  const values: {
    readonly at: number;
    readonly depth: number;
    readonly end: number;
    readonly member: Option.Option<string>;
    readonly value: string;
  }[] = [];
  let member: Option.Option<string> = Option.none();
  let named = false;
  let depth = 0;
  const token = JSON_TOKEN;
  token.lastIndex = 0;
  for (let found = token.exec(text); found !== null; found = token.exec(text)) {
    const [whole, characters, colon] = found;
    if (characters === undefined) {
      named = whole === ":";
      depth += whole === "{" || whole === "[" ? 1 : whole === "}" || whole === "]" ? -1 : 0;
      continue;
    }
    const value = characters.includes("\\") ? String(JSON.parse(`"${characters}"`)) : characters;
    if (colon === undefined) {
      const at = found.index;
      values.push({
        at,
        depth,
        end: at + characters.length + 2,
        member: named ? member : Option.none(),
        value,
      });
      named = false;
    } else {
      member = Option.some(value);
      named = true;
    }
  }

  return values;
};

/**
 * A JSON text with each value string that is, decoded, a resolved address written as its digest's
 * placeholder and slotted as a JSON string's characters; and, where a source is given, the value of
 * the root object's first `rawXml` member, where it is, decoded, that source, stored as
 * `sourceXmlPlaceholder` (`#qti-history/splice.ts`) and slotted as the served source (its one `xml`
 * slot: `ContentRawXml` holds one a JSON, Neon, TIMEBACK-STRUCT r6 f-laws). A body is given none:
 * no body slot is filled with the source (r6 e-writeback 1). Only whole value strings are slotted:
 * never a member's name, never part of a longer string (Neon, TIMEBACK-STRUCT r5 e5-3), so no two
 * slots overlap.
 *
 * @param text - The JSON text, well formed.
 * @param addresses - Each resolved address, as its attribute's value reads, and its digest.
 * @param rawXml - The version's stored source, as the JSON would hold it, or none.
 * @returns The stored bytes, its media slots and its `xml` slot, if any.
 */
export const storedJsonOf = (
  text: string,
  addresses: ReadonlyMap<string, g.Sha256>,
  rawXml: Option.Option<string>,
) => {
  const pieces: string[] = [];
  const slots: {
    readonly digest: Option.Option<g.Sha256>;
    readonly from: number;
    readonly to: number;
  }[] = [];
  let cursor = 0;
  let written = 0;
  const place = (at: number, end: number, value: string, digest: Option.Option<g.Sha256>) => {
    const head = text.slice(cursor, at);
    pieces.push(head, value);
    written += utf8(head).length;
    slots.push({ digest, from: written, to: written + utf8(value).length });
    written += utf8(value).length;
    cursor = end;
  };
  let sourced = false;
  for (const string of valueStringsOf(text)) {
    const digest = addresses.get(string.value);
    if (
      !sourced &&
      string.depth === 1 &&
      Option.contains(string.member, "rawXml") &&
      Option.contains(rawXml, string.value)
    ) {
      sourced = true;
      place(string.at, string.end, sourceXmlPlaceholder, Option.none());
    } else if (digest !== undefined) {
      place(string.at + 1, string.end - 1, sourcePlaceholderOf(digest), Option.some(digest));
    }
  }
  pieces.push(text.slice(cursor));

  return { bytes: utf8(pieces.join("")), slots };
};

/**
 * Order two positions.
 *
 * @param left - A position.
 * @param right - Another.
 * @returns Negative, zero or positive, as `left` is before, at or after `right`.
 */
const byStart = (left: bigint, right: bigint) => (left < right ? -1 : left > right ? 1 : 0);

/**
 * Each rule of an owner as the store keys it: its owner's position and kind, and its place among
 * the owner's rules of its kind, in document order.
 *
 * @param rules - The owner's rules, in document order.
 * @param owner - The owner's position.
 * @param ownerKind - The owner's kind.
 * @returns The rules' rows.
 */
const ruleRowsOf = (
  rules: readonly MungedRule[],
  owner: bigint,
  ownerKind: "member" | "part" | "section",
) =>
  rules.map((rule, k) => ({
    json: rule.json,
    owner,
    ownerKind,
    place: BigInt(rules.slice(0, k).filter((before) => before.rule === rule.rule).length),
    rule: rule.rule,
  }));

/**
 * The attributes of a part or a direct section its source element carries, each a row; one it
 * does not carry, none (QTI-service's car 8).
 *
 * @param start - The element's position.
 * @param scopeKind - Its kind.
 * @param attributes - Each attribute's bytes, or none where the source omits it.
 * @returns The rows.
 */
const attributeRowsOf = (
  start: bigint,
  scopeKind: "part" | "section",
  attributes: Readonly<
    Partial<
      Record<
        "identifier" | "navigationMode" | "submissionMode" | "title",
        Option.Option<Uint8Array<ArrayBuffer>>
      >
    >
  >,
) =>
  Object.entries(attributes).flatMap(([name, value]) =>
    !isAttributeName(name)
      ? []
      : Option.match(value, {
          onNone: () => [],
          onSome: (bytes) => [{ name, scopeKind, start, value: bytes }],
        }),
  );

/**
 * Whether a text names an attribute a structure stores.
 *
 * @param name - The text.
 * @returns Whether it does.
 */
const isAttributeName = (
  name: string,
): name is "identifier" | "navigationMode" | "submissionMode" | "title" =>
  name === "identifier" ||
  name === "navigationMode" ||
  name === "submissionMode" ||
  name === "title";

/**
 * A test's structure as the store holds it: munge's values, each part and direct section joined to
 * its row of pantry's admission of the converted text by its identifier there, and every position
 * and ordinal admission's (the coordinator's ruling, 2026-12-11): a part's `start` and ordinal
 * (`TestPart`), a direct section's `start`, its part's start and its ordinal among its part's
 * direct sections (`Section`, not a `Subsection`'s), an item ref's `start` (its
 * `DocumentReference`), the part and direct section whose subtree holds it (the last direct
 * section that starts before it, as every item ref sits in a section), by that section's part
 * ordinal and its own ordinal, and its place among that section's refs, and each rule's owner's
 * `start`. An item's or a stimulus's is
 * {@link noStructure}, the one value a publish of one compares to.
 *
 * @param munged - Munge's value.
 * @param qti - Pantry's admission of the converted text.
 * @param refs - The external refs' targets, in document order, each with munge's reference.
 * @returns The structure, or none where munge's parts or direct sections do not pair one to one,
 *   by identifier, with admission's, or an item ref stands before every direct section.
 */
const structureOf = (
  munged: Munged,
  qti: Insert,
  refs: readonly {
    readonly identifier: string;
    readonly kind: "item" | "stimulus";
    readonly reference: MungedReference | undefined;
    readonly start: bigint;
  }[],
): Option.Option<BundleStructure> => {
  const parts = qti.TestPart.toSorted((left, right) => byStart(left.start, right.start));
  const nestedStarts = new Set(qti.Subsection.map((row) => row.section));
  const direct = qti.Section.filter((row) => !nestedStarts.has(row.start)).toSorted((left, right) =>
    byStart(left.start, right.start),
  );
  const itemRefs = refs.filter((ref) => ref.kind === "item");
  const mungedParts = new Map(munged.structure.parts.map((part) => [part.converted, part]));
  const mungedSections = new Map(
    munged.structure.sections.map((section) => [section.converted, section]),
  );
  if (
    parts.length === 0 &&
    munged.structure.parts.length === 0 &&
    munged.structure.sections.length === 0 &&
    munged.structure.outcomes.length === 0 &&
    itemRefs.every(
      (ref) =>
        Option.isNone(ref.reference?.nested ?? Option.none()) &&
        Option.isNone(ref.reference?.href ?? Option.none()) &&
        ref.reference?.rules.length === 0,
    )
  ) {
    return Option.some(noStructure);
  }
  if (
    mungedParts.size !== munged.structure.parts.length ||
    mungedParts.size !== parts.length ||
    mungedSections.size !== munged.structure.sections.length ||
    mungedSections.size !== direct.length
  ) {
    return Option.none();
  }
  const partOrdinals = new Map(parts.map((part, k) => [part.start, BigInt(k)] as const));
  const storedParts = parts.flatMap((part, k) => {
    const value = mungedParts.get(part.part);

    return value === undefined
      ? []
      : [
          {
            attributes: attributeRowsOf(part.start, "part", {
              identifier: value.identifier,
              navigationMode: value.navigationMode,
              submissionMode: value.submissionMode,
            }),
            part: BigInt(k),
            rules: ruleRowsOf(value.rules, part.start, "part"),
            start: part.start,
          },
        ];
  });
  const storedSections = direct.flatMap((section) => {
    const value = mungedSections.get(section.identifier);
    const ordinal = direct.filter(
      (other) => other.part === section.part && other.start < section.start,
    ).length;

    return value === undefined
      ? []
      : [
          {
            attributes: attributeRowsOf(section.start, "section", {
              identifier: value.identifier,
              title: value.title,
            }),
            fixed: value.fixed,
            ordinal: BigInt(ordinal),
            part: partOrdinals.get(section.part) ?? 0n,
            partStart: section.part,
            required: value.required,
            rules: ruleRowsOf(value.rules, section.start, "section"),
            start: section.start,
            visible: value.visible,
          },
        ];
  });
  if (storedParts.length !== parts.length || storedSections.length !== direct.length) {
    return Option.none();
  }
  const placesTaken = new Map<bigint, bigint>();
  let holder = -1;
  const storedRefs = itemRefs.flatMap((ref) => {
    while ((storedSections[holder + 1]?.start ?? ref.start) < ref.start) {
      holder += 1;
    }
    const section = storedSections[holder];
    if (section === undefined) {
      return [];
    }
    const place = placesTaken.get(section.start) ?? 0n;
    placesTaken.set(section.start, place + 1n);

    return [
      {
        identifier: ref.identifier,
        part: section.part,
        place,
        section: section.ordinal,
        start: ref.start,
      },
    ];
  });
  if (storedRefs.length !== itemRefs.length) {
    return Option.none();
  }

  return Option.some({
    attributes: [
      ...storedParts.flatMap((part) => part.attributes),
      ...storedSections.flatMap((section) => section.attributes),
      ...itemRefs.flatMap((ref) =>
        Option.match(ref.reference?.href ?? Option.none(), {
          onNone: () => [],
          onSome: (value) => [
            { name: "href" as const, scopeKind: "member" as const, start: ref.start, value },
          ],
        }),
      ),
    ],
    nested: itemRefs.flatMap((ref) =>
      Option.match(ref.reference?.nested ?? Option.none(), {
        onNone: () => [],
        onSome: (section) => [{ section, start: ref.start }],
      }),
    ),
    outcomes: munged.structure.outcomes.map((json, place) => ({ json, place: BigInt(place) })),
    parts: storedParts.map((part) => Struct.omit(part, ["attributes", "rules"])),
    refs: storedRefs,
    rules: [
      ...storedParts.flatMap((part) => part.rules),
      ...storedSections.flatMap((section) => section.rules),
      ...itemRefs.flatMap((ref) => ruleRowsOf(ref.reference?.rules ?? [], ref.start, "member")),
    ],
    sections: storedSections.map((section) => Struct.omit(section, ["attributes", "rules"])),
  });
};

/**
 * The title a sent text's XML names, as beyond-qti-2 9d08345's `namedBy`
 * (`src/routes/document-version.ts`) answered `?version=N`: its root's `title` attribute as the
 * parse reads it, entity references resolved and white space normalized, or empty where the root
 * has none. Where the parse refuses the text, as upstream's did (its read answered 500: a whole
 * document pasted into a body, its `<?xml ?>` declaration with it), the title the conversion reads
 * from the repaired text (QTI-service's ruling, 2026-12-12): an answer where upstream gave none,
 * never another one.
 *
 * @param root - The sent text's tree as the old service parsed it (`SentDocument.root`), none where
 *   the parse refuses the text.
 * @param converted - The title the conversion reads (munge's `rootTitle`).
 * @returns The title's UTF-8 bytes.
 */
export const namedOf = (
  root: Option.Option<Element>,
  converted: Uint8Array<ArrayBuffer>,
): Uint8Array<ArrayBuffer> =>
  Option.match(root, {
    onNone: () => converted,
    onSome: (element) => utf8(Option.getOrElse(attributeOf(element, "title"), () => "")),
  });

/**
 * The work a publish did beyond the read of the sent text, counted as it went: the measure of its
 * cost that no load on the machine moves, which `version-budget.test.ts` holds to the bound the
 * converted text's own tree states.
 */
export interface PublishWork {
  /**
   * The grammar judge's work over the package admission read (`QtiPackage.judgeWork`).
   */
  readonly judge: JudgeWork;
  /**
   * The publish's own parses of the converted text by crust, beside admission's: one, to read its
   * references, and a second where an item's rubrics are compiled.
   */
  readonly parses: number;
}

/**
 * Every fact a publish of a new one-document package states of its version, from the bytes a writer
 * sent and munge's value of them: pantry's admission of the converted text (`qti`), the version's
 * Timeback facts (`timeback`), and the media bytes the caller puts in the bucket before the write
 * (`puts`). Shared by the bulk loader and the live writer (QTI-service's P1). The package is named
 * by its bundle's digest ({@link bundleDigestOf}): the text is admitted under pantry's name for it,
 * its bundle read off those rows (its document, its external references, its structure, none of
 * which reads the name), and the rows re-stated under the digest (`programNamed`), so two writers
 * of one bundle state one package's facts.
 *
 * @param sent - The document the writer sent as a publish reads it (`readSentXml`'s `document` for a live
 *   write, `sentDocumentOf` of TimeBack's stored `raw_xml` for a loaded version), parsed once.
 * @param munged - What munge made of them.
 * @param input - The version, its key and its texts beside the source.
 * @returns The facts and the work stating them ({@link PublishWork}), or {@link PublishRefused}, or
 *   pantry's refusal of the converted text.
 */
export const publishFactsOf = Effect.fn("timeback.publishFactsOf")(function* publishFactsOf(
  sent: SentDocument,
  munged: Munged,
  input: PublishInput,
) {
  const sentText = yield* Effect.try({
    catch: () => PublishRefused.make({ identifier: input.identifier, reason: "utf8" }),
    try: () => strict.decode(sent.bytes),
  });
  const refused = (reason: PublishRefused["reason"]) =>
    PublishRefused.make({ identifier: input.identifier, reason });
  if (holdsPlaceholder(sentText)) {
    return yield* refused("reserved");
  }
  const { root } = sent;
  const named = namedOf(root, munged.rootTitle);
  const title = Option.match(input.row, { onNone: () => named, onSome: (row) => row.title });
  const titleText = yield* Effect.try({
    catch: () => refused("utf8"),
    try: () => strict.decode(title),
  });
  const source = yield* Option.match(storedSourceOf(sentText, munged.sourceSlots), {
    onNone: () =>
      Effect.fail(PublishRefused.make({ identifier: input.identifier, reason: "slots" })),
    onSome: Effect.succeed,
  });
  const sourceDigest = g.Sha256.ofBytes(source.bytes);
  /**
   * The bytes the writer sent, which a version whose source has a media slot keeps beside it
   * (`RawXmlBytes`, `VersionRawXml`): the text a list's `rawXml~` reads, its addresses as written,
   * where the source holds their placeholders. A source of no slot is these very bytes, so it keeps
   * none. They are `utf8(sentText)`, the very bytes `storedSourceOf` writes the placeholders into,
   * and `sent` byte for byte: `strict` decodes with `fatal` (no replacement) and keeps a byte order
   * mark (`ignoreBOM`), so the round trip changes nothing.
   */
  const sentBytes = source.placed.length === 0 ? Option.none() : Option.some(utf8(sentText));
  const addresses = new Map(munged.sourceSlots.map((slot) => [slot.address, slot.digest] as const));
  const jsonOf = (bytes: Uint8Array, rawXml: Option.Option<string>) =>
    Effect.try({
      catch: () => refused("json"),
      try: () => {
        const json = strict.decode(bytes);
        JSON.parse(json);

        return json;
      },
    }).pipe(
      Effect.filterOrFail(
        (json) => !holdsPlaceholder(json),
        () => refused("reserved"),
      ),
      Effect.map((json) => storedJsonOf(json, addresses, rawXml)),
    );
  const rows = yield* Effect.forEach(Option.toArray(input.row), (row) =>
    Effect.all({
      body: jsonOf(row.body, Option.none()),
      content: jsonOf(row.content, Option.some(sentText)),
    }).pipe(
      Effect.map(({ body, content }) => {
        const bodyValue: unknown = JSON.parse(strict.decode(row.body));

        return {
          body,
          bodyDigest: g.Sha256.ofBytes(body.bytes),
          bodyValue,
          content,
          contentDigest: g.Sha256.ofBytes(content.bytes),
        };
      }),
    ),
  );

  const path = documentPaths[input.kind];
  const entries: PackageFile[] = [
    {
      bytes: utf8(
        `<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="M"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="R" type="${resourceTypes[input.kind]}" href="${path}"><file href="${path}"/>${munged.media.map((file) => `<file href="${file.path}"/>`).join("")}</resource></resources></manifest>`,
      ),
      kind: "manifest",
      path: PackagePath.make("imsmanifest.xml"),
    },
    { bytes: utf8(munged.text), kind: "file", path: PackagePath.make(path) },
    ...munged.media.map((file): PackageFile => ({
      digest: file.digest,
      kind: "media",
      path: PackagePath.make(file.path),
      root: Option.none(),
    })),
  ];
  const kept = yield* admitEntries(entries);
  const program = yield* admitPackage(kept, packageNameOf(kept));
  const unnamed: Insert = program.insert;
  const document = unnamed.Document[0];
  if (document === undefined) {
    return yield* Effect.die(new Error(`${input.identifier}: admission stored no document`));
  }
  const externals = unnamed.DocumentReference.filter((row) => row.scope === "external").toSorted(
    (left, right) => (left.start < right.start ? -1 : left.start > right.start ? 1 : 0),
  );
  const targets = externals.flatMap((row, k) => {
    const target = munged.references[k];

    return target === undefined || referenceRoots[row.kind] !== target.kind
      ? []
      : [
          {
            identifier: target.identifier,
            kind: target.kind,
            name: row.name,
            path,
            refKind: row.kind,
            scope: "external" as const,
            start: row.start,
          },
        ];
  });
  if (targets.length !== externals.length || targets.length !== munged.references.length) {
    return yield* refused("references");
  }
  let parses = 1;
  const converted = yield* readXml(utf8(munged.text)).pipe(
    Effect.mapError(() => refused("references")),
  );
  const documentName = documentNameOf(input.identifier);
  if (!Option.contains(attributeOf(converted.root, "identifier"), documentName)) {
    return yield* refused("name");
  }
  const hrefs = referenceHrefsOf(converted.root);
  if (
    hrefs.length !== targets.length ||
    targets.some(
      (target, k) =>
        !Option.exists(hrefs[k] ?? Option.none(), (href) =>
          Option.contains(referenceUrnOf(target.kind, target.identifier), href),
        ),
    )
  ) {
    return yield* refused("references");
  }
  const structure = yield* Option.match(
    structureOf(
      munged,
      unnamed,
      targets.map((target, k) => ({ ...target, reference: munged.references[k] })),
    ),
    { onNone: () => refused("structure"), onSome: Effect.succeed },
  );
  if (input.kind !== "test" && structure !== noStructure) {
    return yield* refused("structure");
  }
  const itemRefs = structure.refs.map((ref) => ref.identifier);
  if (input.kind === "test") {
    const sourceRefs = Option.map(root, testItemRefsOf);
    if (
      !Option.exists(
        sourceRefs,
        (refs) => refs.length === itemRefs.length && refs.every((ref, k) => ref === itemRefs[k]),
      )
    ) {
      return yield* refused("itemRefs");
    }
  }
  const titleBreach = titleBoundBreachOf(input.identifier, title);
  if (Option.isSome(titleBreach)) {
    return yield* Effect.fail(titleBreach.value);
  }
  const promptBreach =
    input.kind === "item"
      ? promptBoundBreachOf(input.identifier, rows[0]?.bodyValue)
      : Option.none();
  if (Option.isSome(promptBreach)) {
    return yield* Effect.fail(promptBreach.value);
  }
  const listFacts = listFactsOf({
    body: rows[0]?.bodyValue,
    columns: input.columns,
    interactionType: munged.interactionType,
    itemRefs,
    kind: input.kind,
  });
  const bundle = bundleDigestOf({
    digest: document.digest,
    extractor,
    media: unnamed.Media.map((row) => ({ mediaDigest: row.mediaDigest, path: row.path })),
    structure,
    targets: targets.map(({ identifier, kind, name, start }) => ({
      identifier,
      kind,
      name,
      start,
    })),
  });
  const qti: Insert = programNamed(program, bundle).insert;
  const at = { package: bundle, path } as const;
  const compiles = munged.rubrics.length > 0 && input.kind === "item";
  parses += compiles ? 1 : 0;
  const compiled = compiles
    ? compileItem(
        yield* elementOfText(program.documents[0]?.text ?? munged.text),
        { sha256: g.Sha256.toHex(document.digest) },
        rubricsOf(munged.rubrics),
      )
    : undefined;
  const rubrics = compiled === undefined || compiled.ok ? munged.rubrics : [];
  if (rubrics.length > 0) {
    const applied = new Set(rubrics.map(({ family, version }) => rubricKey(family, version)));
    const resolved = compiled?.ok === true ? [...compiled.value.rubrics.keys()] : [];
    if (
      applied.size !== rubrics.length ||
      resolved.length !== applied.size ||
      resolved.some((key) => !applied.has(key))
    ) {
      return yield* refused("rubrics");
    }
  }
  const rubricRows = yield* publishedRubricRowsOf(bundle, rubrics);
  const verdictRows = mediaVerdictRowsOf(input.verdicts);
  const files = yield* Option.match(mediaFilesOf(munged.media), {
    onNone: () => Effect.fail(refused("media")),
    onSome: Effect.succeed,
  });
  const gapCopies = new Set(
    munged.gapRenames.flatMap((rename) => rename.gaps.map((copy) => `${rename.response} ${copy}`)),
  );
  if (munged.renames.some((rename) => gapCopies.has(`${rename.response} ${rename.fresh}`))) {
    return yield* refused("renames");
  }
  const renameKinds = new Map(munged.responseRenames.map((rename) => [rename.old, rename.kind]));
  if (
    munged.responseRenames.some(
      (rename, k) =>
        renameKinds.get(rename.old) !== rename.kind ||
        (rename.kind === "renamed" &&
          munged.responseRenames.some((other, j) => j !== k && other.old === rename.old)),
    )
  ) {
    return yield* refused("renames");
  }
  const shifts = munged.responseShifts.flatMap((shift) => {
    const parsed = g.Decimal.fromText(shift.offset);

    return decimalText.test(shift.offset) &&
      parsed.tag === "Read" &&
      !g.Decimal.equals(parsed.value, g.Decimal.zero)
      ? [{ offset: parsed.value, response: shift.response }]
      : [];
  });
  if (
    shifts.length !== munged.responseShifts.length ||
    new Set(shifts.map((shift) => shift.response)).size !== shifts.length
  ) {
    return yield* refused("shift");
  }

  const byKey = (left: string, right: string) => (left < right ? -1 : left > right ? 1 : 0);
  const renames = munged.renames
    .toSorted((left, right) => byKey(left.fresh, right.fresh))
    .map((rename, place, all) => ({
      ...rename,
      place: BigInt(place),
      renames: BigInt(all.length),
    }));
  const repairs = [...new Set(munged.repairs)]
    .toSorted(byKey)
    .map((repair, place, all) => ({ place: BigInt(place), repair, repairs: BigInt(all.length) }));
  const responseRenames = munged.responseRenames
    .map(({ fresh, kind, old }, k) => ({
      copy: BigInt(munged.responseRenames.slice(0, k).filter((other) => other.old === old).length),
      fresh,
      old,
      renameKind: kind,
    }))
    .toSorted((left, right) => byKey(left.fresh, right.fresh))
    .map((rename, place, all) => ({
      ...rename,
      place: BigInt(place),
      renamedResponses: BigInt(all.length),
    }));

  return {
    key: { identifier: input.identifier, kind: input.kind },
    listing: { titleFolded: folded(titleText), titleOrder: titleOrderOf(title) },
    puts: munged.media.flatMap((file) =>
      Option.match(file.put, {
        onNone: () => [],
        onSome: (bytes) => [{ bytes, digest: file.digest }],
      }),
    ),
    qti,
    timeback: {
      BodyContent: rows.map(({ body }) => ({
        body: body.bytes,
        octets: BigInt(body.bytes.length),
        slots: BigInt(body.slots.length),
      })),
      BodySlot: rows.flatMap(({ body, bodyDigest }) =>
        slotRowsOf(
          body.slots.flatMap((slot) =>
            Option.match(slot.digest, {
              onNone: () => [],
              onSome: (digest) => [{ ...slot, digest }],
            }),
          ),
          body.bytes.length,
        ).map((row) => ({ ...row, bodyDigest, encoding: "jsonString" as const })),
      ),
      ContentJson: rows.map(({ content }) => ({
        octets: BigInt(content.bytes.length),
        slots: BigInt(content.slots.length),
        text: content.bytes,
        xmlSlots: BigInt(content.slots.filter((slot) => Option.isNone(slot.digest)).length),
      })),
      ContentRawXml: rows.flatMap(({ content, contentDigest }) =>
        content.slots.flatMap((slot, place) =>
          Option.isNone(slot.digest) ? [{ contentDigest, place: BigInt(place) }] : [],
        ),
      ),
      JsonSlot: rows.flatMap(({ content, contentDigest }) =>
        content.slots.map((slot, place) => ({
          after: place === 0 ? 0n : BigInt(content.slots[place - 1]?.to ?? 0),
          contentDigest,
          encoding: Option.isNone(slot.digest) ? ("jsonValue" as const) : ("jsonString" as const),
          fill: Option.isNone(slot.digest) ? ("xml" as const) : ("media" as const),
          from: BigInt(slot.from),
          octets: BigInt(content.bytes.length),
          place: BigInt(place),
          slots: BigInt(content.slots.length),
          to: BigInt(slot.to),
        })),
      ),
      JsonSlotMedia: rows.flatMap(({ content, contentDigest }) =>
        content.slots.flatMap((slot, place) =>
          Option.match(slot.digest, {
            onNone: () => [],
            onSome: (mediaDigest) => [
              { contentDigest, fill: "media" as const, mediaDigest, place: BigInt(place) },
            ],
          }),
        ),
      ),
      MediaAbsent: verdictRows.MediaAbsent,
      MediaAddress: verdictRows.MediaAddress,
      MediaContentName: verdictRows.MediaContentName,
      MediaFile: [
        ...new Map(
          [...files, ...verdictRows.MediaFile].map(
            (file) =>
              [`${g.Sha256.toHex(file.mediaDigest)} ${file.extension}`, file] as const,
          ),
        ).values(),
      ],
      MediaUrl: verdictRows.MediaUrl,
      ModulePath: verdictRows.ModulePath,
      RawXmlBytes: Option.toArray(sentBytes).map((bytes) => ({ bytes })),
      ReferenceTarget: targets.map((target) => ({ ...target, package: bundle })),
      ...rubricRows,
      RubricApplied: rubrics.map(({ family, version }) => ({ ...at, family, version })),
      SourceBytes: [
        {
          bytes: source.bytes,
          octets: BigInt(source.bytes.length),
          slots: BigInt(source.placed.length),
        },
      ],
      SourceSlot: slotRowsOf(source.placed, source.bytes.length).map((row) => ({
        ...row,
        encoding: "xmlAttribute" as const,
        source: sourceDigest,
      })),
      StructureAttribute: structure.attributes.map((attribute) => ({ ...at, ...attribute })),
      StructureItemRef: structure.refs.map((ref) => ({
        ...at,
        ...ref,
        kind: "item" as const,
        name: "href" as const,
        scopeKind: "member" as const,
      })),
      StructureNestedRef: structure.nested.map((ref) => ({ ...at, ...ref })),
      StructureOutcome: structure.outcomes.map((outcome) => ({ ...at, ...outcome })),
      StructurePart: structure.parts.map((part) => ({
        ...at,
        ...part,
        scopeKind: "part" as const,
      })),
      StructureRule: structure.rules.map((rule) => ({ ...at, ...rule })),
      StructureSection: structure.sections.map((section) => ({
        ...at,
        ...section,
        scopeKind: "section" as const,
      })),
      TestStructure: input.kind === "test" ? [{ ...at, root: "test" as const }] : [],
      TitleBytes: [
        ...new Map(
          [title, named].map((bytes) => [Buffer.from(bytes).toString("base64"), { bytes }]),
        ).values(),
      ],
    },
    version: {
      document: {
        digest: document.digest,
        extractor,
        name: documentName,
        package: bundle,
        path,
        renamedResponses: BigInt(responseRenames.length),
        renames: BigInt(renames.length),
        repairs: BigInt(repairs.length),
        rootTitleDigest: g.Sha256.ofBytes(named),
        source: sourceDigest,
        sourceIdentifier: munged.sourceRoot,
        titleDigest: g.Sha256.ofBytes(title),
      },
      gapRenames: munged.gapRenames.flatMap((rename) =>
        rename.gaps.map((copy, place) => ({
          copy,
          gap: rename.identifier,
          place: BigInt(place),
          response: rename.response,
        })),
      ),
      interactions: input.kind === "item" ? [{ type: munged.interactionType }] : [],
      itemCounts: listFacts.itemCounts,
      itemTypes: listFacts.itemTypes,
      json: rows.map(({ bodyDigest, contentDigest }) => ({ bodyDigest, contentDigest })),
      prompts: listFacts.prompts,
      /**
       * The digest of the bytes the writer sent, where the source has a media slot
       * (`VersionRawXml`): none or one row.
       */
      rawXml: Option.toArray(sentBytes).map((bytes) => ({
        rawXmlDigest: g.Sha256.ofBytes(bytes),
      })),
      renames,
      repairs,
      responseRenames,
      responseShifts: shifts,
      /**
       * What the write passes for its version's sent digest, which PostgreSQL computes from it.
       */
      sentKey: sentKeyOf(input.received),
      shapes: [
        ...new Map(
          munged.renames.map((rename) => [
            rename.response,
            { response: rename.response, shape: rename.shape },
          ]),
        ).values(),
      ],
      testModes: listFacts.testModes,
    },
    work: { judge: kept.judgeWork, parses } satisfies PublishWork,
  };
});

/**
 * A published version's key-free facts, as {@link publishFactsOf} returns them.
 */
export type VersionFacts = Effect.Success<ReturnType<typeof publishFactsOf>>["version"];

/**
 * A published version's facts at its key, number and change: its `VersionDocument`, its
 * `DocumentVersion` (kept), its `VersionJson` where it has a content JSON, its choice renames and
 * their responses' shapes, its response renames, an item's interaction type, its repairs and its
 * sent bytes' digest where its source has a media slot (`VersionRawXml`), each at the version's
 * key. The loader and a create state them on the host; a live update's statement states its number
 * and seq itself (TIMEBACK-PERF's D1).
 *
 * @param version - The version's key-free facts.
 * @param at - The version's key, number and the seq of the change that adds it.
 * @returns The facts.
 */
export const versionFactsAt = (
  version: VersionFacts,
  at: {
    readonly identifier: string;
    readonly kind: "item" | "stimulus" | "test";
    readonly number: bigint;
    readonly seq: bigint;
  },
) => {
  const key = { identifier: at.identifier, kind: at.kind, number: at.number } as const;

  return {
    ChoiceRename: version.renames.map((rename) => ({ ...key, ...rename })),
    DocumentVersion: [{ ...key, content: "kept" as const, seq: at.seq }],
    GapRename: version.gapRenames.map((rename) => ({ ...key, ...rename })),
    ResponseRename: version.responseRenames.map((rename) => ({ ...key, ...rename })),
    ResponseShape: version.shapes.map((shape) => ({ ...key, ...shape })),
    ResponseValueShift: version.responseShifts.map((shift) => ({ ...key, ...shift })),
    VersionDocument: [{ ...key, ...version.document, seq: at.seq }],
    VersionInteraction: version.interactions.map((interaction) => ({
      ...key,
      kind: "item" as const,
      ...interaction,
    })),
    VersionItemCount: version.itemCounts.map((count) => ({ ...key, ...count })),
    VersionItemType: version.itemTypes.map((type) => ({ ...key, ...type })),
    VersionJson: version.json.map((json) => ({ ...key, ...json })),
    VersionPrompt: version.prompts.map((prompt) => ({ ...key, ...prompt })),
    VersionRawXml: version.rawXml.map((raw) => ({ ...key, ...raw })),
    VersionRepair: version.repairs.map((repair) => ({ ...key, ...repair })),
    VersionTestMode: version.testModes.map((mode) => ({ ...key, ...mode })),
  };
};

/**
 * A publish's facts: its key and listing, the media to put, pantry's facts, Timeback's facts of
 * its package and texts, and its version's own facts.
 */
export type PublishedFacts = Effect.Success<ReturnType<typeof publishFactsOf>>;

/**
 * Pantry's facts of an admitted package that one of pantry's publishes writes: the rows of each
 * relation the publish takes a parameter of (`insertItem`, `insertStimulus` and `insertTest` of
 * `#qti-history/writes-facts.schema.ts`, each pantry's publish over the installation's level).
 *
 * @param publish - The publish.
 * @param insert - The package's facts.
 * @returns The facts of the relations it writes.
 */
const pantryFactsOf = <P extends g.ParamSpecs>(
  publish: g.Transition<string, P>,
  insert: Insert,
) =>
  Struct.pick(
    insert,
    Struct.keys(publish.params).filter((name): name is keyof P & keyof Insert => name in insert),
  );

/**
 * The relations of a test's structure, which only a test's publish writes.
 */
const structureRelations = [
  "StructureAttribute",
  "StructureItemRef",
  "StructureNestedRef",
  "StructureOutcome",
  "StructurePart",
  "StructureRule",
  "StructureSection",
  "TestStructure",
] as const;

/**
 * The relations of the rubric versions an item's package applies, which only an item's publish
 * writes.
 */
const rubricRelations = [
  "RubricAllAny",
  "RubricApplied",
  "RubricCap",
  "RubricCriterion",
  "RubricKOfN",
  "RubricRole",
  "RubricUse",
  "RubricVersion",
  "RubricWeight",
] as const;

/**
 * The facts of the version's package and texts a publish of an item writes (`createItemPublished`
 * and its kin, `#qti-history/writes.schema.ts`): pantry's facts of an item write and Timeback's
 * beside them, the version's own facts aside ({@link versionFactsAt}).
 *
 * @param published - The publish's facts.
 * @returns The facts.
 */
export const itemFactsOf = ({ qti, timeback }: PublishedFacts) => ({
  ...pantryFactsOf(insertItem, qti),
  ...Struct.omit(timeback, structureRelations),
});

/**
 * The facts a publish of a stimulus writes, as {@link itemFactsOf}'s.
 *
 * @param published - The publish's facts.
 * @returns The facts.
 */
export const stimulusFactsOf = ({ qti, timeback }: PublishedFacts) => ({
  ...pantryFactsOf(insertStimulus, qti),
  ...Struct.omit(timeback, [...structureRelations, ...rubricRelations]),
});

/**
 * The facts a publish of a test writes, its structure among them, as {@link itemFactsOf}'s.
 *
 * @param published - The publish's facts.
 * @returns The facts.
 */
export const testFactsOf = ({ qti, timeback }: PublishedFacts) => ({
  ...pantryFactsOf(insertTest, qti),
  ...Struct.omit(timeback, rubricRelations),
});
