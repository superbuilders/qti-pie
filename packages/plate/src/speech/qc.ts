/**
 * The read-aloud QC level: our strict profile of QTI 3.0.1's spoken support, as computed facts
 * held by laws, each a refusal and never a warning. A document passes when every part it says is
 * either its author's recording, a catalog's recorded `spoken` card, or stated in English words a
 * voice says as written, it silences only by `data-qti-suppress-tts`, and it holds none of the
 * read-aloud dialect this profile replaces. Pure and synchronous.
 *
 * Each said part is read one way (`SaidPart` in `#plate/speech/said.ts`), and each law is stated
 * over its reading: the English, Sayable and Stated laws judge the text of a part the computer
 * voices (`VoicedPart`), and the Recorded law the place of a part its author recorded
 * (`RecordedPart`), whose words its recording says, so no law of a computer's reading judges
 * them.
 *
 * The laws, each a {@link Refusal}'s `law`:
 *
 * - **Silence written** (`silence`): a part is silent only where `data-qti-suppress-tts` is
 *   `computer-read-aloud` or `all` on it or an ancestor (implementation guide 5.2.1 and 5.2.1.9),
 *   so the attribute's value is one of the shared vocabulary's three tokens wherever it is written,
 *   and an `aria-hidden="true"` that would hide said text from assistive technology stands only
 *   where the same content is suppressed, so the two marks never disagree.
 * - **No silence by kind** (`silence`): no `data-qti-suppress-tts` silences a whole item, its body,
 *   or any feedback (a stimulus may be silent whole: a measured passage): what a candidate who is
 *   read aloud to sees is said, feedback as every other part, and a silence is written only where
 *   speaking a part defeats what the item measures.
 * - **English** (`english`): every voiced part's language, its nearest `xml:lang`, is English, its
 *   primary subtag `en` (BCP 47 section 2.2.1, compared case-insensitively, section 2.1.1), so the
 *   one English reading (`#plate/speech/read.ts`) is the reading of every said part, and one
 *   sentence's words are one address.
 * - **Sayable** (`sayable`): every voiced part has words: `read` says its text (a character no rule
 *   says is refused there), a MathML `math` in it writes its `alttext`, no `qti-printed-variable`
 *   stands in it, whose words only an attempt knows, and no element of it writes a second text a
 *   voice could read in its place (`aria-label`, `title`, `placeholder-text`; a hotspot's
 *   `aria-label` and an End Attempt's `title` are their words), no answer box is drawn in a
 *   formula's slot only while conditional content shows, so its sentence says it or not by what the
 *   page shows, and a `figure` that references a catalog and holds a block, which is one part read
 *   whole (`#plate/speech/said.ts`), holds no element that references a catalog too and no part of
 *   its own (an interaction but a wordless answer box, a choice, a prompt, a hotspot, a feedback or
 *   a template's conditional content, a `details`), so one alternative stands for its words and its
 *   reading hides no part's.
 * - **Stated in words** (`stated`): a stated reading is QTI's SSML substitution in its one form,
 *   `data-ssml='{"sub":{"alias":"…"}}'` (implementation guide 5.2.1.8; 1EdTech's SSML using
 *   `data-ssml`, the Sub class), and its alias is already the words said: a voice says it as
 *   written: `read` gives it back unchanged but for its case and its sentence's end (a digit or a
 *   sign `read` turns into words, or a character it refuses, makes no alias).
 * - **Carded** (`carded`, {@link cardedRefusals}): every said part the page shows is a recorded part.
 *   Every sound a candidate hears is a recording baked into the content (Bjorn's ruling of
 *   2026-12-09: "No just-in-time or real-time voiceover anywhere"), so a said part no recorded
 *   `spoken` card reads, and that `data-qti-suppress-tts` does not silence, is refused: a part the
 *   computer would voice has no recording to play.
 * - **Recorded** (`recorded`): an element that references a catalog holding a recording, a `spoken`
 *   card whose one `qti-card-entry` is for the `computer-read-aloud` reading type and holds the
 *   package's audio files (implementation guide 5.2.8.3; `spokenCardsOf` in
 *   `#plate/speech/spoken.ts`), says exactly one part, its whole said content, which no part said
 *   whole holds and no run of other words shares, and stands inside no other such element: its
 *   recording is the reading of that one part, played by its control.
 * - **No legacy dialect** (`dialect`): none of the markup an earlier read-aloud wrote: an element of
 *   the SSML namespace, a `data-ssml` of any other operation (a break, an emphasis, a prosody, a
 *   say-as, a phoneme: the voice's delivery is one setting of the product, never content), a
 *   catalog card for speech that is no recording (`support` `spoken`, `text-to-speech`,
 *   `audio-text-synchronization` or `ssml`, or an entry of `data-reading-type`
 *   `computer-read-aloud`, but a recorded `spoken` card and its entry), an identifier or id of a
 *   `tts-audio` resource, and the attributes `data-tts-*`, `data-audio-*`, `delivery-mode` and
 *   `data-speech` (the mark a delivery writes on what it serves, never content's). A package's
 *   manifest lists no PLS lexicon and no `tts-audio` resource ({@link manifestRefusals}).
 * - **Speech present** (`speech`): every voiced sentence has a recording, a law whose input is the
 *   host's store (`speechRefusals` in `#plate/speech/voiced.ts`); a recorded part's recording is
 *   the package's own file.
 *
 * @module
 */
import { regex } from "arkregex";
import type { SourceDocument, SourceElement } from "#plate/document/source.ts";
import { ssmlNamespace, walk } from "#plate/document/source.ts";
import { read } from "#plate/speech/read.ts";
import { aliasOf, isWords, saidOf, voicedOf } from "#plate/speech/said.ts";
import { spokenCardsOf } from "#plate/speech/spoken.ts";
import type { Said, VoicedPart } from "#plate/speech/said.ts";

/**
 * A law of the QC level a document breaks, where, and why, in words a reviewer reads: the element
 * path (`walk`'s, `#plate/document/source.ts`), the law, and the fact.
 */
export interface Refusal {
  readonly law:
    | "carded"
    | "dialect"
    | "english"
    | "recorded"
    | "sayable"
    | "silence"
    | "speech"
    | "stated";
  readonly path: string;
  readonly why: string;
}

/**
 * The shared vocabulary of `data-qti-suppress-tts` (information model, the shared vocabulary;
 * implementation guide 5.2.1.9).
 */
const suppressTokens: ReadonlySet<string> = new Set([
  "computer-read-aloud",
  "screen-reader",
  "all",
]);

/**
 * The catalog supports an earlier read-aloud wrote its recordings and its speech markup under.
 */
const speechSupports: ReadonlySet<string> = new Set([
  "spoken",
  "text-to-speech",
  "audio-text-synchronization",
  "ssml",
]);

/**
 * Whether a language tag is English: its primary subtag, before the first hyphen, is `en`,
 * compared case-insensitively.
 *
 * @param tag The tag as written.
 * @returns Whether it is English.
 */
export const isEnglish = (tag: string): boolean => {
  const [primary] = tag.trim().split("-");

  return primary?.toLowerCase() === "en";
};

/**
 * The refusals of a stated reading's alias: it must already be the words said.
 *
 * @param alias The alias.
 * @param path Its element's path.
 * @returns Its refusals.
 */
const aliasRefusals = (alias: string, path: string): readonly Refusal[] =>
  isWords(alias)
    ? []
    : [{ law: "stated", path, why: `the alias "${alias}" is not words read as written` }];

/**
 * The feedback elements, whose content a candidate who is read aloud to hears as any other: no
 * kind of content is silent as a kind (information model 5.49 FeedbackBlock, 5.52 FeedbackInline,
 * 5.93 ModalFeedback).
 */
const feedbackKinds: ReadonlySet<string> = new Set([
  "qti-modal-feedback",
  "qti-feedback-block",
  "qti-feedback-inline",
]);

/**
 * The elements a silence on which would silence a whole item or its body: a kind of content, never
 * a part where speaking defeats what the item measures. A stimulus is not among them: a measured
 * passage is the whole of its stimulus, and silencing it is exactly a part where speaking defeats
 * what the item measures (a reading test's passage).
 */
const wholeKinds: ReadonlySet<string> = new Set(["qti-assessment-item", "qti-item-body"]);

/**
 * A step's sibling index.
 */
const stepIndex = regex("\\[[0-9]+\\]$", "u");

/**
 * The local names of the elements on a path, the root first, each step's sibling index dropped.
 *
 * @param path A path as `walk` names it.
 * @returns Its elements' names.
 */
const namesOn = (path: string): readonly string[] =>
  path.split("/").map((step) => step.replace(stepIndex, ""));

/**
 * The refusal of a silence by kind: a `data-qti-suppress-tts` that silences for the computer on a
 * whole document or its body, or on feedback or inside it. Silence is written where speaking a part
 * defeats what the item measures (a numeral the candidate must read, a measured passage), never on
 * a kind of content: every feedback is said to a candidate who is read aloud to, as every stem and
 * choice is.
 *
 * @param element The element.
 * @param path Its path.
 * @returns Its refusals.
 */
const kindRefusals = (element: SourceElement, path: string): readonly Refusal[] => {
  const value = element.attributes
    .find((attribute) => attribute.namespace === "" && attribute.local === "data-qti-suppress-tts")
    ?.value.trim();
  if (value !== "computer-read-aloud" && value !== "all") {
    return [];
  }

  const names = namesOn(path);
  const own = names.at(-1) ?? "";

  return wholeKinds.has(own) || names.some((name) => feedbackKinds.has(name))
    ? [{ law: "silence", path, why: `a silence by kind, on ${own} or inside feedback` }]
    : [];
};

/**
 * The refusals of the dialect and value laws on one element: what it writes, read off its own
 * attributes and name. A recorded `spoken` card and its entry (`spokenCardsOf` in
 * `#plate/speech/spoken.ts`) are no dialect: the card is the recording of the portion that
 * references its catalog.
 *
 * @param element The element.
 * @param path Its path.
 * @param recorded The document's recorded cards and their entries.
 * @returns Its refusals.
 */
const elementRefusals = (
  element: SourceElement,
  path: string,
  recorded: ReadonlySet<SourceElement>,
): readonly Refusal[] => {
  const refusals: Refusal[] = [];
  if (element.namespace === ssmlNamespace) {
    refusals.push({ law: "dialect", path, why: `an SSML element, ssml:${element.local}` });
  }

  for (const attribute of element.attributes) {
    if (attribute.namespace !== "") {
      continue;
    }

    const { local } = attribute;
    const value = attribute.value.trim();
    const folded = value.toLowerCase();
    if (
      local.startsWith("data-tts-") ||
      local.startsWith("data-audio-") ||
      local === "delivery-mode" ||
      local === "data-speech"
    ) {
      refusals.push({ law: "dialect", path, why: `the read-aloud attribute ${local}` });
    }

    if ((local === "identifier" || local === "id") && folded.startsWith("tts-audio")) {
      refusals.push({ law: "dialect", path, why: `a tts-audio resource, ${local} "${value}"` });
    }

    if ((local === "src" || local === "data" || local === "href") && folded.includes("tts-audio")) {
      refusals.push({ law: "dialect", path, why: `a tts-audio file, ${local} "${value}"` });
    }
    if (local === "support" && speechSupports.has(folded) && !recorded.has(element)) {
      refusals.push({ law: "dialect", path, why: `a catalog card for speech, support "${value}"` });
    }

    if (
      local === "data-reading-type" &&
      folded === "computer-read-aloud" &&
      !recorded.has(element)
    ) {
      refusals.push({ law: "dialect", path, why: "a catalog entry for the computer's read-aloud" });
    }

    if (local === "data-qti-suppress-tts" && !suppressTokens.has(value)) {
      refusals.push({
        law: "silence",
        path,
        why: `data-qti-suppress-tts "${value}" is none of computer-read-aloud, screen-reader, all`,
      });
    }

    if (local === "data-ssml") {
      const alias = aliasOf(value);
      if (alias === undefined) {
        refusals.push({
          law: "dialect",
          path,
          why: `data-ssml ${value} is not the one stated reading, {"sub":{"alias":"…"}}`,
        });
      } else {
        for (const refusal of aliasRefusals(alias, path)) {
          refusals.push(refusal);
        }
      }
    }
  }

  return refusals;
};

/**
 * The refusals of the English and Sayable laws on one voiced part.
 *
 * @param part The part.
 * @returns Its refusals.
 */
const partRefusals = (part: VoicedPart): readonly Refusal[] => {
  if (part.lang === undefined) {
    return [{ law: "english", path: part.path, why: "no xml:lang reaches this said part" }];
  }

  if (!isEnglish(part.lang)) {
    return [{ law: "english", path: part.path, why: `this said part is in "${part.lang}"` }];
  }

  const said = read(part.spoken, part.document);

  return said.ok
    ? []
    : [
        {
          law: "sayable",
          path: part.path,
          why: `no reading of "${said.character}" in "${said.shown}"`,
        },
      ];
};

/**
 * Every refusal of the QC level on a document, an item's or a stimulus's, in document order: none
 * where it passes.
 *
 * @param document The document's source.
 * @returns Its refusals.
 */
export const qcOf = (document: SourceDocument): readonly Refusal[] => {
  const refusals: Refusal[] = [];
  const { cards } = spokenCardsOf(document);
  for (const { element, path } of walk(document)) {
    for (const refusal of [
      ...elementRefusals(element, path, cards),
      ...kindRefusals(element, path),
    ]) {
      refusals.push(refusal);
    }
  }
  const said = saidOf(document);
  for (const finding of said.findings) {
    switch (finding.kind) {
      case "hidden": {
        refusals.push({
          law: "silence",
          path: finding.path,
          why: 'aria-hidden="true" hides said text that data-qti-suppress-tts does not silence',
        });
        break;
      }
      case "math": {
        refusals.push({
          law: "sayable",
          path: finding.path,
          why: "a math with no alttext is said",
        });
        break;
      }
      case "printed": {
        refusals.push({
          law: "sayable",
          path: finding.path,
          why: "a printed variable's words are known only to an attempt",
        });
        break;
      }
      case "embed": {
        refusals.push({
          law: "sayable",
          path: finding.path,
          why: "an iframe shows another page, whose words no reading of this document holds",
        });
        break;
      }
      case "placeholder": {
        refusals.push({
          law: "sayable",
          path: finding.path,
          why: "an image's alt is a placeholder, a reference or a file name, no text alternative (WCAG 2.2 F30)",
        });
        break;
      }
      case "object": {
        refusals.push({
          law: "sayable",
          path: finding.path,
          why: "an object with no type holds text that is a picture's or fallback no page shows",
        });
        break;
      }
      case "inline": {
        refusals.push({
          law: "sayable",
          path: finding.path,
          why: "an inline feedback stands inside a sentence, whose words then depend on whether it shows",
        });
        break;
      }
      case "whole": {
        refusals.push({
          law: "silence",
          path: finding.path,
          why: "a silence by kind: it covers a whole item body, stimulus body or modal feedback",
        });
        break;
      }
      case "cover": {
        refusals.push({
          law: "stated",
          path: finding.path,
          why: "a stated reading over an interaction or a part of its own hides their words",
        });
        break;
      }
      case "label": {
        refusals.push({
          law: "sayable",
          path: finding.path,
          why: `${finding.attribute ?? ""} gives a second text a voice could read in place of what is said`,
        });
        break;
      }
      case "script": {
        refusals.push({
          law: "sayable",
          path: finding.path,
          why: "a superscript or subscript whose words its markup carries is said",
        });
        break;
      }
      case "lang": {
        if (!isEnglish(finding.lang ?? "")) {
          refusals.push({
            law: "english",
            path: finding.path,
            why: `said text inside a part is in "${finding.lang ?? ""}"`,
          });
        }

        break;
      }
      case "host": {
        refusals.push({
          law: "sayable",
          path: finding.path,
          why: "said text stands where no read-aloud control can stand",
        });
        break;
      }
      case "slot": {
        refusals.push({
          law: "sayable",
          path: finding.path,
          why: "an answer box a formula draws only while conditional content shows, or in a formula whose alttext says fewer blanks than it draws boxes",
        });
        break;
      }
      case "alike": {
        refusals.push({
          law: "silence",
          path: finding.path,
          why: "choices written apart are heard alike: mark them data-qti-suppress-tts",
        });
        break;
      }
      case "option": {
        refusals.push({
          law: "sayable",
          path: finding.path,
          why: "a drop-down's option no reading says: dashes alone, or a lone x beside an option with no letter or digit, which may be times or the letter",
        });
        break;
      }
      case "nested": {
        refusals.push({
          law: "sayable",
          path: finding.path,
          why: "a catalog is referenced inside an element read whole by one alternative, a figure that references a catalog or an element whose catalog holds a recording, so two alternatives stand for its words",
        });
        break;
      }
      case "enclosed": {
        refusals.push({
          law: "sayable",
          path: finding.path,
          why: "a part of its own stands inside an element read whole by one alternative, a figure that references a catalog or an element whose catalog holds a recording, whose one reading would say its words and hide its part",
        });
        break;
      }
      case "portion": {
        refusals.push({
          law: "recorded",
          path: finding.path,
          why: "an element whose catalog holds a recording does not say exactly one part: it stands inside a part said whole or a run of other words, or leaves more than one part under it that no recording inside it reads",
        });
        break;
      }
      case "twice": {
        refusals.push({
          law: "recorded",
          path: finding.path,
          why: "every part under an element whose catalog holds a recording is read by a recording inside it already, so two recordings stand for one part",
        });
        break;
      }
      case "alias": {
        break;
      }
    }
  }
  for (const part of voicedOf(said)) {
    for (const refusal of partRefusals(part)) {
      refusals.push(refusal);
    }
  }

  return refusals;
};

/**
 * The refusals of the Carded law on a document: one at each said part no recorded `spoken` card
 * reads (a voiced part, `VoicedPart` in `#plate/speech/said.ts`), which `data-qti-suppress-tts`
 * does not silence, since a silenced part is no said part. Held apart from {@link qcOf} while the
 * computer's laws over a voiced part's words stand beside it; the read-aloud verdict
 * (`saidSentences` in `#plate/speech/voiced.ts`) holds both.
 *
 * @param said What the document says.
 * @returns Its refusals.
 */
export const cardedRefusals = (said: Said): readonly Refusal[] =>
  voicedOf(said).map((part): Refusal => ({
    law: "carded",
    path: part.path,
    why: "a said part no recorded spoken card reads: give its element a catalog whose spoken card holds its recording, or silence it with data-qti-suppress-tts",
  }));

/**
 * The refusals of the dialect law on a package's manifest: a resource of type `pls` (a
 * pronunciation lexicon, implementation guide 5.2.1.8), and any element (a resource, a file, a
 * dependency) whose `identifier` or `href` names a `tts-audio` resource or file, each compared
 * case-insensitively.
 *
 * @param manifest The manifest's source.
 * @returns Its refusals.
 */
export const manifestRefusals = (manifest: SourceDocument): readonly Refusal[] => {
  const refusals: Refusal[] = [];
  for (const { element, path } of walk(manifest)) {
    for (const attribute of element.attributes) {
      if (attribute.namespace !== "") {
        continue;
      }

      const folded = attribute.value.trim().toLowerCase();
      if (element.local === "resource" && attribute.local === "type" && folded === "pls") {
        refusals.push({ law: "dialect", path, why: "a pronunciation lexicon (PLS) resource" });
      }

      if (
        (attribute.local === "identifier" || attribute.local === "href") &&
        folded.includes("tts-audio")
      ) {
        refusals.push({
          law: "dialect",
          path,
          why: `a tts-audio resource or file, ${attribute.local} "${attribute.value}"`,
        });
      }
    }
  }

  return refusals;
};
