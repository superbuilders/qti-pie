/**
 * What the converter's munge (metis's QTICONVERT, `munge(sentBytes, kind, manifest)`) makes of one
 * sent document, the one value both the bulk loader and the service's writer hand to
 * `publishFactsOf` (QTI-service's P1, 2026-12-11): the converted QTI 3.0.1 text pantry admits, what
 * the conversion changed, the media it names, the source's media addresses as slots, and a test's
 * structure. The type lives here so the dependency points one way: metis builds it, qti-pie reads
 * it. The sent bytes travel beside it, never inside: the version's source is those bytes exactly
 * (Echo), which munge decodes but never normalizes or copies.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle/schema";
import type { PublishedRubric } from "@qti-pie/ledger/rubrics.ts";
import type { Option } from "effect";
import type { ChoiceSet, ChoiceShape, InteractionType } from "#qti-history/schema.ts";

/**
 * A media file's package entry path named by its digest, the form munge writes a file it made or
 * the store holds at, and every reader of a manifest row: `media/<64 hex>.<extension>`, its
 * extension the one pantry's media policy types the file by. A file may stand at any other path
 * ({@link MungedMedia}).
 *
 * @param digest - The file's digest.
 * @param extension - Its extension (`MediaUrl.extension`).
 * @returns The path.
 */
export const mediaPathOf = (digest: g.Sha256, extension: string): string =>
  `media/${g.Sha256.toHex(digest)}.${extension}`;

/**
 * A choice identifier the conversion renamed, as `ChoiceRename` and `ResponseShape` store it: the
 * response whose interaction holds the choice, which of its sets, the identifier the source wrote
 * and the one the converted text writes, whether a stored answer naming the old identifier means
 * this choice (`forward`), and how a stored answer names it (`shape`).
 */
export interface MungedRename {
  readonly forward: boolean;
  readonly fresh: string;
  readonly old: string;
  readonly response: string;
  readonly set: keyof typeof ChoiceSet.value;
  readonly shape: keyof typeof ChoiceShape.value;
}

/**
 * A response identifier the conversion renamed, as `ResponseRename` stores it: the identifier the
 * source wrote (a stored answer's key), the one the converted text writes, and how (processing's
 * `ResponseApart.kind`): a copy a source response was split into, which a stored answer feeds
 * (`split`); a text entry's response nothing scores, which it feeds nothing (`unscored-text`); or a
 * rename by rule alone, the source response's one new identifier, which its answer moves to
 * (`renamed`). One source response split in several is one rename a converted response, listed in
 * document order (processing's `ResponseApart.to`), all of one kind.
 */
export interface MungedResponseRename {
  readonly fresh: string;
  readonly kind: "renamed" | "split" | "unscored-text";
  readonly old: string;
}

/**
 * A response whose values the conversion shifted, as `ResponseValueShift` stores it: the converted
 * response and the exact offset it adds, an `xs:decimal` text, never zero.
 */
export interface MungedResponseShift {
  readonly offset: string;
  readonly response: string;
}

/**
 * A gap identifier the source repeated within one gap match interaction, which the conversion
 * wrote apart (processing's `GapRenames`): the response, the identifier, and its gaps in document
 * order, the first keeping the identifier.
 */
export interface MungedGapRename {
  readonly gaps: readonly [string, ...string[]];
  readonly identifier: string;
  readonly response: string;
}

/**
 * A media file the converted text names: its package entry path, any path of the package (a PCI's
 * module beside its item as much as {@link mediaPathOf}'s), whose last extension the media policy
 * serves the file by, and whose hex, where it is `media/<64 hex>.<extension>`, must be its digest;
 * the SHA-256 of its bytes (the bucket's key, `media/<sha256>`), which a publish holds a `put` to
 * (`mediaFilesOf` of `#qti-history/publish.ts`); the bytes to put where the source held them inline
 * (a data: URI), which the caller puts before the write, a file the bucket already holds having
 * none; and its text where it is a PCI module configuration the converted text's PCIs read, none
 * for any other file, which admission reads the configuration's `paths` from
 * (`MediaFile.configuration` of `@qti-pie/qti/package/read.ts`), so a module they locate is judged
 * at the publish.
 */
export interface MungedMedia {
  readonly configuration: Option.Option<string>;
  readonly digest: g.Sha256;
  readonly path: string;
  readonly put: Option.Option<Uint8Array>;
}

/**
 * A media address of the source, as the source's slot: its range in the sent bytes' octets, from
 * `from` up to `to` (an attribute value whole, or one srcset candidate's URL), the address as its
 * attribute's value reads (entities decoded, attribute-value normalized), which the content JSON
 * and the body hold where they name it, and the digest whose address a reply writes there.
 */
export interface MungedSourceSlot {
  readonly address: string;
  readonly digest: g.Sha256;
  readonly from: number;
  readonly to: number;
}

/**
 * A rule of a test's part, section or item ref as the old service served it: its kind and its JSON
 * (the UTF-8 bytes it served), in the owner's document order of that kind.
 */
export interface MungedRule {
  readonly json: Uint8Array<ArrayBuffer>;
  readonly rule: "branchRule" | "preCondition";
}

/**
 * An external reference of the converted text, in the text's document order, the order pantry's
 * admission of that text lists its external refs in, which a publish pairs it with one to one by
 * kind (`PublishRefused` "references"): the key its stored `urn:timeback:<kind>:<identifier>` names
 * (`referenceUrnOf` of `#qti-history/urn.ts`), an item ref's being the source ref's identifier
 * attribute ("Test item ref"); and, of an item ref of a test, its `href` as the source wrote it
 * (none where it wrote none), the identifier attribute's bytes of its innermost section where that
 * section is nested (empty where the section carries none; none where its section is a part's
 * direct one), and its rules. Positions are admission's, never munge's: an external ref is in no
 * identifier index of pantry's, so its place in document order names it.
 */
export interface MungedReference {
  readonly href: Option.Option<Uint8Array<ArrayBuffer>>;
  readonly identifier: string;
  readonly kind: "item" | "stimulus";
  readonly nested: Option.Option<Uint8Array<ArrayBuffer>>;
  readonly rules: readonly MungedRule[];
}

/**
 * A test's part or direct section as munge reads it: `converted`, its identifier in the converted
 * text, which names its row of pantry's admission (`TestPart.part`, `Section.identifier`, unique in
 * the test, QTI 3.0.1 §4.2.1), and its values the converted text cannot carry, as the source wrote
 * them and the old service read them: its `identifier` attribute's bytes, none where the source
 * element carries none (the old service then served no member, and `""` for one written empty,
 * QTI-service's car 8), and its rules.
 */
interface MungedScope {
  readonly converted: string;
  readonly identifier: Option.Option<Uint8Array<ArrayBuffer>>;
  readonly rules: readonly MungedRule[];
}

/**
 * A test's structure as munge reads it, values only: each part and each direct section of a part,
 * by its converted identifier, and the outcome declarations' JSON in document order. Every position
 * (each element's `start`, a section's part, the ordinals) a publish takes from pantry's admission
 * of the converted text, so no second numbering of a document exists (the coordinator's ruling,
 * 2026-12-11); an item ref's values ride on its {@link MungedReference}.
 */
export interface MungedStructure {
  readonly outcomes: readonly Uint8Array<ArrayBuffer>[];
  readonly parts: readonly (MungedScope & {
    readonly navigationMode: Option.Option<Uint8Array<ArrayBuffer>>;
    readonly submissionMode: Option.Option<Uint8Array<ArrayBuffer>>;
  })[];
  readonly sections: readonly (MungedScope & {
    readonly fixed: boolean;
    readonly required: boolean;
    readonly title: Option.Option<Uint8Array<ArrayBuffer>>;
    readonly visible: boolean;
  })[];
}

/**
 * The structure of a document that holds none: an item's or a stimulus's.
 */
export const noMungedStructure: MungedStructure = { outcomes: [], parts: [], sections: [] };

/**
 * One sent document as munge leaves it.
 */
export interface Munged {
  /**
   * Each media file the converted text names, by its entry path.
   */
  readonly media: readonly MungedMedia[];
  /**
   * Each external reference of the converted text, in its document order.
   */
  readonly references: readonly MungedReference[];
  /**
   * Each choice identifier the conversion renamed.
   */
  readonly renames: readonly MungedRename[];
  /**
   * Each response identifier the conversion renamed; `MungedRename.response` names the converted
   * one.
   */
  readonly responseRenames: readonly MungedResponseRename[];
  /**
   * Each gap identifier the conversion wrote apart.
   */
  readonly gapRenames: readonly MungedGapRename[];
  /**
   * Each response whose values the conversion shifted.
   */
  readonly responseShifts: readonly MungedResponseShift[];
  /**
   * The rubric versions an item's converted text applies, each whole with its model, as the
   * conversion states them (`@qti-pie/plate/alpha/timeback-repairs` ConvertedItem's `rubrics`); a
   * publish stores them beside the item, holding them to the text's compile; none for any other
   * document.
   */
  readonly rubrics: readonly PublishedRubric[];
  /**
   * Each step that changed the text, by its id as munge records it (`RepairRule` of
   * `#qti-history/schema.ts`: `codemod <id>`, `fallback <id>`, `step <id>` or `C-<RULE-ID>`).
   */
  readonly repairs: readonly string[];
  /**
   * The source's media addresses, each a slot, in byte order; an address munge cannot resolve
   * (neither on the media origin, nor in the manifest, nor a data: URI) is no slot and stays as
   * written.
   */
  readonly sourceSlots: readonly MungedSourceSlot[];
  /**
   * The identifier the source's root carried as written, before any rename.
   */
  readonly sourceRoot: string;
  /**
   * An item's interaction type as the old service's `extractType` named it (`unknown` where it
   * holds none); a test's or a stimulus's is ignored.
   */
  readonly interactionType: keyof typeof InteractionType.value;
  /**
   * The `title` attribute the source's root carried, its value's UTF-8 bytes as attribute-value
   * normalization leaves them, empty where the root has none (`VersionDocument.rootTitle`).
   */
  readonly rootTitle: Uint8Array<ArrayBuffer>;
  /**
   * A test's structure's values; an item's or a stimulus's is empty.
   */
  readonly structure: MungedStructure;
  /**
   * The converted QTI 3.0.1 text pantry admits.
   */
  readonly text: string;
}
