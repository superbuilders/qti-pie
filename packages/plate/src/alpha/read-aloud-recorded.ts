/**
 * Whether every read-aloud recording a test needs is present, the check AlphaTest's activation
 * calls: a test is refused when its player would show a part that it says and would play no
 * recording for it, so no test whose read-aloud is missing is made active ("blocking all content
 * with missing accessibility"). It is pure and never throws: an ill-formed document is a refusal,
 * not an error. Its work is linear in the markup it reads ({@link readAloudWork}).
 *
 * **What it reads.** A test, as raw XML, with the items and the stimuli it reaches, as AlphaTest
 * holds them ({@link ReadAloudInput}). The items a test reaches are its `qti-assessment-item-ref`
 * identifiers, through its sections; the stimuli (passages) an item reaches are its
 * `qti-assessment-stimulus-ref` identifiers. Each is checked once, however many refer to it. A test
 * holding a `qti-assessment-section-ref` is refused (`section-ref-unread`): the items it reaches
 * are not in the input. A test reaching no item is refused (`test-empty`), and an item without a
 * `qti-item-body` or a passage without a `qti-stimulus-body` is unreadable: activation never passes
 * a document it read nothing from.
 *
 * **Recorded means what the deployed player plays.** A catalog's recording is the first
 * `qti-file-href` of its `qti-card support="spoken"` that names a media digest, the one form
 * AlphaTest's card reader plays ({@link recordingOf}): the reference `../media/<sha256>.webm`, 64
 * lowercase hex digits, its `mime-type` `audio/webm` and its `qti-card-entry`'s
 * `data-reading-type` `computer-read-aloud`, which the reader maps to the media key
 * `media/<sha256>` it serves. Any other file is no recording: an absolute URL, another spelling of
 * the path, another type. Every document this check gates is published carded so; it reads no
 * legacy carrier.
 *
 * **What is demanded.** Only the body the candidate is shown while answering is read: an item's
 * `qti-item-body` and a passage's `qti-stimulus-body`, without feedback and without a rubric block
 * whose `view` does not name the candidate, which no candidate is shown ("a candidate would not
 * have any content in the qti-rubric-block where the view="scorer"", implementation guide 3.7.5; "a
 * delivery system should only display rubric blocks to users who have role listed in the view
 * attribute", 4.6.1), read as plate's model and redaction read it (body-flow's shown body,
 * `namesCandidate`). Such a block, an Alpha Writing essay's AI grader rubric (`view="scorer"`)
 * among them, is neither said nor shown, so it demands nothing and refuses its item for nothing;
 * the deployed serve drops it from the body it delivers too (AlphaTest's shown item body; reading
 * `test-rubric-on-entry`). A part is said when it holds non-whitespace text, an `img` with a
 * non-empty `alt`, a `math` with a non-empty `alttext`, an element with a non-empty `data-latex`
 * (whose formula the voicing pipeline says in words), or an inline choice interaction's
 * `data-prompt` or a match interaction's `data-first-column-header` holding more than white space
 * (QTI's own attributes the player shows as a drop-down's placeholder and a match table's header
 * cell, said in the part the interaction's words belong to, the stem's but where the interaction
 * is itself a label: reading `shown-attributes-said`), once every subtree whose
 * `data-qti-suppress-tts` list names `computer-read-aloud` or `all` is dropped; a card element (a
 * `qti-simple-choice`, `qti-inline-choice`, `qti-gap-text` or `qti-simple-associable-choice`) is
 * silenced only by its own mark, as the player reads only the choice's own tag.
 *
 * - **Which parts the player plays** (`part-unplayable`). Which kinds of said part the host's player
 *   plays a recording for in an item is the host's knowledge, not this check's: the host passes
 *   `played` ({@link PlayedParts}), asked once for each item with the item's markup and the host's
 *   own record of it ({@link HostItem}), and a said part of a kind ({@link PartKind}) it leaves out
 *   is unplayable: the stem, a card, a said label, or a passage's title or content, which is asked
 *   of every item that reaches the passage and played only where every one of them plays it. A test
 *   the host's player voices nothing in (a fluency test, say) gets the empty set, and every said
 *   part of it is refused.
 * - **Stem** (`stem-unrecorded`). Every said part of an item's shown body outside a card element and
 *   a said label, taken together, as the voicing pipeline records one stem take. It is recorded
 *   when an element of the shown body names `data-catalog-idref="audio-stem"` and that catalog
 *   holds a recording. The pipeline writes only `audio-stem`, so the check holds that form and does
 *   not take the legacy `qti-resource identifier="tts-audio-title-0"` the deployed reader also
 *   plays.
 * - **Cards** (`part-unrecorded`, `part-unplayable`). A said card must name, by `data-catalog-idref`,
 *   a catalog with a recording, and must carry an identifier, the key the player plays it by. Its
 *   kind is its element's, an associable choice's by the interaction it stands in: a match's
 *   (`associable-choice`, in either of its sets) or an associate interaction's
 *   (`associate-choice`). Whether the player plays a card is `played`'s answer for its kind alone.
 * - **Said labels** (`part-unrecorded`, `part-unplayable`). An element of the shown body that names a
 *   catalog other than `audio-stem` by `data-catalog-idref`, and is not a card element, a labelled
 *   element (below) or inside a card element, is a label: the play control the player draws as the
 *   element's last child (the player's SpokenControls.tsx) plays that catalog's recording, so its
 *   words are its own part, never the stem's. Its words are its content's but for the cards inside
 *   it, each its own part, and the interactions inside it, whose words are the stem's, their cards'
 *   and their labels'; a label inside a label is its own part. A said label must name a catalog
 *   with a recording. Its kind is where it stands: `body-label` outside every interaction and
 *   prompt; `gap-label` inside a gap match interaction and outside its prompt; and
 *   `interaction-label` anywhere else, inside a prompt or another interaction, or the element
 *   itself an interaction. A said label is unplayable wherever the player draws it no play control
 *   or may hide the one it draws, every name read in lower case as the player's HTML reading reads
 *   it: its element is not one whose content every HTML reading keeps and lays out as text (a
 *   `div`, `p`, `span`, `li`, `td`, heading or phrase element; not an `img`, `math`, `svg`,
 *   `object`, `video`, `a`, `qti-gap` or interaction), is a `span` with a `data-latex` formula
 *   (which the player may replace by its formula), or is a table's cell, row, row group or caption
 *   outside its place in a table; an element it stands in is neither such an element nor a table,
 *   row group, row, list, prompt or interaction; it or an element it stands in carries `inert`,
 *   `contenteditable`, `style`, `hidden`, `popover`, a body flow's slot, a `class` token outside
 *   the classes of QTI's shared vocabulary that hide no content (every class its section 1 names
 *   but `qti-hidden`, `qti-visually-hidden` and `qti-header-hidden`) and Alpha's open number line
 *   (any other may name a rule of the player's stylesheets that clips the control while the words
 *   show), an attribute outside QTI 3.0.1's XHTML attributes of text, lists, tables and media (any
 *   other `data-` one, `data-slot` above all, `aria-` and `role` among them; a QTI element's own
 *   attributes but its `data-` ones stand), or a `data-qti-suppress-tts` mark of any tokens; it
 *   stands after a `plaintext` element; the fragments {@link saidPartsIn} reads hold a `style` or
 *   `link` element or an attribute whose name starts with `on` (in an item or a passage these
 *   refuse the document whole, as they may hide the stem's and the cards' controls too); or, a gap
 *   label, it or an element it stands in carries a gap placeholder's class or a gap wrapper's id,
 *   or the gap match's content holds a math gap slot (a `data-latex` holding `gapslot`), a `div`
 *   with a `data-gap-id` (an image board), an empty-element tag of an element HTML holds not void
 *   (a `qti-gap` and a math input's `span` aside), a reference the deployed serve decodes into
 *   markup, or a comment, CDATA section or instruction holding a `<`. A body flow's `inline`
 *   (body-flow's {@link flowInline}: from the first child of the body holding a text entry to the
 *   last, every child and all markup between them), which the player's NumericEntry.tsx draws as
 *   raw HTML, is held entire to the same raw HTML rules for its labels (no non-void empty-element
 *   tag but a text entry's, no reference decoded into markup, no comment read as markup), and a
 *   label that is a paragraph in it is unplayable, as NumericEntry.tsx may redraw a paragraph
 *   beside a box as a span without the catalog it names. These are the facts of AlphaTest's player
 *   this check holds, its one home: route.ts imports this leaf and never the other way. One
 *   classifier, {@link saidPartsIn}, says by the same rules, on the same walk, what each element
 *   naming a catalog in the fragments the deployed serve delivers of one item is said as, given
 *   every fragment of the item at once ({@link saidPartsWork} counts its work).
 * - **Label attributes** (`part-unplayable`). A `hotspot-label` of a `qti-hotspot-choice` or
 *   `qti-associable-hotspot`, and a `title` of a `qti-end-attempt-interaction`, holding more than
 *   white space and not silenced: the player shows them and plays no recording for them (as the
 *   review of the player's renderers found; no player file here states it). These labelled elements
 *   are their own parts, never said labels.
 * - **Passage** (`title-unrecorded`, `content-unrecorded`, `part-unplayable`). Its title is its first
 *   `h1`-`h6` when that is said, its content every other said part. The title's recording is the
 *   spoken card that heading names by `data-catalog-idref`, and the content's the card the
 *   `qti-stimulus-body` itself names, one take of every other said part, each read as an item's
 *   card is: the form AlphaTest's passage reader plays. Where an item reaches two or more passages,
 *   counted by its stimulus references as the serve counts them (qti.service.ts, its stimulus
 *   references; the player's MultipleChoiceStandard.tsx, its passage tabs), the player plays only
 *   each passage's content, and the voicing pipeline folds the title's words into that content
 *   take, so a said title demands the content recording, not a title recording of its own. The
 *   check cannot hear a take: it holds that a recording is there.
 *
 * **What is not demanded.** Feedback of every kind, a modal feedback included, is shown after an
 * answer; a test's and a test part's rubric blocks are not shown by AlphaTest's player; a hottext
 * is said within its stem; a slider's bounds, its step and its step labels (`step-label="true"`)
 * are configuration numbers, not words, and are not demanded; the player's own chrome is not the
 * content's words and is not demanded: a drop-down's default "Choose...", a histogram's default
 * axis captions, the header the player draws above a passage (not its title), choice letters and
 * question numbers, a slider's scale numbers; an element whose only words are an `aria-label` or a
 * `title` (but an End Attempt's) is not demanded, as the player shows no such text. The item's
 * `metadata.tts` and the assignment's `ttsEnabled`, which gate all playback in the player, are not
 * in the input. The host's own record of each item (for AlphaTest: Timeback's item type and
 * metadata, and whether its test, as a whole, is a fluency test) is in it, opaque to the check,
 * which hands it to `played` with the item's markup.
 *
 * **QTI's spoken cards alone.** Every recording, an item's or a passage's, is a QTI spoken card
 * named by `data-catalog-idref`. AlphaTest's legacy carriers (the `tts-audio-title` and
 * `tts-audio-content` catalogs, a URL in `qti-html-content`, a stimulus's `qti-resource`, the
 * record's `catalogInfo`, an absolute URL on a card) are no recording to this check: it gates only
 * content being published, all of it carded with digests, and live legacy content is replaced whole
 * by the bulk republish, never gated again. The form rules below still hold the markup the deployed
 * readers read apart.
 *
 * **One reader, and only the forms both read alike.** Every document is read by body-flow's reader
 * ({@link markupPieces}, {@link documentPieces}, {@link cardRecordings}), never a second one. The
 * deployed player reads the same markup with a reader of its own, which reads tags inside comments
 * and CDATA, decodes only XML's five predefined entities, reads an attribute only as
 * `name="value"`, and keys a choice by its identifier wherever in the document it stands. So:
 *
 * - Every document, the test, each item and each stimulus, is held first to one predicate,
 *   {@link plainForm}, which holds each tag only where a deployed pattern needs it
 *   ({@link tagOffence}): `<qti-simple-match-set>`, `<qti-prompt>` and `<qti-html-content>` written
 *   with no attribute and no white space; the end tags of the choices, gap texts, associable
 *   choices, match sets, `qti-html-content`, the gap match interaction and the prompt written
 *   exactly `</name>`, and none of them one empty-element tag; `id` first on a `tts-audio-*`
 *   catalog and `identifier` first on a stimulus reference and a `qti-resource`; every attribute
 *   written `name="value"` with no `>` in a value, any white space between, on a tag the deployed
 *   matchers read attribute by attribute (a card's, a match set's, a catalog's and its card's,
 *   entry's, file's and `qti-html-content`'s, a `qti-resource`'s, a reference's, and one naming a
 *   catalog or carrying a silencing mark); and no `>` in a value of an interaction's tag. Every
 *   other tag may be pretty-printed as XML admits. No element name, anywhere, has a namespace
 *   prefix; every element name is an ASCII letter followed by ASCII letters, digits, `_`, `.` and
 *   `-`, and every attribute name an ASCII letter or `_` followed by those and `:`, as the player's
 *   HTML reading reads them; and no attribute is a `data-catalog-idref` written in another case,
 *   which that reading takes for it. Beside the tags: no comment, CDATA section or instruction
 *   holding a `<`; no `style` or `link` element and no attribute named `on…`, case aside, in an
 *   item's body, its modal feedback or a passage's, outside a rubric block whose `view` leaves out
 *   the candidate, which the serve never delivers (QTI's content model holds none, and any may hide
 *   every play control); no such text of an item's body, its modal feedback or a passage's holding,
 *   its character references decoded once (`&lt;`, `&#60;`, `&#x3C;` alike), a `<` before a tag
 *   name's letter, `/`, `!` or `?`, which the player's formula processing decodes into live markup
 *   (a `&lt;style&gt;` written as text becomes a stylesheet hiding every play control); every card
 *   element and match set inside its own interaction and nowhere else (an associable choice inside
 *   a match set or an associate interaction, never a match outside its sets), no `qti-prompt`
 *   inside feedback, a rubric block or a template, no card inside a card and no match set inside a
 *   match set, one interaction of each kind that holds cards or match sets (a choice, order, gap
 *   match, match or associate interaction), each stimulus referred to once, and no card identifier
 *   or catalog id repeated or written with a `&`; and, on a tag the matchers read attribute by
 *   attribute, no value holding an `=` (the matchers would take the text after it as an attribute).
 *   A passage holding any feedback element or rubric block, or text outside its `qti-stimulus-body`
 *   and catalog info, all of which the player shows with it, is refused the same way. No element is
 *   named like one the deployed readers find by its name's start (a body, feedback, rubric or
 *   template element, a card element, the match set, the prompt, a catalog, an interaction); no
 *   attribute value holds a `<`, `>` or `"`, written so or as a reference, on any tag of a passage
 *   or a test, whose values the deployed serve writes back as HTML decoded, or on an item's
 *   `qti-item-body` tag, whose end it finds at the first `>`; no tag inside an item's body (the
 *   body's own tag held by the rule before) holds a `"` in a value, written so or as a reference,
 *   which the player, decoding what it is delivered, would read as the value's end, nor, there or
 *   in a passage or the test, a value still holding, once XML has decoded it, a reference the
 *   player decodes again (`&lt;`, `&gt;`, `&amp;` or `&quot;`, case aside, a `data-latex` formula's
 *   too); no feedback block or inline feedback stands inside a card element or a prompt, which the
 *   serve delivers as written; no feedback, rubric or template tag holds a `/` or `>` in a value (a
 *   `/` written as a reference too, on purpose, as the serve reads the decoded value); no HTML form
 *   control (`input`, `textarea`, `select`, `button`, `option`) stands in an item's body or a
 *   passage's; and in an item, every prompt, interaction, card element and match set stands inside
 *   its `qti-item-body`. An item carrying on any element, with a non-empty value, an attribute that
 *   QTI 3.0.1 does not declare whose text the player shows and no recording form carries
 *   ({@link shownAttributes}: a histogram's axis labels, a graph's line and point names) is refused
 *   the same way, silenced or not. The two such attributes QTI declares, a drop-down's placeholder
 *   (`data-prompt`) and a match's column header (`data-first-column-header`), are said, not refused
 *   ({@link saidAttributes}). A document not in plain form is refused whole (`form-ambiguous`), the
 *   first place it leaves it named, by its rule where it has one: a `<` or `>` in a value is
 *   `attribute-angle-bracket`, and a `"` in a value, no markup but a character the player reads as
 *   the value's end, is `attribute-double-quote`.
 * - A document writing `data-ssml` anywhere, silenced or not, is refused whole before any rule of
 *   form reads it (`data-ssml-written`, {@link ssmlWritten}): it is speech dialect, and its repair
 *   is to remove it, the recorded card carrying the speech.
 * - A card's recording counts only where the markup it is read from (its tag, the tag naming the
 *   stem's catalog, and the catalog from its `qti-catalog` start tag to its file's end) is plain:
 *   unprefixed elements, every attribute `name="value"`, no CDATA, comment or instruction, and no
 *   reference beyond the five predefined entities. Anything else is unrecorded, its `why` naming
 *   the form ("written in a form the player does not read: CDATA").
 *
 * The check never passes a part the player cannot play, given a `played` that answers as the host's
 * player does; it may refuse one the player would.
 *
 * **Who calls it.** Activation is the consumer: AlphaTest's backend calls {@link readAloudRefusals}
 * (or {@link readAloudRecorded}) when a test is made active, and it blocks nothing until it does.
 * It is not a check of `alpha/checks.ts`'s registry: the check ETL's subject is a test without its
 * items, and this check reads the items.
 *
 * **Why a leaf.** It imports nothing but arkregex and body-flow, itself a leaf, so AlphaTest's
 * backend imports it from its path with none of plate's dependencies installed (held by the lint's
 * import rule for the three files).
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl#h.read-aloud
 */
import { regex } from "arkregex";
import type {
  CardRecording,
  ShownPieces,
  Piece,
  SpokenFile,
  TagPiece,
  UnreadPassage,
} from "#plate/alpha/body-flow.ts";
import {
  cardRecordings,
  documentPieces,
  flowInline,
  markupDocument,
  markupPieces,
  ownKey,
  stemCatalog,
} from "#plate/alpha/body-flow.ts";
import { namesCandidate } from "#plate/content/view.ts";

/**
 * Why a test is refused, a closed list.
 */
export const readAloudCodes = [
  "test-unreadable",
  "test-empty",
  "section-ref-unread",
  "item-absent",
  "item-unreadable",
  "form-ambiguous",
  "data-ssml-written",
  "stem-unrecorded",
  "part-unrecorded",
  "part-unplayable",
  "stimulus-absent",
  "stimulus-unreadable",
  "title-unrecorded",
  "content-unrecorded",
] as const;

/**
 * One of {@link readAloudCodes}.
 */
export type ReadAloudCode = (typeof readAloudCodes)[number];

/**
 * The kinds of document a refusal is of.
 */
export type ReadAloudDocument = "test" | "item" | "stimulus";

/**
 * One refusal: its code, the kind and identifier of the document it is of, the part of it, and
 * why, in words.
 */
export interface ReadAloudRefusal {
  /**
   * Why, as a code.
   */
  readonly code: ReadAloudCode;
  /**
   * The kind of document refused.
   */
  readonly of: ReadAloudDocument;
  /**
   * Its identifier: the test's own (empty where it cannot be read), or the item's or stimulus's as
   * the input keys it.
   */
  readonly document: string;
  /**
   * The part refused: `"stem"`; a card's or labelled element's identifier (an End Attempt's
   * response identifier), or its element's name where it has none; a said label's catalog id, or
   * its element's name where that is empty; `"title"`; `"content"`; `"offset N"` for a document not
   * in plain form (the offset of the first place it leaves it) or writing `data-ssml` (the offset
   * of its first tag that does); `"markup"` for any other document
   * refused whole; or the reference that reaches an absent or unread one.
   */
  readonly where: string;
  /**
   * Why, in words.
   */
  readonly why: string;
}

/**
 * A stimulus as AlphaTest holds it.
 */
export interface StimulusRecord {
  /**
   * The `qti-assessment-stimulus` XML, its recordings on its own spoken cards.
   */
  readonly xml: string;
}

/**
 * An item as the host holds it: its markup, and the host's own record of it, which this check
 * never reads and hands, with the markup, to the host's `played` ({@link PlayedParts}).
 */
export interface HostItem<H> {
  /**
   * The `qti-assessment-item` XML.
   */
  readonly xml: string;
  /**
   * The host's own record of the item and its test (for AlphaTest: Timeback's item type and
   * metadata, and whether its test is a fluency test), opaque to this check. A fact of the test is
   * repeated in each item's record, and the host keeps it the same in all of them.
   */
  readonly host: H;
}

/**
 * What the check reads: raw XML as the host holds it, each item with the host's own record.
 */
export interface ReadAloudInput<H> {
  /**
   * The `qti-assessment-test` XML.
   */
  readonly test: string;
  /**
   * Each item, by its identifier, the identifier a test's `qti-assessment-item-ref` names.
   */
  readonly items: ReadonlyMap<string, HostItem<H>>;
  /**
   * Each stimulus, by its identifier, the identifier an item's `qti-assessment-stimulus-ref` names.
   */
  readonly stimuli: ReadonlyMap<string, StimulusRecord>;
}

/**
 * The work one check does: one for each iteration of its loops and one for each character a scan
 * passes, its reads' work included. Each check makes its own.
 */
interface Work {
  /**
   * The work done so far.
   */
  done: number;
}

/**
 * Count work.
 *
 * @param work - The check's work.
 * @param amount - How much.
 */
const count = (work: Work, amount: number): void => {
  work.done += amount;
};

/**
 * The card elements: the parts a player stands a play control beside, each with its own recording.
 */
const cardElements: ReadonlySet<string> = new Set([
  "qti-simple-choice",
  "qti-inline-choice",
  "qti-gap-text",
  "qti-simple-associable-choice",
]);

/**
 * The elements whose label attribute the player shows and plays no recording for, each with that
 * attribute.
 */
const labelled: ReadonlyMap<string, string> = new Map([
  ["qti-hotspot-choice", "hotspot-label"],
  ["qti-associable-hotspot", "hotspot-label"],
  ["qti-end-attempt-interaction", "title"],
]);

/**
 * The tokens of a `data-qti-suppress-tts` list that keep the computer's voice off an element and
 * everything inside it: QTI's token for a read-aloud by the computer, and its token for every
 * kind of speech.
 */
const silencing: ReadonlySet<string> = new Set(["computer-read-aloud", "all"]);

/**
 * A run of the white space an XSD list's tokens are separated by.
 */
const separators = regex("[\t\n\r ]+");

/**
 * Text holding a character other than XML's white space.
 */
const holdsText = regex("[^\t\n\r ]");

/**
 * A heading's element name.
 */
const headingName = regex("^h[1-6]$");

/**
 * A recording as AlphaTest addresses it: the SHA-256 of its WebM take's bytes, lowercase hex, the
 * key `media/<sha256>` AlphaTest serves it under.
 */
export interface MediaDigest {
  /**
   * The take's SHA-256, 64 lowercase hex digits.
   */
  readonly sha256: string;
}

/**
 * The one reference a spoken card's file names a recording by: `../media/<sha256>.webm`, the
 * digest 64 lowercase hex digits, anchored at both ends.
 */
const digestReference = regex("^\\.\\./media/([0-9a-f]{64})\\.webm$");

/**
 * The recording a spoken card's file names, or `undefined` where it names none the deployed reader
 * plays. The one form, and the one place it is parsed: the reference `../media/<sha256>.webm`
 * ({@link digestReference}), its `qti-file-href`'s `mime-type` `audio/webm` and its
 * `qti-card-entry`'s `data-reading-type` `computer-read-aloud`, as AlphaTest's card reader takes
 * exactly that file and maps its digest to the media key it serves. Nothing else is a recording: no
 * absolute URL, no other spelling of the path, no other type.
 *
 * @param file - The file as written.
 * @returns The recording, or `undefined`.
 */
const recordingOf = (file: SpokenFile): MediaDigest | undefined => {
  const sha256 = digestReference.exec(file.reference)?.[1];
  return sha256 !== undefined &&
    file.mimeType === "audio/webm" &&
    file.readingType === "computer-read-aloud"
    ? { sha256 }
    : undefined;
};

/**
 * Words for the one form a recording takes ({@link recordingOf}).
 */
const recordingForm =
  "spoken card whose file is ../media/<sha256>.webm, of type audio/webm, read computer-read-aloud";

/**
 * Whether a piece is a start or an empty-element tag.
 *
 * @param piece - The piece.
 * @returns Whether it is.
 */
const opens = (piece: Piece): piece is TagPiece => piece.kind === "start" || piece.kind === "empty";

/**
 * Whether a tag's own mark keeps the computer's voice off it.
 *
 * @param work - The check's work.
 * @param tag - The tag.
 * @returns Whether it does.
 */
const silences = (work: Work, tag: TagPiece): boolean => {
  const value = tag.attributes.get("data-qti-suppress-tts") ?? "";
  count(work, value.length);

  return value.split(separators).some((token) => silencing.has(token));
};

/**
 * The QTI 3.0.1 attributes whose text the player shows as part of their element, each with the one
 * element the schema declares it on (`InlineChoiceInteractionDType`'s `data-prompt`, the
 * drop-down's placeholder; `MatchInteractionDType`'s `data-first-column-header`, the match table's
 * top-left header cell; both `xs:normalizedString`, pantry's attribute inventory citing the XSD's
 * lines). QTI addresses a catalog to an element, never to one of its attributes ("A catalog is
 * referenced from a specific portion of the content body", information model 5.28), and says "any
 * text or alternative text" by default (implementation guide 5.2.1), so each is said as an `img`'s
 * `alt` is: in the part its element's words belong to, which for an interaction that is not
 * itself a label is the stem ({@link saidParts}), and silenced by a `data-qti-suppress-tts` mark on
 * its element or an element around it (reading `shown-attributes-said`).
 */
const saidAttributes: ReadonlyMap<string, string> = new Map([
  ["qti-inline-choice-interaction", "data-prompt"],
  ["qti-match-interaction", "data-first-column-header"],
]);

/**
 * Whether a tag says something by itself: an `img` with a non-empty `alt`, a `math` with a
 * non-empty `alttext`, any element with a non-empty `data-latex` (a formula the voicing pipeline
 * says in words), an interaction whose QTI attribute the player shows ({@link saidAttributes})
 * holding more than white space, or a label the player shows holding more than white space.
 *
 * @param tag - The tag.
 * @returns Whether it does.
 */
const saysItself = (tag: TagPiece): boolean =>
  (tag.local === "img" && (tag.attributes.get("alt") ?? "") !== "") ||
  (tag.local === "math" && (tag.attributes.get("alttext") ?? "") !== "") ||
  (tag.attributes.get("data-latex") ?? "") !== "" ||
  holdsText.test(tag.attributes.get(saidAttributes.get(tag.local) ?? "") ?? "") ||
  holdsText.test(tag.attributes.get(labelled.get(tag.local) ?? "") ?? "");

/**
 * An element open in a walk of a body: its name as written, the part its content is of, and
 * whether it is silenced.
 */
interface Open {
  /**
   * Its name as written.
   */
  readonly name: string;
  /**
   * The part its content is of.
   */
  readonly owner: number;
  /**
   * Whether it is silenced.
   */
  readonly silent: boolean;
}

/**
 * The parts that say something among a body's pieces, each part a number `ownerOf` gives an element
 * from the part of the element it stands in (the body's own part is 0), or `undefined` when the
 * body does not nest. An element `isolated` names is silenced by its own mark alone.
 *
 * @param work - The check's work.
 * @param shown - The body's pieces.
 * @param ownerOf - The part an element's content is of, from the part of the element enclosing it.
 * @param isolated - Whether an element is silenced by its own mark alone, never an ancestor's.
 * @returns The parts said.
 */
function saidParts(
  work: Work,
  shown: ReadonlyArray<Piece>,
  ownerOf: (tag: TagPiece, enclosing: number) => number,
  isolated: (tag: TagPiece) => boolean,
): ReadonlySet<number> | undefined {
  const said = new Set<number>();
  const open: Array<Open> = [];
  for (const piece of shown) {
    count(work, 1);
    const top = open.at(-1) ?? { name: "", owner: 0, silent: false };
    if (piece.kind === "text") {
      count(work, piece.text.length);
      if (!top.silent && holdsText.test(piece.text)) {
        said.add(top.owner);
      }
    } else if (piece.kind === "end") {
      if (open.pop()?.name !== piece.name) {
        return undefined;
      }
    } else {
      const own = silences(work, piece);
      const silent = isolated(piece) ? own : top.silent || own;
      const owner = ownerOf(piece, top.owner);
      if (!silent && saysItself(piece)) {
        said.add(owner);
      }
      if (piece.kind === "start") {
        open.push({ name: piece.name, owner, silent });
      }
    }
  }
  return open.length === 0 ? said : undefined;
}

/**
 * The identifiers a document's elements named `local` give, each once, in order.
 *
 * @param work - The check's work.
 * @param pieces - The document's pieces.
 * @param local - The elements' name without prefix.
 * @returns The identifiers.
 */
const identifiersOf = (
  work: Work,
  pieces: ReadonlyArray<Piece>,
  local: string,
): ReadonlyArray<string> => {
  const found = new Set<string>();
  for (const piece of pieces) {
    count(work, 1);
    const identifier =
      opens(piece) && piece.local === local ? piece.attributes.get("identifier") : undefined;
    if (identifier !== undefined) {
      found.add(identifier);
    }
  }
  return [...found];
};

/**
 * A refusal of a document refused whole.
 *
 * @param code - The code.
 * @param of - The kind of document.
 * @param document - Its identifier.
 * @param why - Why, in words.
 * @returns The refusal.
 */
const whole = (
  code: ReadAloudCode,
  of: ReadAloudDocument,
  document: string,
  why: string,
): ReadAloudRefusal => ({ code, document, of, where: "markup", why });

/**
 * Why markup is unreadable.
 */
const notXml =
  "its markup is not well-formed XML of one root element as Alpha's one reader reads it: a broken tag or reference, a passage that never ends, tags that do not nest, or an element or text beside the root";

/**
 * Why a document whose root is another kind's is unreadable as the kind it was given as.
 *
 * @param root - Its root element's name.
 * @param kind - The root the kind of document has.
 * @returns Why, in words.
 */
const rootWhy = (root: string, kind: string): string => `its root element is ${root}, not ${kind}`;

/**
 * The references a test reaches documents by, each of which names its document by `identifier`.
 */
const testReferences: ReadonlySet<string> = new Set([
  "qti-assessment-item-ref",
  "qti-assessment-section-ref",
]);

/**
 * The first item or section reference of a test that writes no `identifier`, which the check
 * cannot follow and so refuses rather than passes over; `undefined` where every one writes one.
 *
 * @param work - The check's work.
 * @param pieces - The test's pieces.
 * @returns The offence, or `undefined`.
 */
const unidentifiedReference = (work: Work, pieces: ReadonlyArray<Piece>): Offence | undefined => {
  for (const piece of pieces) {
    count(work, 1);
    if (opens(piece) && testReferences.has(piece.local) && !piece.attributes.has("identifier")) {
      return {
        at: piece.at,
        why: `a ${piece.local} with no identifier, which names no document the check can read: ${quoted(piece.written)}`,
      };
    }
  }
  return undefined;
};

/**
 * Markup in the one form both readers read alike: plain text whose only references are XML's five
 * predefined entities, which the deployed reader decodes, and tags of unprefixed elements whose
 * every attribute is written `name="value"`, its value holding no `<`, `>` or other reference.
 */
const plainMarkup = regex(
  '^(?:[^<&]|&(?:amp|lt|gt|quot|apos);|</?[A-Za-z][\\w.-]*(?:\\s+[A-Za-z_][\\w:.-]*="(?:[^"<>&]|&(?:amp|lt|gt|quot|apos);)*")*\\s*/?>)*$',
);

/**
 * A tag of a prefixed element.
 */
const prefixedTag = regex("</?[A-Za-z][\\w.-]*:");

/**
 * An attribute's value opened by a single quote.
 */
const singleQuoted = regex("=\\s*'");

/**
 * A processing instruction or a declaration.
 */
const instructionOrDeclaration = regex("<[?!]");

/**
 * The form markup is written in that the deployed player's reader does not read as this reader
 * does, named, or `undefined` where it is {@link plainMarkup}.
 *
 * @param work - The check's work.
 * @param written - The markup as written.
 * @returns The form's name, or `undefined`.
 */
const formOf = (work: Work, written: string): string | undefined => {
  count(work, written.length);

  return plainMarkup.exec(written) !== null
    ? undefined
    : written.includes("<![CDATA[")
      ? "CDATA"
      : written.includes("<!--")
        ? "a comment"
        : instructionOrDeclaration.test(written)
          ? "a processing instruction or declaration"
          : written.includes("&#")
            ? "a character reference"
            : prefixedTag.test(written)
              ? "a prefixed element"
              : singleQuoted.test(written)
                ? "a single-quoted attribute"
                : 'an attribute not written name="value"';
};

/**
 * Words for a part whose markup is written in a form the player does not read.
 *
 * @param form - The form's name.
 * @returns The words.
 */
const unreadForm = (form: string): string => `written in a form the player does not read: ${form}`;

/**
 * The QTI elements the deployed readers find by their name's start, case aside (a pattern of
 * `<name\b` or of `<name` alone): the bodies, the feedback, rubric and template elements, the card
 * elements, the match set, the prompt and the interactions. An element whose name starts with one
 * of them, case aside, and is not one of them exactly is a look-alike those readers would take for
 * it (qti.service.ts, its branch, card and prompt readers; composite-item-body.ts, its shown body
 * and feedback readers).
 */
const locatedByPrefix: ReadonlyArray<string> = [
  "qti-item-body",
  "qti-stimulus-body",
  "qti-modal-feedback",
  "qti-feedback-block",
  "qti-feedback-inline",
  "qti-rubric-block",
  "qti-template-block",
  "qti-template-inline",
  "qti-simple-choice",
  "qti-inline-choice",
  "qti-gap-text",
  "qti-simple-associable-choice",
  "qti-simple-match-set",
  "qti-prompt",
  "qti-catalog",
  ...[
    "associate",
    "choice",
    "drawing",
    "end-attempt",
    "extended-text",
    "gap-match",
    "graphic-associate",
    "graphic-gap-match",
    "graphic-order",
    "hotspot",
    "hottext",
    "inline-choice",
    "match",
    "media",
    "order",
    "portable-custom",
    "position-object",
    "select-point",
    "slider",
    "text-entry",
    "upload",
  ].map((kind) => `qti-${kind}-interaction`),
];

/**
 * The elements whose name starts with one of {@link locatedByPrefix} that are QTI's own, which the
 * deployed readers tell apart: each listed name, and the catalog info.
 */
const prefixLocated: ReadonlySet<string> = new Set([...locatedByPrefix, "qti-catalog-info"]);

/**
 * A tag every attribute of which is written `name="value"`, any white space before each and before
 * the tag's end, the value holding no `<`, `>` or `"` and no reference but XML's five predefined
 * entities: the form the deployed reader's attribute matcher (spoken-cards.ts, its attribute
 * reader) and its `[^>]*` tag patterns read as this reader does.
 */
const doubleQuotedTag = regex(
  '^<[A-Za-z_][\\w:.-]*(?:[\t\n\r ]+[A-Za-z_][\\w:.-]*="(?:[^<>"&]|&(?:amp|lt|gt|quot|apos);)*")*[\t\n\r ]*/?>$',
);

/**
 * The elements whose start tag the deployed reader matches as exactly `<name>`, no attribute and no
 * white space (qti.service.ts, its match set, prompt and match item readers; read-aloud.ts, its
 * passage reader). A `qti-stimulus-body` is held to `<qti-stimulus-body>` or, naming its content's
 * catalog, `<qti-stimulus-body data-catalog-idref="…">` ({@link tagOffence}).
 */
const bareStarts: ReadonlySet<string> = new Set([
  "qti-simple-match-set",
  "qti-prompt",
  "qti-html-content",
]);

/**
 * The elements whose end tag the deployed reader matches as exactly `</name>` (qti.service.ts, its
 * choice, gap text, match set, match item, gap content and prompt readers; read-aloud.ts, its
 * passage reader): each is written with a start and an end tag, never as one empty-element tag.
 */
const exactEnds: ReadonlySet<string> = new Set([
  "qti-simple-choice",
  "qti-gap-text",
  "qti-simple-associable-choice",
  "qti-simple-match-set",
  "qti-html-content",
  "qti-gap-match-interaction",
  "qti-prompt",
]);

/**
 * The elements the deployed reader finds only by an attribute written first, `="` after its name
 * (read-aloud.ts, its passage reader; qti.service.ts, its stimulus references), each with that
 * attribute; a `qti-catalog` only when its id names a passage carrier.
 */
const firstAttributes: ReadonlyMap<string, string> = new Map([
  ["qti-catalog", "id"],
  ["qti-assessment-stimulus-ref", "identifier"],
  ["qti-resource", "identifier"],
]);

/**
 * Whether a tag writes `attribute` as its first attribute, `="` after the name.
 *
 * @param tag - The tag.
 * @param attribute - The attribute.
 * @returns Whether it does.
 */
const writesFirst = (tag: TagPiece, attribute: string): boolean => {
  const rest = tag.written.slice(1 + tag.name.length);
  const attributes = rest.trimStart();
  return attributes !== rest && attributes.startsWith(`${attribute}="`);
};

/**
 * The elements a card element and a match set stand in: each may stand only inside one of its
 * own, as the deployed delivery finds it. A match's associable choices stand in its two match sets
 * (QTI 3.0.1, `qti-simple-match-set`), so one inside a match and outside its sets is not in plain
 * form.
 */
const ownInteractions: ReadonlyMap<string, ReadonlyArray<string>> = new Map([
  ["qti-simple-choice", ["qti-choice-interaction", "qti-order-interaction"]],
  ["qti-inline-choice", ["qti-inline-choice-interaction"]],
  ["qti-gap-text", ["qti-gap-match-interaction", "qti-graphic-gap-match-interaction"]],
  ["qti-simple-associable-choice", ["qti-simple-match-set", "qti-associate-interaction"]],
  ["qti-simple-match-set", ["qti-match-interaction"]],
]);

/**
 * The elements kept from the candidate while they answer, which no card element or match set may
 * stand in.
 */
const keptElements: ReadonlySet<string> = new Set([
  "qti-modal-feedback",
  "qti-feedback-block",
  "qti-feedback-inline",
  "qti-rubric-block",
  "qti-template-block",
  "qti-template-inline",
]);

/**
 * The elements whose tags the deployed reader's text matchers read attribute by attribute
 * (qti.service.ts's card, match set, passage and reference readers; spoken-cards.ts's catalog
 * reader; read-aloud.ts's passage reader), so each is held to {@link doubleQuotedTag}. Those
 * matchers take any white space between attributes, so a pretty-printed tag is read alike. Every
 * other tag, the root's included, need only be XML; an interaction's need only hold no `>` in a
 * value, which the matchers of its attributes stop at.
 */
const matcherElements: ReadonlySet<string> = new Set([
  ...cardElements,
  "qti-simple-match-set",
  "qti-catalog",
  "qti-card",
  "qti-card-entry",
  "qti-file-href",
  "qti-html-content",
  "qti-resource",
  "qti-assessment-stimulus-ref",
  "qti-assessment-item-ref",
]);

/**
 * Whether the deployed reader's text matchers read a tag attribute by attribute: a tag of one of
 * {@link matcherElements}, or the start tag of an element naming a catalog or carrying a silencing
 * mark.
 *
 * @param tag - The tag.
 * @returns Whether they do.
 */
const readByMatchers = (tag: TagPiece): boolean =>
  matcherElements.has(tag.local) ||
  tag.attributes.has("data-catalog-idref") ||
  tag.attributes.has("data-qti-suppress-tts");

/**
 * The interaction kinds an item may hold only one of: those whose cards or match sets the deployed
 * delivery reads from the first of its kind alone, so a second one's would go undelivered
 * (qti.service.ts, its choice, order, gap match and match readers). Every other kind holds no card
 * or match set and may repeat; an inline choice interaction may too, as qti.service.ts's inline
 * choice reader gathers the catalogs of every `qti-inline-choice` of the item, and the player's
 * InlineChoiceInteraction.tsx and CompositeItem.tsx build a drop-down, with those recordings, for
 * every `qti-inline-choice-interaction`.
 */
const oneOfAKind: ReadonlySet<string> = new Set([
  "qti-choice-interaction",
  "qti-order-interaction",
  "qti-gap-match-interaction",
  "qti-match-interaction",
  "qti-associate-interaction",
]);

/**
 * Where a document leaves the plain form, and how.
 */
interface Offence {
  /**
   * Where: the offset of the offending tag or passage in the document.
   */
  readonly at: number;
  /**
   * How, in words, quoting the markup.
   */
  readonly why: string;
}

/**
 * Markup quoted in a refusal: its first 80 characters.
 *
 * @param written - The markup.
 * @returns It quoted.
 */
const quoted = (written: string): string =>
  JSON.stringify(written.length > 80 ? `${written.slice(0, 80)}…` : written);

/**
 * A `<` or `>` in an attribute's value, as XML decodes it: written so or as a reference. The
 * deployed serve writes a passage's and a test's values, and an item body's own tag, into the HTML
 * it delivers as XML decoded them, unescaped, and its readers end a tag at a `>`, so such a value
 * can cut a tag short or turn into shown text (rule `attribute-angle-bracket`).
 */
const angleInValue = regex("[<>]");

/**
 * A `"` in an attribute's value, as XML decodes it: written so (in a value XML quotes with `'`) or
 * as a reference. It is no markup and valid in any QTI value of a string type, but the HTML the
 * player reads holds it unescaped, so the player ends the value at it and reads the rest as further
 * attributes, which may name a catalog, a silencing mark or a style (rule
 * `attribute-double-quote`).
 */
const quoteInValue = regex('"');

/**
 * Why a `<` or `>` in an attribute value refuses its document, and the repair.
 */
const angleWhy =
  "attribute-angle-bracket: an attribute value holds a < or >, written so or as a reference, which the deployed serve delivers unescaped, so it may end the tag or become shown text; write the value without < and > (in words, as a symbol such as ≤, or as \\lt and \\gt in a data-latex formula)";

/**
 * Why a `"` in an attribute value refuses its document, and the repair.
 */
const quoteWhy =
  "attribute-double-quote: an attribute value holds a \", written so or as a reference, which the player reads as the value's end, reading the rest as further attributes; write the value without a straight double quote (“ ” or ″ in words, or rephrase)";

/**
 * One of the references the player decodes a second time over the whole HTML it is delivered, case
 * aside (`&lt;`, `&gt;`, `&amp;`, `&quot;`: MultipleChoiceStandard.tsx, its LaTeX processing of the
 * HTML, and HottextChoices.tsx alike), in a value XML has decoded once, in an item's body, a
 * passage or a test: such a value may turn into markup or close its attribute, a `data-latex`
 * formula's as much as any. Other references (a formula's `\&#36;`) the player does not decode, so
 * they stay as written.
 */
const referenceInValue = regex("&(?:lt|gt|amp|quot);", "i");

/**
 * The HTML form controls, which QTI 3.0.1's content model does not hold and whose values the player
 * shows: none may stand in an item's body or a passage's (an inline choice holds only
 * `qti-inline-choice`).
 */
const formControls: ReadonlySet<string> = new Set([
  "input",
  "textarea",
  "select",
  "button",
  "option",
]);

/**
 * An interaction's element name.
 */
const interactionName = regex("^qti-[a-z-]+-interaction$");

/**
 * The elements that may stand only inside an item's `qti-item-body`: the deployed serve finds its
 * prompt, its interactions and their cards anywhere in the document, so one elsewhere would be
 * delivered where this check does not read it.
 *
 * @param local - An element's name without prefix.
 * @returns Whether it is one.
 */
const bodyBound = (local: string): boolean =>
  local === "qti-prompt" ||
  cardElements.has(local) ||
  local === "qti-simple-match-set" ||
  interactionName.test(local);

/**
 * An element name the player's HTML reading reads as this reader does, its empty-element tag
 * expanded too: an ASCII letter, then ASCII letters, digits, `_`, `.` and `-`.
 */
const plainElementName = regex("^[A-Za-z][A-Za-z0-9_.-]*$");

/**
 * The attribute names in camel case the player's HTML reading keeps as written (the HTML standard's
 * "adjust MathML attributes"), so every predicate here reads them as it does: MathML's
 * `definitionURL`, the one such name QTI 3.0.1's content admits.
 *
 * @see https://html.spec.whatwg.org/multipage/parsing.html#adjust-mathml-attributes
 */
const camelAttributes: ReadonlySet<string> = new Set(["definitionURL"]);

/**
 * An attribute name the player's HTML reading and the deployed reader's text matchers read as this
 * reader does: an ASCII letter or `_`, then ASCII letters, digits, `_`, `.`, `:` and `-`.
 */
const plainAttributeName = regex("^[A-Za-z_][A-Za-z0-9_.:-]*$");

/**
 * How a tag leaves the form the deployed reader's text matchers read as this reader does, or
 * `undefined` where it keeps it: no tag's name prefixed, every element name a
 * {@link plainElementName} and every attribute name a {@link plainAttributeName}, each in lower
 * case but the {@link camelAttributes}, as the player's HTML reading reads every name, so no check
 * here compares a name the player reads otherwise (a prefixed name, `xsi:schemaLocation` on a
 * document's root among them, is XML's own, which no check here reads); a tag they read attribute
 * by attribute ({@link readByMatchers}) {@link doubleQuotedTag}; the start tag of
 * {@link bareStarts} exactly `<name>`; the end tag of {@link exactEnds} exactly `</name>`, and none
 * written as one empty-element tag; the attribute of {@link firstAttributes} first; a feedback,
 * rubric or template tag no `/` or `>` in a value as XML decodes it (a `&#47;` is refused on
 * purpose, the deployed serve reading the value decoded); and an interaction's tag no `>` in a
 * value. Any other tag may be written with any white space XML admits.
 *
 * @param tag - The tag.
 * @returns How, or `undefined`.
 */
function tagOffence(tag: TagPiece): string | undefined {
  if (tag.name !== tag.local) {
    return "an element name with a namespace prefix";
  }
  if (!plainElementName.test(tag.name)) {
    return "an element name not an ASCII letter followed by ASCII letters, digits, _, . and -";
  }
  if (tag.name !== tag.name.toLowerCase()) {
    return "an element name not in lower case, which the player's HTML reading lowercases";
  }
  for (const name of tag.attributes.keys()) {
    if (!plainAttributeName.test(name)) {
      return "an attribute name not an ASCII letter or _ followed by ASCII letters, digits, _, ., : and -";
    }
    if (name !== name.toLowerCase() && !camelAttributes.has(name) && !name.includes(":")) {
      return "an attribute name not in lower case, which the player's HTML reading lowercases";
    }
  }
  const matched = readByMatchers(tag);
  if (tag.kind === "end") {
    return exactEnds.has(tag.local) && tag.written !== `</${tag.name}>`
      ? `an end tag not written </${tag.local}>`
      : undefined;
  }
  if (
    keptElements.has(tag.local) &&
    [...tag.attributes.values()].some((value) => value.includes("/") || value.includes(">"))
  ) {
    return `a ${tag.local} with a / or > in a value, which the deployed serve would read as its tag's end`;
  }
  if (tag.local === "qti-stimulus-body") {
    const catalog = tag.writtenAttributes.get("data-catalog-idref");
    return tag.kind === "start" &&
      (tag.written === "<qti-stimulus-body>" ||
        (tag.attributes.size === 1 &&
          catalog !== undefined &&
          tag.written === `<qti-stimulus-body data-catalog-idref="${catalog}">`))
      ? undefined
      : 'a qti-stimulus-body start tag not written <qti-stimulus-body> or <qti-stimulus-body data-catalog-idref="…">';
  }
  if (bareStarts.has(tag.local)) {
    return tag.kind === "start" && tag.written === `<${tag.name}>`
      ? undefined
      : `a ${tag.local} start tag not written <${tag.local}>`;
  }
  if (exactEnds.has(tag.local) && tag.kind === "empty") {
    return `a ${tag.local} written as one empty-element tag`;
  }
  const first = firstAttributes.get(tag.local);
  if (
    first !== undefined &&
    (tag.local !== "qti-catalog" || (tag.attributes.get("id") ?? "").startsWith("tts-audio-")) &&
    !writesFirst(tag, first)
  ) {
    return `a ${tag.local} whose ${first} is not its first attribute, written ${first}="`;
  }
  if (matched && [...tag.writtenAttributes.values()].some((value) => value.includes("="))) {
    return "an attribute value holds an attribute name the player's reader would take";
  }
  if (matched && doubleQuotedTag.exec(tag.written) === null) {
    return 'a tag whose attributes are not each written name="value", with no > in a value';
  }
  if (
    interactionName.test(tag.local) &&
    [...tag.writtenAttributes.values()].some((value) => value.includes(">"))
  ) {
    return "an interaction's tag with a > in a value";
  }
  return undefined;
}

/**
 * The first place a document leaves the plain form the deployed reader's text matchers read as
 * this reader does, or `undefined` where it keeps it. Plain form is every one of:
 *
 * - Every tag in the form the deployed reader's text matchers read ({@link tagOffence}); any other
 *   tag only XML, any white space inside it;
 * - No comment, CDATA section or instruction holding a `<`, and no CDATA section, instruction or
 *   declaration at all in an item's body, its modal feedback or a passage's ({@link withinBodies}):
 *   they are legal XML, and XML reads each whole, but the player's reader ends one at its first `>`
 *   and reads what follows as markup, so the two readers disagree on its extent;
 * - No `style` or `link` element and no attribute whose name starts with `on`, case aside, in an
 *   item's body, its modal feedback or a passage's: QTI 3.0.1's content model holds none, and any
 *   may restyle or script the page so every play control, the stem's and the cards' too, is
 *   hidden;
 * - No text of a body, an item's or a passage's, or of a modal feedback, whose one decode holds
 *   {@link decodedMarkup}, which the player's formula processing (its process-latex.ts, run over
 *   the stem, the cards, the prompts, a numeric entry's inline and the passages it draws) decodes
 *   into live markup: a `&lt;style&gt;` written as text becomes a stylesheet that may hide every
 *   play control;
 * - No element named as a card element followed by `-`, but QTI's own inline choice interaction;
 * - Every card element and every `qti-simple-match-set` inside its own interaction (an associable
 *   choice inside a match set or an associate interaction) and outside feedback, rubric blocks and
 *   templates, no card element inside another and no match set inside another;
 * - At most one interaction of each kind that holds cards or match sets ({@link oneOfAKind});
 * - Each `qti-assessment-stimulus-ref` its `identifier` first, and no identifier referred to twice;
 * - No card's identifier and no catalog's id on two elements, and none written with a `&`.
 *
 * The test, every item and every stimulus is held to it before anything else is read.
 *
 * @param work - The check's work.
 * @param pieces - The document's pieces.
 * @param unread - The passages it reads as no tags, as written.
 * @param kind - The kind of document. The deployed serve writes every attribute value of a stimulus
 *   (and the check holds a test alike) back as HTML, decoded, so none may hold a `<`, `>` or `"`;
 *   in an item, the body's own start tag is held so, as the serve ends it at its first `>`, and
 *   every other tag of the body holds no `"`, which the player, decoding the HTML it is delivered,
 *   would read as a value's end.
 * @returns The first offence, or `undefined`.
 */
function plainForm(
  work: Work,
  pieces: ReadonlyArray<Piece>,
  unread: ReadonlyArray<UnreadPassage>,
  kind: ReadAloudDocument,
): Offence | undefined {
  const valuesShown = kind !== "item";
  for (const passage of unread) {
    count(work, passage.written.length);
    if (passage.written.slice(1).includes("<")) {
      return {
        at: passage.at,
        why: `a comment, CDATA section or instruction holds markup: ${quoted(passage.written)}`,
      };
    }
  }
  const open: Array<string> = [];
  const depth = new Map<string, number>();
  const inside = (local: string): boolean => (depth.get(local) ?? 0) > 0;
  let kept = 0;
  let cards = 0;
  const interactions = new Set<string>();
  const references = new Set<string>();
  const identifiers = new Map<string, number>();
  const ids = new Map<string, number>();
  const keys: Array<readonly ["identifier" | "id", string, string, number]> = [];
  const bodies: Array<readonly [number, number]> = [];
  const candidate: ReadonlySet<Piece> = new Set(candidatePieces(work, pieces));
  let bodyFrom = 0;
  let bodyDepth = 0;
  for (const piece of pieces) {
    count(work, 1);
    if (
      piece.kind !== "text" &&
      (piece.local === "qti-item-body" ||
        piece.local === "qti-stimulus-body" ||
        piece.local === "qti-modal-feedback")
    ) {
      if (piece.kind === "start") {
        if (bodyDepth === 0) {
          bodyFrom = piece.at + piece.written.length;
        }
        bodyDepth += 1;
      } else if (piece.kind === "end") {
        bodyDepth -= 1;
        if (bodyDepth === 0) {
          bodies.push([bodyFrom, piece.at]);
        }
      }
    }
    const cause =
      candidate.has(piece) &&
      (inside("qti-item-body") || inside("qti-stimulus-body") || inside("qti-modal-feedback"))
        ? pageWideCause(work, piece)
        : undefined;
    if (cause !== undefined) {
      return {
        at: piece.at,
        why: `${cause}, which may restyle or script the page so every play control is hidden: ${quoted(piece.written)}`,
      };
    }
    if (piece.kind === "text") {
      continue;
    }
    count(work, piece.written.length);
    const form = tagOffence(piece);
    if (form !== undefined) {
      return { at: piece.at, why: `${form}: ${quoted(piece.written)}` };
    }
    if (piece.kind === "end") {
      const closed = open.pop() ?? "";
      depth.set(closed, (depth.get(closed) ?? 1) - 1);
      kept -= keptElements.has(closed) ? 1 : 0;
      cards -= cardElements.has(closed) ? 1 : 0;
      continue;
    }
    const lower = piece.name.toLowerCase();
    count(work, locatedByPrefix.length);
    const like = prefixLocated.has(piece.name)
      ? undefined
      : locatedByPrefix.find((name) => lower.startsWith(name));
    if (like !== undefined) {
      return {
        at: piece.at,
        why: `an element named like ${like}, which the deployed readers would take for it: ${quoted(piece.written)}`,
      };
    }
    if (
      (valuesShown || piece.local === "qti-item-body") &&
      [...piece.attributes.values()].some((value) => angleInValue.test(value))
    ) {
      return { at: piece.at, why: `${angleWhy}: ${quoted(piece.written)}` };
    }
    if (
      (valuesShown || piece.local === "qti-item-body" || inside("qti-item-body")) &&
      [...piece.attributes.values()].some((value) => quoteInValue.test(value))
    ) {
      return { at: piece.at, why: `${quoteWhy}: ${quoted(piece.written)}` };
    }
    if (
      (inside("qti-item-body") || valuesShown) &&
      [...piece.attributes.values()].some((value) => referenceInValue.test(value))
    ) {
      return {
        at: piece.at,
        why: `an attribute value still holds, once decoded, a reference the player decodes again: ${quoted(piece.written)}`,
      };
    }
    if (
      (piece.local === "qti-feedback-inline" || piece.local === "qti-feedback-block") &&
      (cards > 0 || inside("qti-prompt"))
    ) {
      return {
        at: piece.at,
        why: `a ${piece.local} inside a card or a prompt, which the deployed serve delivers as written and the player shows: ${quoted(piece.written)}`,
      };
    }
    if (formControls.has(piece.local) && (inside("qti-item-body") || inside("qti-stimulus-body"))) {
      return {
        at: piece.at,
        why: `an HTML form control, which QTI's content model does not hold and the player shows: ${quoted(piece.written)}`,
      };
    }
    if (bodyBound(piece.local) && !inside("qti-item-body")) {
      return {
        at: piece.at,
        why: `a ${piece.local} outside the item's body, which the deployed serve reads wherever it stands: ${quoted(piece.written)}`,
      };
    }
    if (piece.local === "qti-prompt" && kept > 0) {
      return {
        at: piece.at,
        why: `a qti-prompt inside feedback, a rubric block or a template, which the deployed serve may take for the item's prompt: ${quoted(piece.written)}`,
      };
    }
    const homes = ownInteractions.get(piece.local);
    if (homes !== undefined) {
      if (
        kept > 0 ||
        cards > 0 ||
        !homes.some(inside) ||
        (piece.local === "qti-simple-match-set" && inside("qti-simple-match-set"))
      ) {
        return {
          at: piece.at,
          why: `a ${piece.local} outside its own interaction (a match's choice outside its sets), or inside feedback, a rubric block, a template, another card or another match set: ${quoted(piece.written)}`,
        };
      }
    }
    if (oneOfAKind.has(piece.local)) {
      if (interactions.has(piece.local)) {
        return { at: piece.at, why: `a second ${piece.local}` };
      }
      interactions.add(piece.local);
    }
    const identifier = piece.attributes.get("identifier");
    if (piece.local === "qti-assessment-stimulus-ref") {
      if (references.has(identifier ?? "")) {
        return { at: piece.at, why: `a second reference to the stimulus "${identifier ?? ""}"` };
      }
      references.add(identifier ?? "");
    }
    const id = piece.attributes.get("id");
    if (identifier !== undefined) {
      identifiers.set(identifier, (identifiers.get(identifier) ?? 0) + 1);
    }
    if (id !== undefined) {
      ids.set(id, (ids.get(id) ?? 0) + 1);
    }
    if (cardElements.has(piece.local) && identifier !== undefined) {
      keys.push([
        "identifier",
        identifier,
        piece.writtenAttributes.get("identifier") ?? "",
        piece.at,
      ]);
    }
    if (piece.local === "qti-catalog" && id !== undefined) {
      keys.push(["id", id, piece.writtenAttributes.get("id") ?? "", piece.at]);
    }
    if (piece.kind === "start") {
      open.push(piece.local);
      depth.set(piece.local, (depth.get(piece.local) ?? 0) + 1);
      kept += keptElements.has(piece.local) ? 1 : 0;
      cards += cardElements.has(piece.local) ? 1 : 0;
    }
  }
  const passage = withinBodies(work, bodies, unread);
  if (passage !== undefined) {
    return {
      at: passage.at,
      why: `a CDATA section, instruction or declaration in a body or a modal feedback, which the player's reader ends at its first > and reads the rest of as markup: ${quoted(passage.written)}`,
    };
  }
  for (const [attribute, value, written, at] of keys) {
    count(work, written.length);
    if (written.includes("&")) {
      return { at, why: `the ${attribute} "${written}" is written with a reference` };
    }
    if (((attribute === "id" ? ids : identifiers).get(value) ?? 0) > 1) {
      return { at, why: `the ${attribute} "${value}" stands on more than one element` };
    }
  }
  return undefined;
}

/**
 * Whether a passage no tag reader reads as tags is a CDATA section, a processing instruction or a
 * declaration: anything but a comment.
 *
 * @param passage - The passage.
 * @returns Whether it is.
 */
const unreadMarkup = (passage: UnreadPassage): boolean =>
  passage.written.startsWith("<?") ||
  (passage.written.startsWith("<!") && !passage.written.startsWith("<!--"));

/**
 * The first CDATA section, instruction or declaration ({@link unreadMarkup}) standing in one of the
 * spans given, or `undefined`.
 *
 * @param work - The check's work.
 * @param spans - The spans, from and to, in order and disjoint.
 * @param unread - The passages, in order.
 * @returns The passage, or `undefined`.
 */
function withinBodies(
  work: Work,
  spans: ReadonlyArray<readonly [number, number]>,
  unread: ReadonlyArray<UnreadPassage>,
): UnreadPassage | undefined {
  let span = 0;
  for (const passage of unread) {
    count(work, 1);
    while ((spans[span]?.[1] ?? Number.POSITIVE_INFINITY) <= passage.at) {
      count(work, 1);
      span += 1;
    }
    const current = spans[span];
    if (current === undefined) {
      return undefined;
    }
    if (passage.at >= current[0] && unreadMarkup(passage)) {
      return passage;
    }
  }
  return undefined;
}

/**
 * The first place a passage shows the candidate more than its body as the check reads it, as an
 * offence, or `undefined`: the deployed serve delivers the whole stimulus and the player keeps the
 * inside of its body, dropping only its catalogs, so a feedback element or a rubric block in a
 * passage is shown, whatever its view, and may tell an answer; and text outside the body and its
 * catalog info is shown with it.
 *
 * @param work - The check's work.
 * @param pieces - The passage's pieces.
 * @returns The offence, or `undefined`.
 */
function passageShown(work: Work, pieces: ReadonlyArray<Piece>): Offence | undefined {
  let body = 0;
  let catalogs = 0;
  for (const piece of pieces) {
    count(work, 1);
    if (piece.kind === "text") {
      count(work, piece.text.length);
      if (body === 0 && catalogs === 0 && holdsText.test(piece.text)) {
        return { at: piece.at, why: `text outside the passage's body: ${quoted(piece.written)}` };
      }
      continue;
    }
    const nest = piece.kind === "start" ? 1 : piece.kind === "end" ? -1 : 0;
    if (piece.local === "qti-stimulus-body") {
      body += nest;
    } else if (piece.local === "qti-catalog-info") {
      catalogs += nest;
    } else if (opens(piece) && keptElements.has(piece.local)) {
      return {
        at: piece.at,
        why: `a ${piece.local} in a passage, which the player shows the candidate: ${quoted(piece.written)}`,
      };
    }
  }
  return undefined;
}

/**
 * The attributes, none of them declared by QTI 3.0.1's schema, whose text the player shows and no
 * recording form carries, from the player renderers' attribute reads, checked exhaustively over the
 * player's source files as reviewed (QuestionContent.tsx and the renderers it routes to, among them
 * InlineChoiceInteraction.tsx, CompositeItem.tsx, MatchInteraction.tsx,
 * AuthoredMatchInteraction.tsx, Histogram.tsx, GraphicGapMatchLines.tsx,
 * GraphicGapMatchQuadrants.tsx, NumberLineLabelledPoints.tsx and the slider's; the player is
 * private, so no lines or commits are cited); the text-rendering ones are these four plus the said
 * ones (`alt`, `alttext`, `data-latex`, `hotspot-label`, an End Attempt's `title`, and the two QTI
 * declares, {@link saidAttributes}: an inline choice interaction's `data-prompt` and a match's
 * `data-first-column-header`): a histogram's `data-x-axis-label` and `data-y-axis-label`
 * (Histogram.tsx), and a graph's or number line's names of its lines and points, `data-line-ids`
 * and `data-point-ids` (GraphicGapMatchLines.tsx, GraphicGapMatchQuadrants.tsx,
 * NumberLineLabelledPoints.tsx). None of the four is in QTI 3.0.1's schema (custom `data-`
 * attributes a vendor may write, implementation guide 2.3.1), so QTI says nothing of how a catalog
 * or a silencing mark governs them; `data-line-labels` and `data-point-labels` are flags those
 * renderers test against `"true"` and `"false"`, not text: a graph's names are drawn when its flag
 * is absent and the ids are present, and skipped only when it is `"false"`; a number line's point
 * names are drawn only when `data-point-labels` is exactly `"true"`. A graph's or number line's
 * line and point names are refused whatever that flag (`data-line-labels` for `data-line-ids`,
 * `data-point-labels` for `data-point-ids`) says, even where the renderer would not draw them, a
 * deliberate over-refusal. The check derives no said part from an attribute QTI does not declare,
 * so no take covers their words. The list applies on any element, an over-refusal by design, and
 * silencing does not exempt it, as the player's renderer draws the attribute's text outside the
 * said text a silencing mark governs.
 */
const shownAttributes = [
  "data-x-axis-label",
  "data-y-axis-label",
  "data-line-ids",
  "data-point-ids",
] as const;

/**
 * An item's pieces with every rubric block whose `view` does not name the candidate cut out, with
 * all it holds, as plate's model and body-flow's shown body cut it (`namesCandidate`): no
 * candidate is shown such a block, so nothing in it refuses the item. The document is
 * well-formed, so each such block's end tag is the one that closes it; a block that writes no
 * `view` is shown to no view, as body-flow reads it.
 *
 * @param work - The check's work.
 * @param pieces - The item's pieces.
 * @returns The pieces any candidate may be shown, in order.
 */
function candidatePieces(work: Work, pieces: ReadonlyArray<Piece>): ReadonlyArray<Piece> {
  const kept: Array<Piece> = [];
  let hidden = 0;
  for (const piece of pieces) {
    count(work, 1);
    const rubric = piece.kind !== "text" && piece.local === "qti-rubric-block";
    if (hidden > 0) {
      hidden += rubric ? (piece.kind === "start" ? 1 : piece.kind === "end" ? -1 : 0) : 0;
    } else if (
      rubric &&
      piece.kind !== "end" &&
      !namesCandidate(piece.attributes.get("view") ?? "")
    ) {
      hidden = piece.kind === "start" ? 1 : 0;
    } else {
      kept.push(piece);
    }
  }
  return kept;
}

/**
 * The first tag of an item carrying one of {@link shownAttributes} with a non-empty value, as an
 * offence, or `undefined`.
 *
 * @param work - The check's work.
 * @param pieces - The item's pieces.
 * @returns The offence, or `undefined`.
 */
function shownAttribute(work: Work, pieces: ReadonlyArray<Piece>): Offence | undefined {
  for (const piece of pieces) {
    count(work, 1);
    const shown = opens(piece)
      ? shownAttributes.find((name) => (piece.attributes.get(name) ?? "") !== "")
      : undefined;
    if (opens(piece) && shown !== undefined) {
      return {
        at: piece.at,
        why: `the player shows this attribute's text (${shown}), which QTI 3.0.1 does not declare, so no spoken card carries it and no data-qti-suppress-tts mark silences it; remove ${shown} and write its words in the content, where a recorded part says them: ${quoted(piece.written)}`,
      };
    }
  }
  return undefined;
}

/**
 * The refusal of a document not in plain form ({@link plainForm}), naming the first place it
 * leaves it.
 *
 * @param of - The kind of document.
 * @param document - Its identifier.
 * @param offence - Where and how.
 * @returns The refusal.
 */
const ambiguousRefusal = (
  of: ReadAloudDocument,
  document: string,
  offence: Offence,
): ReadAloudRefusal => ({
  code: "form-ambiguous",
  document,
  of,
  where: `offset ${String(offence.at)}`,
  why: `the player's reader may read its markup apart from this one: ${offence.why}`,
});

/**
 * The first tag of a document writing a `data-ssml` attribute, its name in any case as the player's
 * HTML reading reads it, whatever its value and whether silenced or not, or `undefined`. QTI's
 * `data-ssml` is pronunciation guidance for a computer voice (implementation guide 5.2.1.8); no
 * computer voices a document's text, a recorded spoken card carrying each said part's speech, so
 * it is speech dialect, refused by name before any rule of form reads its value (reading
 * `baked-audio-only`).
 *
 * @param work - The check's work.
 * @param pieces - The document's pieces.
 * @returns The offence, or `undefined`.
 */
function ssmlWritten(work: Work, pieces: ReadonlyArray<Piece>): Offence | undefined {
  for (const piece of pieces) {
    count(work, 1);
    if (!opens(piece)) {
      continue;
    }
    count(work, piece.attributes.size);
    if ([...piece.attributes.keys()].some((name) => name.toLowerCase() === "data-ssml")) {
      return {
        at: piece.at,
        why: `data-ssml: the document writes data-ssml, pronunciation guidance for a computer voice, which no player here uses; remove data-ssml; the recorded card carries the speech: ${quoted(piece.written)}`,
      };
    }
  }
  return undefined;
}

/**
 * The refusal of a document writing `data-ssml` ({@link ssmlWritten}), at its first such tag.
 *
 * @param of - The kind of document.
 * @param document - Its identifier.
 * @param offence - Where and how.
 * @returns The refusal.
 */
const ssmlRefusal = (
  of: ReadAloudDocument,
  document: string,
  offence: Offence,
): ReadAloudRefusal => ({
  code: "data-ssml-written",
  document,
  of,
  where: `offset ${String(offence.at)}`,
  why: offence.why,
});

/**
 * A part of an item that is not its stem: a card element, a labelled element or a label, how a
 * refusal names it, and what the player does with it.
 */
interface Part {
  /**
   * What a refusal calls it: its element's name without prefix, a label's followed by `label`.
   */
  readonly what: string;
  /**
   * Where a refusal places it: its identifier (an End Attempt's response identifier), a label's
   * catalog id, or its element's name where it has none.
   */
  readonly where: string;
  /**
   * The catalog its `data-catalog-idref` names, or `undefined`.
   */
  readonly catalog: string | undefined;
  /**
   * Why the player plays no recording for it whatever its catalog holds, or `undefined`.
   */
  readonly unplayable: string | undefined;
  /**
   * The form its tag is written in that the player does not read, or `undefined`.
   */
  readonly form: string | undefined;
  /**
   * Whether it is a label, whose words are never those of an interaction inside it.
   */
  readonly label: boolean;
}

/**
 * The kinds of said part whose recording a host's player may play: an item's stem; each kind of
 * card element, an associable choice's by the interaction it stands in (a match's, in either of
 * its sets, or an associate interaction's); each kind of label, by where it stands (outside every
 * interaction and prompt, in a gap match's content, or anywhere else); and a passage's title and
 * content.
 */
export const partKinds = [
  "stem",
  "simple-choice",
  "inline-choice",
  "gap-text",
  "associable-choice",
  "associate-choice",
  "body-label",
  "gap-label",
  "interaction-label",
  "passage-title",
  "passage-content",
] as const;

/**
 * One of {@link partKinds}.
 */
export type PartKind = (typeof partKinds)[number];

/**
 * Each card element's kind: an associable choice's is a match's, and {@link partKindsIn} takes an
 * associate interaction's apart.
 */
const cardKindOf: ReadonlyMap<string, PartKind> = new Map<string, PartKind>([
  ["qti-simple-choice", "simple-choice"],
  ["qti-inline-choice", "inline-choice"],
  ["qti-gap-text", "gap-text"],
  ["qti-simple-associable-choice", "associable-choice"],
]);

/**
 * The kinds of label.
 */
const labelKinds: ReadonlySet<PartKind> = new Set<PartKind>([
  "body-label",
  "gap-label",
  "interaction-label",
]);

/**
 * A card element's or a label's kind, why the player draws no play control for it, and whether it
 * stands under a `data-qti-suppress-tts` mark.
 */
interface Kinded {
  /**
   * Its kind.
   */
  readonly kind: PartKind;
  /**
   * Why the player draws no play control for it, or may hide the one it draws, whatever its
   * catalog holds, or `undefined` where it draws one ({@link partKindsIn}). A card element's is
   * `undefined`: the player stands a card's play control beside the card, reading the card's own
   * tag alone.
   */
  readonly unplayable: string | undefined;
  /**
   * Whether it is a label that carries a `data-qti-suppress-tts` mark of any tokens, or stands
   * inside an element of the walk that carries one, the attribute's name in any case: the player
   * draws no play control inside such a mark. A card element is never marked so.
   */
  readonly marked: boolean;
}

/**
 * An element open in the walk of {@link partKindsIn}, its own tag counted: its name, the interaction
 * it stands in nearest, the interaction or prompt it stands in nearest, whether it stands in a card
 * element or under a `data-qti-suppress-tts` mark, why the player draws no play control inside it,
 * whether it stands in its place in a table, and why a gap match's player anchors no play control
 * inside it.
 */
interface Around {
  /**
   * Its element's name without prefix, in lower case as the player's HTML reading names it, or `""`
   * where nothing is open.
   */
  readonly local: string;
  /**
   * The name of the interaction it stands in nearest, or `""`.
   */
  readonly interaction: string;
  /**
   * The name of the interaction or prompt it stands in nearest, or `""`.
   */
  readonly region: string;
  /**
   * Whether it stands in a card element.
   */
  readonly card: boolean;
  /**
   * Whether it stands under a `data-qti-suppress-tts` mark, of any tokens.
   */
  readonly marked: boolean;
  /**
   * Why the player draws no play control inside it, or may hide one, or `undefined`: it, or an
   * element it stands in, is not one the player draws a play control inside ({@link holdsControls})
   * or carries one of the {@link hidingAttributes}.
   */
  readonly undrawn: string | undefined;
  /**
   * Whether it is a table, or a table's part standing in its place in a table ({@link
   * tableParents}).
   */
  readonly tabled: boolean;
  /**
   * Why a gap match's player anchors no play control inside it, or `undefined`: it, or an element
   * it stands in, carries a gap placeholder's class or a gap wrapper's id.
   */
  readonly gap: string | undefined;
}

/**
 * Where nothing of a body is open.
 */
const outside: Around = Object.freeze({
  card: false,
  gap: undefined,
  interaction: "",
  local: "",
  marked: false,
  region: "",
  tabled: false,
  undrawn: undefined,
});

/**
 * The HTML elements the player draws a label's play control inside and shows it in, the control
 * standing as the last child of the element that names the catalog (the player's
 * SpokenControls.tsx): elements whose content every HTML reading keeps and lays out as text. The
 * player draws no label's play control on any other element (an `img`, a `math` or `svg`, an
 * `object` or `video`, an `a`, a `qti-gap`, an interaction itself).
 */
const controlHosts: ReadonlySet<string> = new Set([
  "abbr",
  "acronym",
  "address",
  "article",
  "aside",
  "b",
  "bdi",
  "bdo",
  "big",
  "blockquote",
  "caption",
  "cite",
  "code",
  "dd",
  "del",
  "dfn",
  "div",
  "dt",
  "em",
  "figcaption",
  "figure",
  "footer",
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "header",
  "i",
  "ins",
  "kbd",
  "label",
  "li",
  "mark",
  "nav",
  "p",
  "pre",
  "q",
  "s",
  "samp",
  "section",
  "small",
  "span",
  "strong",
  "sub",
  "sup",
  "td",
  "th",
  "tt",
  "u",
  "var",
]);

/**
 * The elements the player draws no label's play control on but draws one inside, on a
 * {@link controlHosts} element standing in them: a table, its row groups and rows, a list, and a
 * prompt (an interaction too, {@link holdsControls}).
 */
const controlHolders: ReadonlySet<string> = new Set([
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "ul",
  "ol",
  "dl",
  "qti-prompt",
]);

/**
 * Whether the player draws a label's play control inside an element: a {@link controlHosts} or
 * {@link controlHolders} element, or an interaction.
 *
 * @param name - Its element's name without prefix, as written.
 * @param local - That name in lower case.
 * @returns Whether it does.
 */
const holdsControls = (name: string, local: string): boolean =>
  controlHosts.has(local) || controlHolders.has(local) || interactionName.test(name);

/**
 * The elements whose tag an HTML reading keeps only in their place in a table, each with the
 * elements it keeps it inside: a caption and a row group inside a table, a row inside a table or a
 * row group, a cell inside a row, each of those in its place too. Anywhere else the reading drops
 * the tag, its attributes with it, and keeps its content.
 */
const tableParents: ReadonlyMap<string, ReadonlyArray<string>> = new Map([
  ["caption", ["table"]],
  ["thead", ["table"]],
  ["tbody", ["table"]],
  ["tfoot", ["table"]],
  ["tr", ["table", "thead", "tbody", "tfoot"]],
  ["td", ["tr"]],
  ["th", ["tr"]],
]);

/**
 * The attributes, by name in lower case as the player's HTML reading names them, on a label or on
 * an element it stands in, under which the player draws no label's play control or may hide the
 * one it draws: the slot a body flow holds an interaction's place with (the player's
 * SpokenControls.tsx passes over it), `inert`, `contenteditable`, `style`, `hidden` and `popover`.
 */
const hidingAttributes: ReadonlySet<string> = new Set([
  "data-body-flow-slot",
  "inert",
  "contenteditable",
  "style",
  "hidden",
  "popover",
]);

/**
 * The classes of QTI 3.0.1's shared vocabulary that place an Order's choices container beside its
 * targets (1.2.9.3): the player draws them ({@link drawnClasses}), and route.ts routes an Order
 * whose class names one to its choices and targets board.
 */
export const choicesPositions: ReadonlySet<string> = new Set([
  "qti-choices-top",
  "qti-choices-bottom",
  "qti-choices-left",
  "qti-choices-right",
]);

/**
 * The classes of QTI 3.0.1's shared vocabulary (Standardized Shared Vocabulary and CSS Classes,
 * section 1: its general purpose classes, 1.1, and every interaction's, 1.2) that hide no content,
 * so a label carrying one, or standing in an element carrying one, keeps the play control the
 * player draws as its last child in sight. Each lays content out or dresses it and nothing more:
 * alignment, vertical alignment, full width and indents (1.1.4); underline and italics (1.1.2);
 * the layout grid's row, columns and offsets (1.1.3), and inline-block display (1.1.3.4); vertical
 * writing, floats and text orientation (1.1.5); borders and a well (1.1.6.2); list styles (1.1.7);
 * keyword emphasis (1.1.1.1); a choice's labels, their suffixes, its orientation, its stacking and
 * its input control hidden, which hides the radio or checkbox and never the choice's content
 * (1.2.1); an input's width (1.2.2.1, 1.2.4.3, 1.2.7.1); an extended text's height in lines and its
 * counter (1.2.3); an interaction's choices position (1.2.4.1, 1.2.8.1, 1.2.9.3, 1.2.10.1) and a
 * gap's placement; hotspot selection theming (1.2.5.1, 1.2.10.3); a hot text's input control
 * hidden and its unselected choices shown with no indication (1.2.6.1, 1.2.6.3: "no visual
 * indication of the unselected choices", the selection indicator alone); and a tabular match
 * (1.2.8.2), which lays the match out as a table. Every rule on the layout grid's classes, in the
 * player's stylesheets (item-body-flow.css, order-slots.css) and plate's (theme.css), sets only
 * `display: flex` and its wrap and gap on a row, a column's flex basis, width or
 * `max-inline-size`, and an offset's `margin-left` or `margin-inline-start`: none sets an
 * `overflow`, a height, a `clip`, a position or a `display` that hides. The suite walks every
 * class section 1 names and holds each to this list or to {@link hidingClasses}. It holds
 * `qti-align-justify` too, which section 1 does not name, as justified text hides nothing.
 *
 * @see https://www.imsglobal.org/spec/qti/v3p0/vocab
 */
const vocabularyDrawn: ReadonlyArray<string> = [
  "qti-align-left",
  "qti-align-center",
  "qti-align-right",
  "qti-align-justify",
  "qti-valign-top",
  "qti-valign-middle",
  "qti-valign-baseline",
  "qti-valign-bottom",
  "qti-fullwidth",
  ...Array.from({ length: 8 }, (_, n) => `qti-text-indent-${String(n + 1)}`),
  "qti-underline",
  "qti-italic",
  "qti-bordered",
  "qti-well",
  "qti-keyword-emphasis",
  "qti-layout-row",
  ...Array.from({ length: 12 }, (_, n) => `qti-layout-col${String(n + 1)}`),
  ...Array.from({ length: 12 }, (_, n) => `qti-layout-offset${String(n + 1)}`),
  "qti-display-inline-block",
  "qti-writing-mode-vertical-lr",
  "qti-writing-mode-vertical-rl",
  "qti-writing-mode-vertical-tb",
  "qti-writing-orientation-vertical-lr",
  "qti-writing-orientation-vertical-rl",
  "qti-text-orientation-upright",
  "qti-text-combine-upright-all",
  "qti-float-left",
  "qti-float-right",
  "qti-float-none",
  "qti-float-clear-left",
  "qti-float-clear-right",
  "qti-float-clear-both",
  "qti-float-clearfix",
  ...[
    "arabic-indic",
    "armenian",
    "bengali",
    "cambodian",
    "circle",
    "cjk-earthly-branch",
    "cjk-heavenly-stem",
    "cjk-ideographic",
    "decimal",
    "decimal-leading-zero",
    "devanagari",
    "disc",
    "georgian",
    "gujarati",
    "gurmukhi",
    "hebrew",
    "hiragana",
    "hiragana-iroha",
    "kannada",
    "katakana",
    "katakana-iroha",
    "khmer",
    "korean-hangul-formal",
    "korean-hanja-formal",
    "korean-hanja-informal",
    "lao",
    "lower-alpha",
    "lower-armenian",
    "lower-greek",
    "lower-latin",
    "lower-roman",
    "malayalam",
    "mongolian",
    "myanmar",
    "none",
    "oriya",
    "persian",
    "simp-chinese-formal",
    "simp-chinese-informal",
    "square",
    "telugu",
    "thai",
    "tibetan",
    "trad-chinese-formal",
    "trad-chinese-informal",
    "upper-alpha",
    "upper-armenian",
    "upper-latin",
    "upper-roman",
  ].map((style) => `qti-list-style-type-${style}`),
  "qti-labels-none",
  "qti-labels-decimal",
  "qti-labels-lower-alpha",
  "qti-labels-upper-alpha",
  "qti-labels-cjk-ideographic",
  "qti-labels-suffix-none",
  "qti-labels-suffix-period",
  "qti-labels-suffix-parenthesis",
  "qti-orientation-horizontal",
  "qti-orientation-vertical",
  ...Array.from({ length: 5 }, (_, n) => `qti-choices-stacking-${String(n + 1)}`),
  "qti-input-control-hidden",
  ...[1, 2, 3, 4, 6, 10, 15, 20, 25, 30, 35, 40, 45, 50, 72].map(
    (width) => `qti-input-width-${String(width)}`,
  ),
  "qti-height-lines-3",
  "qti-height-lines-6",
  "qti-height-lines-15",
  "qti-counter-up",
  "qti-counter-down",
  ...choicesPositions,
  "qti-gap-placement",
  "qti-selections-light",
  "qti-selections-dark",
  "qti-unselected-hidden",
  "qti-match-tabular",
];

/**
 * The classes of QTI 3.0.1's shared vocabulary, section 1, that hide content, each with what it
 * hides: under any of them the play control the player draws as a label's last child may be out of
 * sight while it is said, so a label carrying one, or standing in an element carrying one, is
 * unplayable.
 */
const hidingClasses: ReadonlyMap<string, string> = new Map([
  ["qti-hidden", "hides its element and all it holds (1.1.6.1, display: none)"],
  [
    "qti-visually-hidden",
    "hides its element from sight, clipping it to one pixel, for assistive technology alone (1.1.1.2, 1.1.6.1)",
  ],
  [
    "qti-header-hidden",
    "hides a tabular match's header row, and the second set's choices it holds (1.2.8.2)",
  ],
]);

/**
 * The class tokens a label, or an element it stands in, may carry and keep its play control
 * drawn: QTI 3.0.1's shared vocabulary classes that hide no content ({@link vocabularyDrawn}),
 * and Alpha's open number line (`alpha-open-number-line`, Alpha's vocabulary,
 * `#plate/alpha/vocabulary.ts`), which the player draws only on a Gap Match of the number line
 * form, its paragraph's first and last elements the labels of the line's ends, each laid out with
 * its play control after its words in the room the line keeps under it (gap-match-layouts.css, the
 * end labels), and which names no rule anywhere else. Any other token may name a rule of the
 * player's own stylesheets (its utility classes, `truncate`, `overflow-hidden`, `h-6` among them)
 * that clips the play control the player appends as the label's last child while the words still
 * show, so it refuses the label, and so do the vocabulary's {@link hidingClasses}.
 */
const drawnClasses: ReadonlySet<string> = new Set([...vocabularyDrawn, "alpha-open-number-line"]);

/**
 * The attributes, by name in lower case, a label or an element it stands in may carry, beside its
 * `class` ({@link drawnClasses}), its catalog, its mark and those that hide it
 * ({@link hidingAttributes}), and keep its play control drawn: QTI 3.0.1's XHTML attributes of
 * text, lists and tables (`id`, `lang`, `xml:lang`, `dir`, `title`, a list's and a cell's), a
 * medium's, and a namespace's, which no rule of the player's or plate's stylesheets keys on; and
 * `data-latex`, the formula qti-pie reads. On a QTI element (`qti-…`) every attribute but a `data-`
 * one is QTI's own and may stand. Any other attribute, every other `data-` one above all
 * (`data-slot`, which plate's own stylesheet keys a clipping overlay on, and the player's
 * page-wide `data-choice-*`), `aria-` or `role`, may name a rule that clips the control the player
 * appends while the words still show, so it refuses the label.
 */
const drawnAttributes: ReadonlySet<string> = new Set([
  "id",
  "lang",
  "xml:lang",
  "dir",
  "title",
  "cite",
  "datetime",
  "start",
  "type",
  "value",
  "abbr",
  "align",
  "valign",
  "border",
  "cellpadding",
  "cellspacing",
  "colspan",
  "rowspan",
  "headers",
  "scope",
  "span",
  "summary",
  "width",
  "height",
  "alt",
  "src",
  "href",
  "data",
  "alttext",
  "xmlns",
  "data-latex",
]);

/**
 * Whether an attribute, by its name in lower case, on an element keeps a label's play control
 * drawn: one {@link partKindsIn} reads apart (a class, a catalog, a mark, a hiding attribute), one
 * of the {@link drawnAttributes}, a namespace's (`xmlns:…`), or any but a `data-` one on a QTI
 * element.
 *
 * @param name - The attribute's name, in lower case.
 * @param local - The element's name, in lower case.
 * @returns Whether it does.
 */
const drawnAttribute = (name: string, local: string): boolean =>
  name === "class" ||
  name === "data-catalog-idref" ||
  name === "data-qti-suppress-tts" ||
  hidingAttributes.has(name) ||
  drawnAttributes.has(name) ||
  name.startsWith("xmlns:") ||
  (local.startsWith("qti-") && !name.startsWith("data-"));

/**
 * HTML's void elements, whose empty-element tag an HTML reading closes as XML does; it reads that
 * of any other element as a start tag alone.
 */
const htmlVoid: ReadonlySet<string> = new Set([
  "area",
  "base",
  "br",
  "col",
  "embed",
  "hr",
  "img",
  "input",
  "link",
  "meta",
  "source",
  "track",
  "wbr",
]);

/**
 * The gap match interaction's element name.
 */
const gapMatch = "qti-gap-match-interaction";

/**
 * A label's kind, by where it stands: `interaction-label` where it is itself an interaction, else
 * by the interaction or prompt it stands in nearest: `body-label` where none, `gap-label` where a
 * gap match interaction, `interaction-label` where any other.
 *
 * @param local - Its element's name without prefix.
 * @param region - The name of the interaction or prompt it stands in nearest, or `""`.
 * @returns Its kind.
 */
const labelKindOf = (local: string, region: string): PartKind =>
  interactionName.test(local) || (region !== "" && region !== gapMatch)
    ? "interaction-label"
    : region === ""
      ? "body-label"
      : "gap-label";

/**
 * The start of a tag or of a markup declaration in text as one decode of its character references
 * reads it: a `<` before an ASCII letter, `/`, `!` or `?`. A text piece's text is its written text
 * decoded once by the one reader (XML's five named references and every numeric one, decimal or
 * hexadecimal, with leading zeros or none), which is how the player's formula processing (its
 * process-latex.ts) and the deployed serve's gap match reader decode it before reading what it
 * yields as markup: `&lt;style&gt;`, `&#60;style&#62;`, `&#x3C;style&#x3E;` and `&#0060;` alike.
 */
const decodedMarkup = regex("<[A-Za-z/!?]");

/**
 * A written reference that one decode makes the start of a tag or of a markup declaration, for a
 * passage no reader decodes (a comment's): `&lt;`, or `<` written as a decimal or hexadecimal
 * reference with leading zeros or none, case aside, before an ASCII letter, `/`, `!` or `?`.
 */
const writtenMarkup = regex("&(?:lt|#0*60|#x0*3c);[A-Za-z/!?]", "i");

/**
 * What a tag's attributes, each by its name in lower case as the player's HTML reading names it,
 * bear on the play control of a label it is or stands in.
 */
interface Bearing {
  /**
   * The first of its attributes that is one of the {@link hidingAttributes}, by its name in lower
   * case, or `undefined`.
   */
  readonly hiding: string | undefined;
  /**
   * The first token of its `class` that is not one of the {@link drawnClasses}, or `undefined`.
   */
  readonly classed: string | undefined;
  /**
   * The first of its attributes that keeps no label's play control drawn
   * ({@link drawnAttribute}), by its name in lower case, or `undefined`.
   */
  readonly foreign: string | undefined;
  /**
   * Whether it carries a `data-qti-suppress-tts` mark.
   */
  readonly marks: boolean;
  /**
   * Whether it carries a `data-latex` formula.
   */
  readonly latex: boolean;
  /**
   * Whether it carries a class holding `gap-placeholder` or an id starting `gap-wrapper-`, case
   * aside, inside which the player's authored gap match anchors no play control.
   */
  readonly placeholder: boolean;
}

/**
 * What a tag's attributes bear on the play control of a label it is or stands in.
 *
 * @param work - The check's work.
 * @param tag - The tag.
 * @returns Its bearing.
 */
function bearingOf(work: Work, tag: TagPiece): Bearing {
  let hiding: string | undefined;
  let classed: string | undefined;
  let foreign: string | undefined;
  const local = tag.local.toLowerCase();
  let marks = false;
  let latex = false;
  let placeholder = false;
  for (const [name, value] of tag.attributes) {
    count(work, name.length);
    const lower = name.toLowerCase();
    if (hiding === undefined && hidingAttributes.has(lower)) {
      hiding = lower;
    }
    foreign ??= drawnAttribute(lower, local) ? undefined : lower;
    marks ||= lower === "data-qti-suppress-tts";
    latex ||= lower === "data-latex";
    if (lower === "class" || lower === "id") {
      count(work, value.length);
      classed ??=
        lower === "class"
          ? value.split(separators).find((token) => token !== "" && !drawnClasses.has(token))
          : undefined;
      const folded = value.toLowerCase();
      placeholder ||=
        lower === "class" ? folded.includes("gap-placeholder") : folded.startsWith("gap-wrapper-");
    }
  }
  return { classed, foreign, hiding, latex, marks, placeholder };
}

/**
 * Why a label of an element the player draws no label's play control on is unplayable.
 *
 * @param local - Its element's name, in lower case.
 * @returns Why.
 */
const hostWhy = (local: string): string =>
  `the player draws a label's play control inside its element, and draws none inside an element named ${local}`;

/**
 * Why a label standing inside an element the player draws no play control inside is unplayable.
 *
 * @param local - That element's name, in lower case.
 * @returns Why.
 */
const insideWhy = (local: string): string =>
  `it stands inside an element named ${local}, inside which the player draws no play control`;

/**
 * Why a label of a table's part standing outside its place in a table is unplayable.
 *
 * @param local - Its element's name, in lower case.
 * @returns Why.
 */
const placementWhy = (local: string): string =>
  `the player's HTML reading drops a ${local} tag standing outside its place in a table, and the catalog it names with it`;

/**
 * Why a label carrying, or standing inside an element carrying, one of the
 * {@link hidingAttributes} is unplayable.
 *
 * @param name - The attribute's name, in lower case.
 * @returns Why.
 */
const hidingWhy = (name: string): string =>
  `it carries, or stands inside an element carrying, the attribute ${name}, under which the player draws no play control or may hide it`;

/**
 * Why a label carrying, or standing inside an element carrying, a class token outside the
 * {@link drawnClasses} is unplayable.
 *
 * @param token - The token.
 * @returns Why.
 */
const classWhy = (token: string): string => {
  const hides = hidingClasses.get(token);
  return hides === undefined
    ? `it carries, or stands inside an element carrying, the class ${token}, which is not one of QTI's shared vocabulary classes that leave the play control the player draws in sight`
    : `it carries, or stands inside an element carrying, the class ${token}, which ${hides}, the play control the player draws with it`;
};

/**
 * Why a label carrying, or standing inside an element carrying, an attribute that keeps no play
 * control drawn ({@link drawnAttribute}) is unplayable.
 *
 * @param name - The attribute's name, in lower case.
 * @returns Why.
 */
const attributeWhy = (name: string): string =>
  `it carries, or stands inside an element carrying, the attribute ${name}, which is not one of the attributes that leave the play control the player draws in sight`;

/**
 * Why a label standing after a `plaintext` element is unplayable.
 */
const plaintextWhy =
  "it stands after a plaintext element, after which the player's HTML reading reads every tag as text";

/**
 * Why a label of fragments holding a `style` or `link` element, an attribute whose name starts
 * with `on`, or text whose one decode holds markup is unplayable, as {@link saidPartsIn} reads
 * them. In an item or a passage, {@link plainForm} refuses all of these whole, before any label is
 * read, as they may hide the stem's and the cards' play controls too.
 */
const styledWhy =
  "the markup it stands in holds a style or link element, an attribute whose name starts with on, text the player's formula processing decodes into markup, or a CDATA section, instruction or declaration, which may hide the play control the player draws";

/**
 * Why a said label under a `data-qti-suppress-tts` mark is unplayable.
 */
const markedWhy =
  "the player draws no play control for a label carrying, or standing inside an element carrying, a data-qti-suppress-tts mark";

/**
 * Why a label that is a `span` with a `data-latex` formula is unplayable: the player's gap match
 * renderers and its numeric entry's inline blocks (the player's gap-markup.ts and process-latex.ts)
 * replace an empty such span by its formula, its tag and the catalog it names with it, and the
 * check holds every such label alike, wherever it stands.
 */
const latexWhy =
  "it is a span with a data-latex formula, which the player may draw as a formula in its place, the catalog it names gone with its tag";

/**
 * Why a gap label carrying, or standing inside an element carrying, a gap placeholder's class or a
 * gap wrapper's id is unplayable.
 */
const placeholderWhy =
  "it carries, or stands inside an element carrying, a gap-placeholder class or a gap-wrapper- id, inside which the player anchors no play control";

/**
 * Why every gap label of a gap match whose content holds a math gap slot is unplayable.
 */
const gapSlotWhy =
  "the gap match's content holds a math gap slot (a data-latex holding gapslot), whose expansion by the player may swallow the markup after it";

/**
 * Why every gap label of a gap match whose content holds a `div` with a `data-gap-id` is
 * unplayable.
 */
const boardWhy =
  "the gap match's content holds a div with a data-gap-id, for which the player may draw an image board in place of that content";

/**
 * The markup the player reads as raw HTML, as a refusal names it: a gap match's content, or a body
 * flow's `inline`, which the player's NumericEntry.tsx draws.
 */
type RawPlace = "the gap match's content" | "the body flow's inline it stands in";

/**
 * Why every label of raw HTML holding a non-void element's empty-element tag is unplayable.
 *
 * @param place - The raw HTML.
 * @returns Why.
 */
const unclosedWhy = (place: RawPlace): string =>
  `${place} holds an element HTML holds not void written as one empty-element tag, which the player's HTML reading leaves open over the markup after it`;

/**
 * Why every label of raw HTML holding a reference the deployed serve or the player decodes into
 * markup is unplayable.
 *
 * @param place - The raw HTML.
 * @returns Why.
 */
const decodedWhy = (place: RawPlace): string =>
  `${place} holds a reference the deployed serve decodes into markup: a &lt; before a tag's name, or a &#39; or &quot; in a tag`;

/**
 * Why every label of raw HTML holding a comment, CDATA section or instruction the player's HTML
 * reading may read as markup is unplayable.
 *
 * @param place - The raw HTML.
 * @returns Why.
 */
const unreadWhy = (place: RawPlace): string =>
  `${place} holds a comment, CDATA section or instruction the player's HTML reading may read as markup`;

/**
 * Why a label that is a paragraph in a body flow's `inline` is unplayable.
 */
const inlineParagraphWhy =
  "it is a paragraph in the body flow's inline, which the player's NumericEntry.tsx may redraw as a span beside a box without the catalog it names";

/**
 * Why the player draws no label's play control on an element, or `undefined` where it draws one:
 * it is not one of the {@link controlHosts}, or is a table's part standing outside its place in a
 * table.
 *
 * @param local - Its element's name, in lower case.
 * @param placed - Whether it stands in its place in a table, or is a table.
 * @returns Why, or `undefined`.
 */
const hostingWhy = (local: string, placed: boolean): string | undefined =>
  !controlHosts.has(local)
    ? hostWhy(local)
    : tableParents.has(local) && !placed
      ? placementWhy(local)
      : undefined;

/**
 * Why the play control of every label of a walk may be hidden, or `undefined`: a piece of the walk
 * holds a page-wide cause ({@link pageWideCause}), or a passage of it is a CDATA section,
 * instruction or declaration ({@link unreadMarkup}). It decides the labels of {@link saidPartsIn}'s
 * fragments; an item or a passage holding any of these is refused whole by {@link plainForm}
 * first, by the same predicates.
 *
 * @param work - The check's work.
 * @param walked - The walk's pieces.
 * @param unread - The passages among them no tag reader reads as tags.
 * @returns Why, or `undefined`.
 */
function restyled(
  work: Work,
  walked: ReadonlyArray<Piece>,
  unread: ReadonlyArray<UnreadPassage>,
): string | undefined {
  for (const piece of walked) {
    count(work, 1);
    if (pageWideCause(work, piece) !== undefined) {
      return styledWhy;
    }
  }
  return unread.some(unreadMarkup) ? styledWhy : undefined;
}

/**
 * What in a piece may restyle or script the whole page the player draws, so every play control on
 * it is hidden, the stem's and the cards' with the labels', in words, or `undefined`: a `style` or
 * `link` element, an attribute whose name starts with `on` (case aside: QTI 3.0.1's content model
 * holds none of these), or text whose one decode holds {@link decodedMarkup}, which the player's
 * formula processing reads as markup. It is the one predicate {@link plainForm} refuses a document
 * by and {@link restyled} refuses the labels of {@link saidPartsIn}'s fragments by; a CDATA
 * section, instruction or declaration ({@link unreadMarkup}) is the other page-wide cause, held by
 * both alike.
 *
 * @param work - The check's work.
 * @param piece - The piece.
 * @returns What, or `undefined`.
 */
function pageWideCause(work: Work, piece: Piece): string | undefined {
  if (piece.kind === "text") {
    count(work, piece.text.length);
    return decodedMarkup.test(piece.text)
      ? "text holding a reference the player's formula processing decodes into markup"
      : undefined;
  }
  if (piece.kind === "end") {
    return undefined;
  }
  count(work, piece.local.length);
  const local = piece.local.toLowerCase();
  if (local === "style" || local === "link") {
    return `a ${local} element, which QTI's content model does not hold`;
  }
  for (const name of piece.attributes.keys()) {
    count(work, name.length);
    if (name.toLowerCase().startsWith("on")) {
      return `a ${name} attribute, which QTI's content model does not hold`;
    }
  }
  return undefined;
}

/**
 * Whether an empty-element tag of raw HTML is one the player replaces whole before its HTML
 * reading: a `qti-gap` with an identifier (its gap renderers), a `qti-text-entry-interaction` (its
 * NumericEntry.tsx), or a `span` whose class holds `input__math` and that carries a `data-latex`
 * formula (both), each written with every name in lower case.
 *
 * @param tag - The tag.
 * @returns Whether it is.
 */
const replacedWhole = (tag: TagPiece): boolean =>
  [...tag.attributes.keys()].every((name) => name === name.toLowerCase()) &&
  ((tag.name === "qti-gap" && holdsText.test(tag.attributes.get("identifier") ?? "")) ||
    tag.name === "qti-text-entry-interaction" ||
    (tag.name === "span" &&
      (tag.attributes.get("class") ?? "").split(separators).includes("input__math") &&
      tag.attributes.has("data-latex")));

/**
 * Why a piece of raw HTML keeps the player from drawing the play control of every label in it as
 * this check reads them, or `undefined`: an empty-element tag of an element HTML holds not void
 * that the player does not replace whole ({@link replacedWhole}), and, where the deployed serve or
 * the player still decodes its references, a tag holding a `&#39;` or `&quot;`. Text whose one
 * decode holds {@link decodedMarkup} is refused before it, whole, by {@link plainForm} in an item
 * and by {@link restyled} in {@link saidPartsIn}'s fragments. Names are read in lower case.
 *
 * @param work - The check's work.
 * @param piece - The piece.
 * @param decodes - Whether its references are still decoded.
 * @param place - The raw HTML, as a refusal names it.
 * @returns Why, or `undefined`.
 */
function rawPieceWhy(
  work: Work,
  piece: Piece,
  decodes: boolean,
  place: RawPlace,
): string | undefined {
  count(work, piece.written.length);
  if (piece.kind === "text") {
    return undefined;
  }
  return piece.kind === "empty" && !htmlVoid.has(piece.local.toLowerCase()) && !replacedWhole(piece)
    ? unclosedWhy(place)
    : decodes && (piece.written.includes("&#39;") || piece.written.includes("&quot;"))
      ? decodedWhy(place)
      : undefined;
}

/**
 * Why a piece of a gap match's content keeps the player from drawing the play control of every gap
 * label as this check reads them, or `undefined`: a tag with a `data-latex` holding `gapslot`, a
 * `div` with a `data-gap-id`, or what {@link rawPieceWhy} refuses. Names are read in lower case.
 *
 * @param work - The check's work.
 * @param piece - The piece.
 * @param decodes - Whether the deployed serve still decodes the content's references.
 * @returns Why, or `undefined`.
 */
function gapPieceWhy(work: Work, piece: Piece, decodes: boolean): string | undefined {
  if (piece.kind !== "text") {
    let slot = false;
    let board = false;
    for (const [name, value] of piece.attributes) {
      count(work, name.length);
      const lower = name.toLowerCase();
      slot ||= lower === "data-latex" && value.toLowerCase().includes("gapslot");
      board ||= lower === "data-gap-id";
    }
    if (slot) {
      return gapSlotWhy;
    }
    if (board && piece.local.toLowerCase() === "div") {
      return boardWhy;
    }
  }
  return rawPieceWhy(work, piece, decodes, "the gap match's content");
}

/**
 * The spans of raw HTML given in which a passage no tag reader reads as tags keeps the player from
 * drawing every label's play control: one holding a `<` after its own, or, where references are
 * still decoded, a {@link writtenMarkup} reference.
 *
 * @param work - The check's work.
 * @param spans - The spans, from and to, in order and disjoint.
 * @param unread - The passages, in order.
 * @param decodes - Whether references are still decoded.
 * @returns The indices of those spans.
 */
function unreadIn(
  work: Work,
  spans: ReadonlyArray<readonly [number, number]>,
  unread: ReadonlyArray<UnreadPassage>,
  decodes: boolean,
): ReadonlySet<number> {
  const hit = new Set<number>();
  let span = 0;
  for (const passage of unread) {
    count(work, 1);
    while ((spans[span]?.[1] ?? Number.POSITIVE_INFINITY) <= passage.at) {
      count(work, 1);
      span += 1;
    }
    const current = spans[span];
    if (current === undefined) {
      return hit;
    }
    if (passage.at < current[0]) {
      continue;
    }
    count(work, passage.written.length);
    if (
      passage.written.slice(1).includes("<") ||
      (decodes && writtenMarkup.test(passage.written))
    ) {
      hit.add(span);
    }
  }
  return hit;
}

/**
 * Why the content of a gap match keeps the player from drawing the play control of every gap label
 * as this check reads them, or `undefined`: a piece of it {@link gapPieceWhy} refuses, or a
 * passage in it {@link unreadIn} names. A gap match's content is every piece strictly inside a
 * `qti-gap-match-interaction` among the pieces, its prompt and its gap texts too, or every piece
 * where they are a gap match's content entire.
 *
 * @param work - The check's work.
 * @param pieces - The pieces.
 * @param unread - The passages among them no tag reader reads as tags, in order.
 * @param entire - Whether the pieces are a gap match's content entire.
 * @param decodes - Whether the deployed serve still decodes the content's references: it does an
 *   item's, and has decoded a fragment it serves.
 * @returns Why, or `undefined`.
 */
function gapContentWhy(
  work: Work,
  pieces: ReadonlyArray<Piece>,
  unread: ReadonlyArray<UnreadPassage>,
  entire: boolean,
  decodes: boolean,
): string | undefined {
  const spans: Array<readonly [number, number]> = entire ? [[0, Number.POSITIVE_INFINITY]] : [];
  let from: number | undefined = entire ? 0 : undefined;
  for (const piece of pieces) {
    count(work, 1);
    if (!entire && piece.kind !== "text" && piece.local === gapMatch) {
      if (piece.kind === "start") {
        from = piece.at + piece.written.length;
      } else if (piece.kind === "end" && from !== undefined) {
        spans.push([from, piece.at]);
        from = undefined;
      }
      continue;
    }
    const why = from === undefined ? undefined : gapPieceWhy(work, piece, decodes);
    if (why !== undefined) {
      return why;
    }
  }
  return unreadIn(work, spans, unread, decodes).size === 0
    ? undefined
    : unreadWhy("the gap match's content");
}

/**
 * The body flow's `inline` a walk holds ({@link flowInline}): the span of markup the player's
 * NumericEntry.tsx draws as raw HTML, its references decoded by its formula processing, from the
 * first block holding a text entry to the last; and why it keeps the player from drawing every
 * label's play control in it ({@link rawPieceWhy}, {@link unreadIn}), or `undefined`.
 */
interface InlineSpan {
  /**
   * Where the span starts, an offset of the walk's markup.
   */
  readonly start: number;
  /**
   * Where it ends.
   */
  readonly end: number;
  /**
   * Why, or `undefined`.
   */
  readonly why: string | undefined;
}

/**
 * The body flow's `inline` of a walk, held to the raw HTML rules, or `undefined` where the walk
 * holds none.
 *
 * @param work - The check's work.
 * @param walked - The walk's pieces.
 * @param unread - The passages among them no tag reader reads as tags, in order.
 * @param span - The span of `inline`, or `undefined`.
 * @returns The span and why its labels are unplayable, or `undefined`.
 */
function inlineOf(
  work: Work,
  walked: ReadonlyArray<Piece>,
  unread: ReadonlyArray<UnreadPassage>,
  span: { readonly start: number; readonly end: number } | undefined,
): InlineSpan | undefined {
  if (span === undefined) {
    return undefined;
  }
  let why: string | undefined;
  for (const piece of walked) {
    count(work, 1);
    if (why === undefined && piece.at >= span.start && piece.at < span.end) {
      why = rawPieceWhy(work, piece, true, "the body flow's inline it stands in");
    }
  }
  why ??=
    unreadIn(work, [[span.start, span.end]], unread, true).size === 0
      ? undefined
      : unreadWhy("the body flow's inline it stands in");
  return { ...span, why };
}

/**
 * The kind of each card element and each label of a walk of a body's pieces, by its tag, and why
 * the player draws no play control for a label. A card element's kind is its element's
 * ({@link cardKindOf}), an associable choice's `associate-choice` where the interaction it stands
 * in nearest is an associate interaction. A label is an element that names a catalog other than
 * the stem's by `data-catalog-idref` and is not a card element, a labelled element or inside a
 * card element; its kind is {@link labelKindOf}'s. The player draws a label's play control as the
 * last child of the label's element, and draws none, or may hide it, where the first of these that
 * holds names why:
 *
 * - An element the label stands in is not one the player draws a play control inside
 *   ({@link holdsControls}), or carries one of the {@link hidingAttributes}, a class token outside
 *   the {@link drawnClasses} or an attribute outside those {@link drawnAttribute} admits;
 * - The label stands after a `plaintext` element, or the walk holds a `style` or `link` element or an
 *   attribute whose name starts with `on` ({@link restyled});
 * - The label's element is not one of the {@link controlHosts}, or is a table's part standing outside
 *   its place in a table ({@link tableParents});
 * - The label carries one of the {@link hidingAttributes}, a class token outside the
 *   {@link drawnClasses}, or an attribute outside those {@link drawnAttribute} admits;
 * - The label is a `span` with a `data-latex` formula ({@link latexWhy});
 * - The label is a gap label that carries or stands inside an element carrying a gap placeholder's
 *   class or a gap wrapper's id, or whose gap match's content `gapWhy` names
 *   ({@link gapContentWhy});
 * - The label stands in the body flow's `inline` ({@link inlineOf}) and it keeps the player from
 *   drawing its labels' play controls, or is a paragraph ({@link inlineParagraphWhy});
 * - The label carries, or stands inside an element carrying, a `data-qti-suppress-tts` mark.
 *
 * Element and attribute names are read in lower case, as the player's HTML reading names them.
 *
 * @param work - The check's work.
 * @param walked - The pieces walked: those inside a body, or a fragment the deployed serve delivers
 *   of them.
 * @param gapWhy - Why the gap match's content keeps the player from drawing every gap label's play
 *   control, or `undefined`.
 * @param styled - Why the markup shown with the walk may hide every play control
 *   ({@link restyled}), or `undefined`.
 * @param inline - The body flow's `inline` the walk holds ({@link inlineOf}), or `undefined`.
 * @param within - Where the walk stands: {@link outside} where it is a body's inside.
 * @returns Each card element's and label's kind, by its tag.
 */
function partKindsIn(
  work: Work,
  walked: ReadonlyArray<Piece>,
  gapWhy: string | undefined,
  styled: string | undefined,
  inline: InlineSpan | undefined,
  within: Around,
): ReadonlyMap<TagPiece, Kinded> {
  const kinds = new Map<TagPiece, Kinded>();
  const open: Array<Around> = [];
  let plaintext: string | undefined;
  for (const piece of walked) {
    count(work, 1);
    if (piece.kind === "end") {
      open.pop();
      continue;
    }
    if (!opens(piece)) {
      continue;
    }
    const around = open.at(-1) ?? within;
    count(work, piece.local.length);
    const local = piece.local.toLowerCase();
    const bearing = bearingOf(work, piece);
    const marked = around.marked || bearing.marks;
    const hidden =
      bearing.hiding === undefined
        ? bearing.classed === undefined
          ? bearing.foreign === undefined
            ? undefined
            : attributeWhy(bearing.foreign)
          : classWhy(bearing.classed)
        : hidingWhy(bearing.hiding);
    const placed =
      local === "table" ||
      (around.tabled && (tableParents.get(local) ?? []).includes(around.local));
    const block =
      inline !== undefined && piece.at >= inline.start && piece.at < inline.end
        ? inline
        : undefined;
    const card = cardKindOf.get(piece.local);
    const catalog = piece.attributes.get("data-catalog-idref");
    if (card !== undefined) {
      kinds.set(piece, {
        kind:
          card === "associable-choice" && around.interaction === "qti-associate-interaction"
            ? "associate-choice"
            : card,
        marked: false,
        unplayable: undefined,
      });
    } else if (
      catalog !== undefined &&
      catalog !== stemCatalog &&
      !around.card &&
      !labelled.has(piece.local)
    ) {
      const kind = labelKindOf(piece.local, around.region);
      kinds.set(piece, {
        kind,
        marked,
        unplayable:
          around.undrawn ??
          plaintext ??
          styled ??
          hostingWhy(local, placed) ??
          hidden ??
          (local === "span" && bearing.latex ? latexWhy : undefined) ??
          (kind === "gap-label"
            ? ((bearing.placeholder ? placeholderWhy : around.gap) ?? gapWhy)
            : undefined) ??
          (block === undefined
            ? undefined
            : (block.why ?? (local === "p" ? inlineParagraphWhy : undefined))) ??
          (marked ? markedWhy : undefined),
      });
    }
    if (local === "plaintext") {
      plaintext = plaintextWhy;
    }
    if (piece.kind === "start") {
      const interaction = interactionName.test(piece.local);
      open.push({
        card: around.card || card !== undefined,
        gap: around.gap ?? (bearing.placeholder ? placeholderWhy : undefined),
        interaction: interaction ? piece.local : around.interaction,
        local,
        marked,
        region: interaction || piece.local === "qti-prompt" ? piece.local : around.region,
        tabled: placed,
        undrawn:
          around.undrawn ??
          hidden ??
          (holdsControls(piece.local, local) ? undefined : insideWhy(local)),
      });
    }
  }
  return kinds;
}

/**
 * An item as the host's `played` is asked about it: its identifier, its markup and the host's own
 * record of it.
 */
export interface PlayedItem<H> extends HostItem<H> {
  /**
   * The item's identifier, as the input keys it.
   */
  readonly identifier: string;
}

/**
 * Which kinds of said part the host's player plays a recording for in an item: the host's own
 * knowledge of how it delivers and renders the item (its delivered title, its composite test, its
 * item type, its metadata, whether the test is a fluency test), derived from the item's markup and
 * the host's record, none of which this check derives. A passage's parts are asked of every item
 * that reaches the passage, and a part is played only where every one of them plays it. A
 * faithful host answers by running its own serve on the item with the item's passages, so a
 * passage its serve delivers with no recording (as a reference document, say) gets no
 * `passage-title` or `passage-content`. The check's guarantee holds only as far as `played`
 * answers as the host's player does.
 */
export type PlayedParts<H> = (item: PlayedItem<H>) => ReadonlySet<PartKind>;

/**
 * Why a said part of a kind the host's player does not play is unplayable.
 */
const unplayedWhy = "the host's player does not play this part kind for this item";

/**
 * Why the player plays no recording for a part whatever its catalog holds, or `undefined`: a
 * labelled element, whose label attribute it shows; a label the player draws no play control for,
 * or may hide it ({@link partKindsIn}); or a card or label of a kind the host's player does not
 * play for the item.
 *
 * @param tag - The part's tag.
 * @param kinded - Its kind as a card element or a label, or `undefined` where it is neither.
 * @param played - The part kinds the host's player plays for the item.
 * @returns Why, or `undefined`.
 */
function unplayableOf(
  tag: TagPiece,
  kinded: Kinded | undefined,
  played: ReadonlySet<PartKind>,
): string | undefined {
  const label = labelled.get(tag.local);
  if (label !== undefined) {
    return `the player shows its ${label} and plays no recording for it`;
  }
  if (kinded === undefined) {
    return undefined;
  }
  return kinded.unplayable ?? (played.has(kinded.kind) ? undefined : unplayedWhy);
}

/**
 * A part an element opens: a label, called by its element's name and placed by its catalog id; or
 * a card element or a labelled element, which must carry an identifier (an End Attempt's response
 * identifier places it).
 *
 * @param work - The check's work.
 * @param tag - The element's tag.
 * @param kinded - Its kind as a card element or a label, or `undefined` where it is a labelled
 *   element.
 * @param played - The part kinds the host's player plays for the item.
 * @returns The part.
 */
function partOf(
  work: Work,
  tag: TagPiece,
  kinded: Kinded | undefined,
  played: ReadonlySet<PartKind>,
): Part {
  const catalog = tag.attributes.get("data-catalog-idref");
  const unplayable = unplayableOf(tag, kinded, played);
  if (kinded !== undefined && labelKinds.has(kinded.kind)) {
    return {
      catalog,
      form: formOf(work, tag.written),
      label: true,
      unplayable,
      what: `${tag.local} label`,
      where: catalog === undefined || catalog === "" ? tag.local : catalog,
    };
  }
  const identifier = tag.attributes.get("identifier");
  return {
    catalog,
    form:
      formOf(work, tag.written) ??
      (identifier === undefined ? "a card without an identifier" : undefined),
    label: false,
    unplayable,
    what: tag.local,
    where: identifier ?? tag.attributes.get("response-identifier") ?? tag.local,
  };
}

/**
 * An item's refusals and the stimuli it reaches.
 */
interface ItemRead {
  /**
   * Its refusals.
   */
  readonly refusals: ReadonlyArray<ReadAloudRefusal>;
  /**
   * The identifiers of the stimuli it reaches.
   */
  readonly stimuli: ReadonlyArray<string>;
  /**
   * The passage parts the host's player plays for it.
   */
  readonly passages: PassagePlays;
}

/**
 * Whether a host's player plays a passage's title and its content, for every item reaching it.
 */
interface PassagePlays {
  /**
   * Whether it plays the title.
   */
  readonly title: boolean;
  /**
   * Whether it plays the content.
   */
  readonly content: boolean;
}

/**
 * How a passage is reached: whether an item reaches it alone, whether an item reaching it reaches
 * another passage too (both may hold, for two items of a test), and whether the host's player
 * plays its title and content for every item reaching it.
 */
interface PassageReach extends PassagePlays {
  /**
   * Whether an item reaching it reaches no other passage.
   */
  readonly alone: boolean;
  /**
   * Whether an item reaching it reaches another passage too.
   */
  readonly beside: boolean;
}

/**
 * No passage part played: what an item the check cannot read lets a passage claim.
 */
const noPassageParts: PassagePlays = Object.freeze({ content: false, title: false });

/**
 * Why each catalog holds no recording the player plays, or `undefined` where it holds one: both
 * readers read its spoken card's file alike, the markup from its `qti-catalog` start tag to the
 * file's end written in the plain form ({@link formOf}). Each catalog is judged once.
 *
 * @param work - The check's work.
 * @param xml - The item.
 * @param recordings - Each catalog's recording as the one reader reads it.
 * @returns Why a catalog is unrecorded, or `undefined`.
 */
const catalogJudge = (
  work: Work,
  xml: string,
  recordings: Readonly<Record<string, CardRecording<MediaDigest>>>,
): ((catalog: string) => string | undefined) => {
  const judged = new Map<string, string | undefined>();
  return (catalog) => {
    if (judged.has(catalog)) {
      return judged.get(catalog);
    }
    const found = ownKey(recordings, catalog) ? recordings[catalog] : undefined;
    const form = found === undefined ? undefined : formOf(work, xml.slice(found.from, found.to));
    const why =
      found === undefined
        ? `catalog "${catalog}" holds no ${recordingForm}`
        : form === undefined
          ? undefined
          : `catalog "${catalog}" is ${unreadForm(form)}`;
    judged.set(catalog, why);
    return why;
  };
};

/**
 * Why an item's said stem is unrecorded, or `undefined` where it is recorded: an element of the
 * shown body, its tag in the plain form, names `audio-stem`, and that catalog is recorded.
 *
 * @param work - The check's work.
 * @param shown - Its shown body's pieces.
 * @param judge - Why a catalog is unrecorded.
 * @returns Why, or `undefined`.
 */
function stemUnrecorded(
  work: Work,
  shown: ReadonlyArray<Piece>,
  judge: (catalog: string) => string | undefined,
): string | undefined {
  let named = false;
  let form: string | undefined;
  for (const piece of shown) {
    count(work, 1);
    if (!opens(piece) || piece.attributes.get("data-catalog-idref") !== stemCatalog) {
      continue;
    }
    named = true;
    const written = formOf(work, piece.written);
    if (written === undefined) {
      return judge(stemCatalog);
    }
    form ??= written;
  }
  return named
    ? `the element naming catalog "${stemCatalog}" is ${unreadForm(form ?? "")}`
    : `no element of the shown body names catalog "${stemCatalog}"`;
}

/**
 * An item's refusals: refused whole when unreadable or ambiguous, else its stem and each said
 * card, labelled element or label the player plays no recording for. A label's words are its
 * content's but for each card, labelled element and label inside it, each its own part, and each
 * interaction inside it, whose words are the stem's.
 *
 * @param work - The check's work.
 * @param identifier - The item's identifier.
 * @param item - Its markup and the host's record of it.
 * @param played - The part kinds the host's player plays for an item.
 * @returns Its refusals, the stimuli it reaches, and the passage parts the host plays for it.
 */
function itemRead<H>(
  work: Work,
  identifier: string,
  item: HostItem<H>,
  played: PlayedParts<H>,
): ItemRead {
  const xml = item.xml;
  const read = documentPieces(xml, "qti-item-body");
  count(work, read?.work ?? xml.length);
  if (read?.root !== "qti-assessment-item") {
    return {
      passages: noPassageParts,
      refusals: [
        whole(
          "item-unreadable",
          "item",
          identifier,
          read === undefined ? notXml : rootWhy(read.root, "qti-assessment-item"),
        ),
      ],
      stimuli: [],
    };
  }
  const kinds = played({ host: item.host, identifier, xml });
  const passages = {
    content: kinds.has("passage-content"),
    title: kinds.has("passage-title"),
  };
  const stimuli = identifiersOf(work, read.pieces, "qti-assessment-stimulus-ref");
  const ssml = ssmlWritten(work, read.pieces);
  if (ssml !== undefined) {
    return { passages, refusals: [ssmlRefusal("item", identifier, ssml)], stimuli };
  }
  const offence =
    plainForm(work, read.pieces, read.unread, "item") ??
    shownAttribute(work, candidatePieces(work, read.pieces));
  if (offence !== undefined) {
    return { passages, refusals: [ambiguousRefusal("item", identifier, offence)], stimuli };
  }
  if (read.shown === undefined) {
    return {
      passages,
      refusals: [whole("item-unreadable", "item", identifier, "it has no qti-item-body")],
      stimuli,
    };
  }
  const shown = read.shown.pieces;
  const flow = flowInline(xml);
  count(work, flow.work);
  const kinded = partKindsIn(
    work,
    shown,
    gapContentWhy(work, read.pieces, read.unread, false, true),
    restyled(work, shown, []),
    inlineOf(work, shown, read.unread, flow.inline),
    outside,
  );
  const parts: Array<Part> = [];
  const said = saidParts(
    work,
    shown,
    (tag, enclosing) => {
      const found = kinded.get(tag);
      if (found === undefined && !labelled.has(tag.local)) {
        return interactionName.test(tag.local) && parts[enclosing - 1]?.label === true
          ? 0
          : enclosing;
      }
      parts.push(partOf(work, tag, found, kinds));
      return parts.length;
    },
    (tag) => cardElements.has(tag.local),
  );
  if (said === undefined) {
    return { passages, refusals: [whole("item-unreadable", "item", identifier, notXml)], stimuli };
  }
  const asked = new Set([stemCatalog]);
  for (const part of parts) {
    count(work, 1);
    if (part.catalog !== undefined) {
      asked.add(part.catalog);
    }
  }
  const reading = cardRecordings(xml, asked, recordingOf);
  count(work, reading.work);
  const judge = catalogJudge(work, xml, reading.recordings);
  const refusals: Array<ReadAloudRefusal> = [];
  if (said.has(0) && !kinds.has("stem")) {
    refusals.push({
      code: "part-unplayable",
      document: identifier,
      of: "item",
      where: "stem",
      why: `the stem is said, and ${unplayedWhy}`,
    });
  }
  const stem = said.has(0) && kinds.has("stem") ? stemUnrecorded(work, shown, judge) : undefined;
  if (stem !== undefined) {
    refusals.push({
      code: "stem-unrecorded",
      document: identifier,
      of: "item",
      where: "stem",
      why: `the stem is said, and ${stem}`,
    });
  }
  for (const [index, part] of parts.entries()) {
    count(work, 1);
    if (!said.has(index + 1)) {
      continue;
    }
    const unrecorded =
      part.form === undefined
        ? part.catalog === undefined || part.catalog === ""
          ? "it names no catalog"
          : judge(part.catalog)
        : `it is ${unreadForm(part.form)}`;
    const why = part.unplayable ?? unrecorded;
    if (why !== undefined) {
      refusals.push({
        code: part.unplayable === undefined ? "part-unrecorded" : "part-unplayable",
        document: identifier,
        of: "item",
        where: part.where,
        why: `the ${part.what} is said, and ${why}`,
      });
    }
  }
  return { passages, refusals, stimuli };
}

/**
 * The parts of a passage that carry a recording.
 */
const passageParts = ["title", "content"] as const;

/**
 * One of {@link passageParts}.
 */
type PassagePart = (typeof passageParts)[number];

/**
 * The part a passage's title is in a walk of its body; its content is the body's own, 0.
 */
const titleOwner = 1;

/**
 * A passage's refusals: refused whole when unreadable or ambiguous, else its title and its content,
 * each said without a recording the player plays. Reached alone, its title is said by its own
 * recording; beside another passage, in its content's take; reached both ways, both are demanded.
 * The title's recording is the spoken card its element, the body's first `h1`-`h6`, names by
 * `data-catalog-idref`; the content's is the card the `qti-stimulus-body` itself names, one take of
 * every other said part, the one form AlphaTest's passage reader plays. Each card is read as an
 * item's is ({@link recordingOf}, {@link catalogJudge}).
 *
 * @param work - The check's work.
 * @param identifier - The stimulus's identifier.
 * @param stimulus - Its record.
 * @param reach - How items reach it: whether one reaches it alone, whether one reaches another
 *   passage too, where the player plays only each passage's content, whose take holds its title's
 *   words, and whether the host's player plays its title and content for every item reaching it.
 * @returns Its refusals.
 */
function passageRefusals(
  work: Work,
  identifier: string,
  stimulus: StimulusRecord,
  reach: PassageReach,
): ReadonlyArray<ReadAloudRefusal> {
  const { alone, beside } = reach;
  const read = documentPieces(stimulus.xml, "qti-stimulus-body");
  count(work, read?.work ?? stimulus.xml.length);
  if (read?.root !== "qti-assessment-stimulus") {
    return [
      whole(
        "stimulus-unreadable",
        "stimulus",
        identifier,
        read === undefined ? notXml : rootWhy(read.root, "qti-assessment-stimulus"),
      ),
    ];
  }
  const ssml = ssmlWritten(work, read.pieces);
  if (ssml !== undefined) {
    return [ssmlRefusal("stimulus", identifier, ssml)];
  }
  const offence =
    plainForm(work, read.pieces, read.unread, "stimulus") ?? passageShown(work, read.pieces);
  if (offence !== undefined) {
    return [ambiguousRefusal("stimulus", identifier, offence)];
  }
  if (read.shown === undefined) {
    return [whole("stimulus-unreadable", "stimulus", identifier, "it has no qti-stimulus-body")];
  }
  let title: TagPiece | undefined;
  const said = saidParts(
    work,
    read.shown.pieces,
    (tag, enclosing) => {
      if (title !== undefined || !headingName.test(tag.local)) {
        return enclosing;
      }
      title = tag;
      return titleOwner;
    },
    () => false,
  );
  if (said === undefined) {
    return [whole("stimulus-unreadable", "stimulus", identifier, notXml)];
  }
  const body = read.pieces.find(
    (piece): piece is TagPiece => opens(piece) && piece.local === "qti-stimulus-body",
  );
  const named: Readonly<Record<PassagePart, string | undefined>> = {
    content: body?.attributes.get("data-catalog-idref"),
    title: title?.attributes.get("data-catalog-idref"),
  };
  const asked = new Set<string>();
  for (const catalog of Object.values(named)) {
    if (catalog !== undefined && catalog !== "") {
      asked.add(catalog);
    }
  }
  const reading = cardRecordings(stimulus.xml, asked, recordingOf);
  count(work, reading.work);
  const judge = catalogJudge(work, stimulus.xml, reading.recordings);
  const demanded = (part: PassagePart): boolean =>
    part === "title"
      ? alone && said.has(titleOwner)
      : said.has(0) || (beside && said.has(titleOwner));
  return passageParts.flatMap((part): ReadonlyArray<ReadAloudRefusal> => {
    if (!demanded(part)) {
      return [];
    }
    if (!reach[part]) {
      return [
        {
          code: "part-unplayable",
          document: identifier,
          of: "stimulus",
          where: part,
          why: `the passage's ${part} is said, and the host's player does not play it for an item that shows the passage`,
        },
      ];
    }
    const catalog = named[part];
    const why =
      catalog === undefined || catalog === ""
        ? part === "title"
          ? "its heading names no catalog"
          : "its qti-stimulus-body names no catalog"
        : judge(catalog);
    return why === undefined
      ? []
      : [
          {
            code: part === "title" ? "title-unrecorded" : "content-unrecorded",
            document: identifier,
            of: "stimulus",
            where: part,
            why: `the passage's ${part} is said, and ${why}`,
          },
        ];
  });
}

/**
 * Every refusal of a test's read-aloud, counting its work.
 *
 * @param work - The check's work.
 * @param input - The test, its items and its stimuli.
 * @param played - The part kinds the host's player plays for an item.
 * @returns The refusals.
 */
function refusalsOf<H>(
  work: Work,
  input: ReadAloudInput<H>,
  played: PlayedParts<H>,
): ReadonlyArray<ReadAloudRefusal> {
  const test = markupDocument(input.test);
  count(work, test?.work ?? input.test.length);
  if (test?.root !== "qti-assessment-test") {
    return [
      whole(
        "test-unreadable",
        "test",
        "",
        test === undefined ? notXml : rootWhy(test.root, "qti-assessment-test"),
      ),
    ];
  }
  const root = test.pieces.find(opens);
  const testIdentifier = root?.attributes.get("identifier") ?? "";
  const ssml = ssmlWritten(work, test.pieces);
  if (ssml !== undefined) {
    return [ssmlRefusal("test", testIdentifier, ssml)];
  }
  const offence =
    plainForm(work, test.pieces, test.unread, "test") ?? unidentifiedReference(work, test.pieces);
  if (offence !== undefined) {
    return [ambiguousRefusal("test", testIdentifier, offence)];
  }
  const refusals: Array<ReadAloudRefusal> = [];
  const sectionRefs = identifiersOf(work, test.pieces, "qti-assessment-section-ref");
  for (const section of sectionRefs) {
    refusals.push({
      code: "section-ref-unread",
      document: testIdentifier,
      of: "test",
      where: section,
      why: "the test reaches items through a section reference, which the input does not hold",
    });
  }
  const itemRefs = identifiersOf(work, test.pieces, "qti-assessment-item-ref");
  if (itemRefs.length === 0 && sectionRefs.length === 0) {
    refusals.push(whole("test-empty", "test", testIdentifier, "the test reaches no item"));
  }
  const stimuli = new Map<string, PassageReach>();
  for (const identifier of itemRefs) {
    count(work, 1);
    const record = input.items.get(identifier);
    if (record === undefined) {
      refusals.push({
        code: "item-absent",
        document: identifier,
        of: "item",
        where: "qti-assessment-item-ref",
        why: "the test reaches the item, and it is not among the items",
      });
      continue;
    }
    const item = itemRead(work, identifier, record, played);
    for (const refusal of item.refusals) {
      refusals.push(refusal);
    }
    for (const stimulus of item.stimuli) {
      const reach = stimuli.get(stimulus);
      stimuli.set(stimulus, {
        alone: (reach?.alone ?? false) || item.stimuli.length === 1,
        beside: (reach?.beside ?? false) || item.stimuli.length > 1,
        content: (reach?.content ?? true) && item.passages.content,
        title: (reach?.title ?? true) && item.passages.title,
      });
    }
  }
  for (const [identifier, reach] of stimuli) {
    count(work, 1);
    const stimulus = input.stimuli.get(identifier);
    if (stimulus === undefined) {
      refusals.push({
        code: "stimulus-absent",
        document: identifier,
        of: "stimulus",
        where: "qti-assessment-stimulus-ref",
        why: "an item reaches the passage, and it is not among the stimuli",
      });
      continue;
    }
    for (const refusal of passageRefusals(work, identifier, stimulus, reach)) {
      refusals.push(refusal);
    }
  }
  return refusals;
}

/**
 * Every refusal of a test's read-aloud: the test's own (unreadable, empty, or reaching items
 * through a section reference), each item it reaches that is absent, unreadable, ambiguous, or
 * says a part the player plays no recording for, then each stimulus those items reach that is
 * absent, unreadable, ambiguous, or says a title or content the player plays no recording for.
 * Empty means every recording is present, as far as `played` answers as the host's player does.
 * `played` is the host's ({@link PlayedParts}): it is asked once for each item read, with the
 * item's markup and the host's own record of it, and a said part of a kind it leaves out is
 * unplayable. The check itself never throws.
 *
 * @param input - The test, its items with the host's records, and its stimuli.
 * @param played - The part kinds the host's player plays for an item.
 * @returns The refusals, in the order the test reaches each document.
 */
export const readAloudRefusals = <H>(
  input: ReadAloudInput<H>,
  played: PlayedParts<H>,
): ReadonlyArray<ReadAloudRefusal> => refusalsOf({ done: 0 }, input, played);

/**
 * Whether every read-aloud recording a test needs is present: {@link readAloudRefusals} is empty.
 *
 * @param input - The test, its items with the host's records, and its stimuli.
 * @param played - The part kinds the host's player plays for an item.
 * @returns Whether it may be made active.
 */
export const readAloudRecorded = <H>(input: ReadAloudInput<H>, played: PlayedParts<H>): boolean =>
  readAloudRefusals(input, played).length === 0;

/**
 * The work a check of a test does, its reads' included: every iteration of its loops and every
 * character its scans pass, which no machine's load moves, so its suite holds it linear in the
 * markup.
 *
 * @param input - The test, its items with the host's records, and its stimuli.
 * @param played - The part kinds the host's player plays for an item.
 * @returns The work.
 */
export const readAloudWork = <H>(input: ReadAloudInput<H>, played: PlayedParts<H>): number => {
  const work: Work = { done: 0 };
  refusalsOf(work, input, played);

  return work.done;
};

/**
 * Where a fragment of an item's body that the deployed serve delivers stands in the body. A field
 * left out is none, or `false`. It carries no attribute of the elements the fragment stands in (an
 * interaction's `class`, say), so a label {@link readAloudRefusals} refuses for an ancestor's
 * attribute alone may be one {@link saidPartsIn} gives a kind: a play control drawn that the check
 * does not count, which keeps a test from activation and never passes one.
 */
export interface Standing {
  /**
   * The name of the interaction the fragment stands in nearest, without prefix; none where left
   * out.
   */
  readonly interaction?: string;
  /**
   * The name of the interaction or `qti-prompt` the fragment stands in nearest, without prefix;
   * none where left out.
   */
  readonly region?: string;
  /**
   * Whether the fragment stands in a card element; `false` where left out.
   */
  readonly card?: boolean;
  /**
   * Whether the fragment stands under a `data-qti-suppress-tts` mark, of any tokens; `false` where
   * left out.
   */
  readonly marked?: boolean;
  /**
   * Whether the fragment is a body flow's `inline`, which the player's NumericEntry.tsx draws as
   * raw HTML, read entire by the raw HTML rules; `false` where left out. A host must set it on that
   * fragment; route.ts's `servedFragmentsOf` does.
   */
  readonly inline?: boolean;
  /**
   * Whether the fragment is a passage's body, whose words its passage's own recordings say: no
   * element of it is a label, as no element inside a card is; `false` where left out.
   */
  readonly passage?: boolean;
  /**
   * Whether the fragment is the whole item document (the served `rawXml` the player rebuilds its
   * shown body from), read as a document: its shown `qti-item-body` is walked, and nothing outside
   * it (an XML declaration, the item's own elements, its feedback) is read as shown markup;
   * `false` where left out. route.ts's `servedFragmentsOf` sets it on that fragment.
   */
  readonly item?: boolean;
}

/**
 * One element of the served fragments that names a catalog by `data-catalog-idref`, and what the
 * player does with it: the play control it draws for it, or why it draws none.
 */
export interface SaidElement {
  /**
   * The index, among the fragments given, of the fragment it stands in.
   */
  readonly fragment: number;
  /**
   * Where its start tag's `<` stands in that fragment's markup, as passed in (a UTF-16 index), so
   * a host that rewrites the markup before drawing it marks the element first by this place.
   */
  readonly offset: number;
  /**
   * The catalog it names.
   */
  readonly catalog: string;
  /**
   * The kind of part whose play control plays its catalog: `stem` for any element naming
   * `audio-stem` but a card element (the question's own control plays the stem's catalog wherever
   * an element names it), a card element's kind, or a label's kind where the player draws the
   * label's play control; `undefined` where it is none ({@link SaidElement.unplayable} says why).
   */
  readonly kind: PartKind | undefined;
  /**
   * Why the player draws no play control for it, or `undefined` where {@link SaidElement.kind}
   * names one: a label's reason ({@link partKindsIn}), or, for an element inside a card element
   * or a labelled element, that it is no part of its own.
   */
  readonly unplayable: string | undefined;
  /**
   * Whether it is a label that carries, or stands inside an element carrying, a
   * `data-qti-suppress-tts` mark of any tokens, or the fragment stands under one.
   */
  readonly marked: boolean;
}

/**
 * Why an element inside a card element, or a labelled element, naming a catalog other than the
 * stem's plays nothing of its own.
 */
const partlessWhy =
  "it stands inside a card element or a passage, or is a labelled element, and is no part of its own: its words are its card's, its passage's or its label attribute's";

/**
 * What a catalog the served fragments name is said as: the kinds of part whose play control plays
 * it, and whether a label naming it stands under a mark.
 */
export interface SaidCatalog {
  /**
   * The kinds of part naming it whose play control the player draws: `stem` for any element naming
   * `audio-stem` but a card element (one inside a card element or a labelled one too, as the
   * question's own control plays the stem's catalog wherever an element names it), a card
   * element's kind, and a label's kind where the player draws the label's play control. Empty where
   * only a label the player draws no play control for, or an element inside a card element or a
   * labelled element naming another catalog, names it.
   */
  readonly kinds: ReadonlySet<PartKind>;
  /**
   * Whether a label naming it carries, or stands inside an element carrying, a
   * `data-qti-suppress-tts` mark of any tokens, or the fragment stands under one.
   */
  readonly marked: boolean;
}

/**
 * A fragment of an item's body the deployed serve delivers, and where it stands in the body.
 */
export interface ServedFragment {
  /**
   * The fragment, as delivered: its references decoded where the serve decodes them.
   */
  readonly markup: string;
  /**
   * Where it stands in the body.
   */
  readonly within: Standing;
}

/**
 * Every element of the fragments of one served item's body that names a catalog by
 * `data-catalog-idref`, in document order, fragment by fragment, each with where it stands (its
 * start tag's offset in its fragment's markup as passed in) and the play control the player draws
 * for it or why it draws none, by the rules {@link readAloudRefusals} reads an item's cards and
 * labels by: the one classifier, which a host reading what its serve delivers asks rather than
 * holding a second. It takes every fragment the player shows of the item at once (a body flow's
 * parts, a prompt's inside, a gap match's content, each card's inside), never one alone, as a rule
 * of the whole shown markup ({@link restyled}: a `style` or `link` element, or an `on…` attribute,
 * in any fragment) keeps the player from drawing every label's play control in all of them. Each
 * fragment is walked from where it stands; one in a gap match interaction outside its prompt is
 * that gap match's content entire, read by the gap content rules ({@link gapContentWhy}) as the
 * serve delivers it, decoded. A fragment's own elements are its outermost; one standing outside the
 * place in a table its element keeps its tag in ({@link tableParents}) is read so. One catalog
 * named by several elements is one entry for each, so a host draws exactly the controls this check
 * counts; {@link saidCatalogsOf} folds them by catalog. A served question's fragments, each where it
 * stands, are route.ts's `servedFragmentsOf`, the one list the player and the serve both give it.
 *
 * @param fragments - Every fragment the player shows of the item.
 * @returns Each element naming a catalog, or `undefined` where a fragment is not XML as
 *   body-flow's reader reads it or its tags do not nest.
 */
export const saidPartsIn = (
  fragments: ReadonlyArray<ServedFragment>,
): ReadonlyArray<SaidElement> | undefined => saidOf({ done: 0 }, fragments);

/**
 * The work {@link saidPartsIn} does on the fragments given, their reads' included, counted as
 * {@link readAloudWork} counts a check's, so a host's suite holds it linear in the markup.
 *
 * @param fragments - Every fragment the player shows of the item.
 * @returns The work.
 */
export const saidPartsWork = (fragments: ReadonlyArray<ServedFragment>): number => {
  const work: Work = { done: 0 };
  saidOf(work, fragments);

  return work.done;
};

/**
 * The shown body of a whole item document, read as {@link itemRead} reads one, its pieces' offsets
 * the document's; `undefined` where it is no item or has no body.
 *
 * @param markup - The item.
 * @returns The pieces and passages inside its shown body, with the read's work.
 */
const shownItemOf = (markup: string): (ShownPieces & { readonly work: number }) | undefined => {
  const read = documentPieces(markup, "qti-item-body");
  return read?.root === "qti-assessment-item" && read.shown !== undefined
    ? { ...read.shown, work: read.work }
    : undefined;
};

/**
 * {@link saidPartsIn}, counting its work.
 *
 * @param work - Its work.
 * @param fragments - Every fragment the player shows of the item.
 * @returns What {@link saidPartsIn} returns.
 */
function saidOf(
  work: Work,
  fragments: ReadonlyArray<ServedFragment>,
): ReadonlyArray<SaidElement> | undefined {
  const reads: Array<readonly [ShownPieces, Standing]> = [];
  for (const { markup, within } of fragments) {
    const read = within.item === true ? shownItemOf(markup) : markupPieces(markup);
    if (read === undefined) {
      return undefined;
    }
    count(work, read.work);
    reads.push([read, within]);
  }
  const styled = restyled(
    work,
    reads.flatMap(([read]) => read.pieces),
    reads.flatMap(([read]) => read.unread),
  );
  const said: Array<SaidElement> = [];
  for (const [fragment, [read, within]] of reads.entries()) {
    const region = within.region ?? "";
    const kinded = partKindsIn(
      work,
      read.pieces,
      gapContentWhy(work, read.pieces, read.unread, region === gapMatch, false),
      styled,
      inlineOf(
        work,
        read.pieces,
        read.unread,
        within.inline === true ? { end: Number.POSITIVE_INFINITY, start: 0 } : undefined,
      ),
      {
        ...outside,
        card: (within.card ?? false) || (within.passage ?? false),
        interaction: within.interaction ?? "",
        marked: within.marked ?? false,
        region,
      },
    );
    for (const piece of read.pieces) {
      count(work, 1);
      if (!opens(piece)) {
        continue;
      }
      const catalog = piece.attributes.get("data-catalog-idref");
      if (catalog === undefined) {
        continue;
      }
      const found = kinded.get(piece);
      const at = { catalog, fragment, offset: piece.at };
      said.push(
        found === undefined
          ? catalog === stemCatalog
            ? { ...at, kind: "stem", marked: false, unplayable: undefined }
            : { ...at, kind: undefined, marked: false, unplayable: partlessWhy }
          : {
              ...at,
              kind: found.unplayable === undefined ? found.kind : undefined,
              marked: found.marked,
              unplayable: found.unplayable,
            },
      );
    }
  }
  return said;
}

/**
 * What each catalog the elements {@link saidPartsIn} gives name is said as: every kind an element
 * naming it gives, and whether a label naming it is marked.
 *
 * @param elements - The elements, as {@link saidPartsIn} gives them.
 * @returns Each catalog, in the order the elements first name it.
 */
export function saidCatalogsOf(
  elements: ReadonlyArray<SaidElement>,
): ReadonlyMap<string, SaidCatalog> {
  const named = new Map<string, { readonly kinds: Set<PartKind>; marked: boolean }>();
  for (const element of elements) {
    const said = named.get(element.catalog) ?? { kinds: new Set<PartKind>(), marked: false };
    named.set(element.catalog, said);
    if (element.kind !== undefined) {
      said.kinds.add(element.kind);
    }
    said.marked ||= element.marked;
  }
  return named;
}
