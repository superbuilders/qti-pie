/**
 * The read-aloud QC level: our strict profile of QTI 3.0.1's spoken support, as computed facts
 * held by laws, each a refusal and never a warning. Every sound a candidate hears is a package
 * file the content names (Bjorn's ruling of 2026-12-09: "No just-in-time or real-time voiceover
 * anywhere. Every sound a student hears is a pre-existing media link baked into the content"), so
 * a document passes when each part it says (`saidOf`, `#plate/speech/said.ts`) is read by exactly
 * one recorded `spoken` card or silenced, every card is read, every Media interaction plays a
 * package file named by its digest, and it writes no other speech markup. Pure and synchronous.
 *
 * The laws, each a {@link Refusal}'s `law` (spec readings `read-aloud-recorded-cards` and
 * `baked-audio-only`):
 *
 * - **Carded** (`carded`): each said part the page can show is read by exactly one recorded `spoken`
 *   card (`spokenCardsOf` in `#plate/speech/spoken.ts`: one `qti-card-entry` for
 *   `computer-read-aloud` holding one `audio/webm` file of the package named `<sha256>.webm`), or
 *   silenced by `data-qti-suppress-tts`; never neither, never both; and no card is an orphan.
 * - **Recorded** (`recorded`): each element whose catalog holds a recording says exactly one part,
 *   its whole said content, which no part said whole holds and no run of other words shares, and
 *   stands inside no other such element; and no recording says words the page shows only at times
 *   (a printed variable, an inline feedback inside its sentence, a box a formula draws only while
 *   conditional content shows).
 * - **Silence** (`silence`): a part is silent only where `data-qti-suppress-tts` is
 *   `computer-read-aloud` or `all` on it or an ancestor (implementation guide 5.2.1 and 5.2.1.9),
 *   the attribute's value one of the shared vocabulary's three tokens wherever it is written; an
 *   `aria-hidden="true"` that would hide said text stands only where the same content is
 *   suppressed; and no silence covers a whole item, its body, or any feedback.
 * - **Host** (`host`): every said part stands where a read-aloud control can.
 * - **Media** (`media`): a Media interaction keeps its own media as QTI 3.0.1 models it (information
 *   model 5.92), and each `source` of its `audio` or `video`, and its `object`'s `data`, is a
 *   package file named by the SHA-256 of its bytes (`<sha256>.<extension>`); no `audio`, `video` or
 *   `object` of audio or video stands outside a Media interaction.
 * - **Dialect** (`dialect`), an allowlist: the only speech markup a document writes is
 *   `data-qti-suppress-tts` and a recorded card's `support="spoken"` and
 *   `data-reading-type="computer-read-aloud"`. Refused: an element of the SSML namespace, any
 *   `data-ssml`, any other card for speech (`spoken`, `text-to-speech`,
 *   `audio-text-synchronization`, `ssml`), a `data-reading-type` anywhere else, an identifier or id
 *   of a `tts-audio` resource or a `tts-audio` file, the attributes `data-tts-*`, `data-audio-*`,
 *   `delivery-mode` and `data-speech`; and in a package's manifest a PLS lexicon or a `tts-audio`
 *   resource ({@link manifestRefusals}).
 *
 * @module
 */
import { regex } from "arkregex";
import type { SourceDocument, SourceElement } from "#plate/document/source.ts";
import { qtiNamespace, ssmlNamespace, walk } from "#plate/document/source.ts";
import { classifyUrl } from "#plate/model/url.ts";
import { saidOf, uncardedOf } from "#plate/speech/said.ts";
import { digestNamed, spokenCardsOf } from "#plate/speech/spoken.ts";

/**
 * A law of the QC level a document breaks, where, and why, in words a reviewer reads: the element
 * path (`walk`'s, `#plate/document/source.ts`), the law, and the fact.
 */
export interface Refusal {
  readonly law: "carded" | "dialect" | "host" | "media" | "recorded" | "silence";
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
 * The refusals of the dialect and silence laws on one element: what it writes, read off its own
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

    if (local === "data-ssml") {
      refusals.push({
        law: "dialect",
        path,
        why: "data-ssml, pronunciation guidance for a computer voice, which no page has: a part's words are its recording's",
      });
    }

    if ((local === "identifier" || local === "id") && folded.startsWith("tts-audio")) {
      refusals.push({ law: "dialect", path, why: `a tts-audio resource, ${local} "${value}"` });
    }

    if ((local === "src" || local === "data" || local === "href") && folded.includes("tts-audio")) {
      refusals.push({ law: "dialect", path, why: `a tts-audio file, ${local} "${value}"` });
    }

    if (local === "support" && speechSupports.has(folded) && !recorded.has(element)) {
      refusals.push({
        law: "dialect",
        path,
        why: `a catalog card for speech that is no recording, support "${value}": a recorded spoken card holds one computer-read-aloud entry of one audio/webm file named by its SHA-256`,
      });
    }

    if (
      local === "data-reading-type" &&
      folded === "computer-read-aloud" &&
      !recorded.has(element)
    ) {
      refusals.push({ law: "dialect", path, why: "a reading type outside a recorded spoken card" });
    }

    if (local === "data-qti-suppress-tts" && !suppressTokens.has(value)) {
      refusals.push({
        law: "silence",
        path,
        why: `data-qti-suppress-tts "${value}" is none of computer-read-aloud, screen-reader, all`,
      });
    }
  }

  return refusals;
};

/**
 * The media elements that sound.
 */
const sounding: ReadonlySet<string> = new Set(["audio", "video"]);

/**
 * The media types of an `object` that sounds.
 */
const soundingType = regex("^(?:audio|video)/", "u");

/**
 * Tell whether a URL is a package file named by its digest: a package path whose last segment is
 * 64 lowercase hex digits and an extension (`digestNamed` in `#plate/speech/spoken.ts`).
 *
 * @param href The URL as written.
 * @returns Whether it is.
 */
const isDigestFile = (href: string): boolean =>
  classifyUrl("resource", href.trim()).kind === "package" && digestNamed.test(href.trim());

/**
 * The refusals of the Media law over a document: each `source` of an `audio` or `video` inside a
 * `qti-media-interaction`, and its `object`'s `data`, a package file named by its digest; and no
 * `audio`, `video`, or `object` of an audio or video type, outside one.
 *
 * @param document The document.
 * @returns Its refusals.
 */
const mediaRefusals = (document: SourceDocument): readonly Refusal[] => {
  const refusals: Refusal[] = [];
  for (const { element, path } of walk(document)) {
    if (element.namespace !== qtiNamespace) {
      continue;
    }

    const inMedia = path.split("/").some((step) => step.startsWith("qti-media-interaction"));
    const type = element.attributes.find((each) => each.local === "type")?.value.trim() ?? "";
    const soundingObject = element.local === "object" && soundingType.test(type);
    if (!inMedia && (sounding.has(element.local) || soundingObject)) {
      refusals.push({
        law: "media",
        path,
        why: `a ${element.local} outside a Media interaction: every sound plays through read-aloud's card or a Media interaction`,
      });
    }

    const named =
      element.local === "source" ? "src" : element.local === "object" ? "data" : undefined;
    const value =
      named === undefined
        ? undefined
        : element.attributes.find((each) => each.namespace === "" && each.local === named)?.value;
    if (inMedia && value !== undefined && !isDigestFile(value)) {
      refusals.push({
        law: "media",
        path,
        why: `a Media interaction's ${named} "${value}" is no package file named by the SHA-256 of its bytes, media/<sha256>.<extension>`,
      });
    }
  }

  return refusals;
};

/**
 * The law and the words of each finding of the part finder (`Finding` in `#plate/speech/said.ts`).
 */
const findingLaws = {
  both: [
    "carded",
    "an element whose catalog holds a recording is silenced too: a said part is carded or silenced, never both",
  ],
  enclosed: [
    "recorded",
    "a part of its own stands inside an element read whole by one alternative, a figure that references a catalog or an element whose catalog holds a recording, whose one reading would say its words and hide its part",
  ],
  hidden: [
    "silence",
    'aria-hidden="true" hides said text that data-qti-suppress-tts does not silence',
  ],
  host: ["host", "said text stands where no read-aloud control can stand"],
  inline: [
    "recorded",
    "an inline feedback stands inside a sentence, whose words then depend on whether it shows, so no one recording says them",
  ],
  nested: [
    "recorded",
    "a catalog is referenced inside an element read whole by one alternative, so two alternatives stand for its words",
  ],
  orphan: ["carded", "a catalog's recorded spoken card no said part reads"],
  portion: [
    "recorded",
    "an element whose catalog holds a recording does not say exactly one part: it stands inside a part said whole or a run of other words, or leaves more than one part under it that no recording inside it reads",
  ],
  printed: [
    "recorded",
    "a printed variable's words are known only to an attempt, so no recording made before it says them",
  ],
  slot: [
    "recorded",
    "an answer box a formula draws only while conditional content shows, so its sentence's words depend on what the page shows",
  ],
  twice: [
    "recorded",
    "every part under an element whose catalog holds a recording is read by a recording inside it already, so two recordings stand for one part",
  ],
  whole: [
    "silence",
    "a silence by kind: it covers a whole item body, stimulus body or modal feedback",
  ],
} as const satisfies Record<string, readonly [Refusal["law"], string]>;

/**
 * Every refusal of the QC level on a document, an item's, a stimulus's or a test's, in document
 * order: none where it passes.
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
    const [law, why] = findingLaws[finding.kind];
    refusals.push({ law, path: finding.path, why });
  }

  for (const part of uncardedOf(said)) {
    refusals.push({
      law: "carded",
      path: part.path,
      why: "a said part no recorded spoken card reads: give its element a catalog whose spoken card holds its recording, or silence it with data-qti-suppress-tts",
    });
  }

  for (const refusal of mediaRefusals(document)) {
    refusals.push(refusal);
  }

  return refusals;
};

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
