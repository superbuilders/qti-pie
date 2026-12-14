/**
 * Alpha's read-aloud check (`#plate/alpha/read-aloud-recorded.ts`) over synthetic tests, each built
 * from generated lists of parts, each case one assertion:
 *
 * - **Cards.** Every card element in every place it stands (a choice, an inline choice, a gap text, a
 *   match's first or second set, an associate interaction), its words as text, an `img`'s `alt` or
 *   a `math`'s `alttext`, silenced on itself, inside it, on its interaction or not at all, and its
 *   recording absent, unnamed, or written `http:`, `https:`, relative, `javascript:` or `data:`.
 * - **Host.** A said part of every kind is unplayable exactly when the host's `played` leaves its
 *   kind out, a passage's for any item reaching it, and `played` is given each item's identifier,
 *   markup and the host's record. The suite's host is a synthetic fixture.
 * - **Said labels.** An element naming a catalog of its own in every place it stands (a body's
 *   paragraph or span, a gap match's content, a prompt, an interaction itself), its words said each
 *   way, marked on itself, inside it, around it or not at all, its recording absent or in each
 *   form; a label inside a card, a label inside a label, an interaction inside a label, and an item
 *   whose only words are a label's.
 * - **Label attributes.** A hotspot's and an associable hotspot's `hotspot-label` and an End
 *   Attempt's `title`.
 * - **Recordings.** A card's file is a recording only as `../media/<sha256>.webm`, typed `audio/webm`
 *   and read `computer-read-aloud`: every near miss of the reference (an absolute URL, an uppercase
 *   or 63-digit digest, `.mp3`, `./media/`, `media/`), of its type and of its reading type is
 *   none.
 * - **Stem.** A stem said as text, a picture's `alt`, a formula's `alttext` or a prompt, silenced or
 *   not, naming `audio-stem` or not, its recording in each form, and AlphaTest's legacy resource.
 * - **Shown.** Feedback of every kind never demands a recording; a rubric block for the candidate
 *   demands one, and one for another view is neither said nor shown and refuses nothing, over
 *   Alpha's Writing essay with its scorer rubric (`fixtures/writing/essay.xml`, the form AlphaTest
 *   delivers).
 * - **Passage.** Every heading and paragraph said, silenced or absent, its title's card on its first
 *   heading and its content's on its `qti-stimulus-body`, each in every form, a passage beside
 *   another, every legacy carrier (a `tts-audio` catalog's `qti-html-content`, a `qti-resource`,
 *   with and without `-0`, a card of an absolute URL) refused, and every markup form the deployed
 *   reader reads apart.
 * - **Forms.** Every form a recording or a card is written in that the player's reader reads apart,
 *   and every markup that makes a document ambiguous.
 * - **Documents.** An absent, ill-formed or bodiless document, a test reaching no item or a section
 *   reference, and an item reached twice.
 * - **Linear.** Hostile tests of every kind are checked with work linear in their size, counted by
 *   the check itself (`readAloudWork`), never by a clock.
 *
 * Every word and URL is made up for the suite.
 *
 * @module
 */
import { readFileSync } from "node:fs";
import { regex } from "arkregex";
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter } from "effect";
import { shownItemBody } from "#plate/alpha/body-flow.ts";
import { sharedVocabulary } from "#plate/test/inputs.ts";
import { tables } from "#plate/validate/tables.ts";
import { inCache } from "@qti-pie/inputs/cache.ts";
import type {
  SaidElement,
  PartKind,
  PlayedItem,
  PlayedParts,
  ReadAloudInput,
  ReadAloudRefusal,
  StimulusRecord,
} from "#plate/alpha/read-aloud-recorded.ts";
import {
  readAloudRecorded,
  readAloudRefusals,
  readAloudWork,
  saidCatalogsOf,
  saidPartsIn,
  saidPartsWork,
} from "#plate/alpha/read-aloud-recorded.ts";

/**
 * Every pair of a value of `first` and a value of `second`, in order: the finite space of two
 * lists, nested for more.
 *
 * @param first - The first list.
 * @param second - The second list.
 * @returns Each pair.
 */
const pairs = <A, B>(
  first: ReadonlyArray<A>,
  second: ReadonlyArray<B>,
): ReadonlyArray<readonly [A, B]> =>
  first.flatMap((a) => second.map((b): readonly [A, B] => [a, b]));

/**
 * The forms a spoken card's file is written in: the one recording, `../media/<sha256>.webm`, and
 * every near miss of it, an absolute URL, other digests, other extensions and other paths among
 * them.
 */
const forms = [
  "digest",
  "https",
  "http",
  "uppercase digest",
  "63-digit digest",
  "mp3",
  "./media/",
  "media/",
  "javascript",
  "data",
] as const;

/**
 * One of {@link forms}.
 */
type Form = (typeof forms)[number];

/**
 * A take's SHA-256, made up for the suite: 64 lowercase hex digits.
 */
const digest = "0123456789abcdef".repeat(4);

/**
 * Each form's reference.
 */
const referenceOf: Readonly<Record<Form, string>> = {
  "./media/": `./media/${digest}.webm`,
  "63-digit digest": `../media/${digest.slice(1)}.webm`,
  data: "data:audio/webm;base64,AAAA",
  digest: `../media/${digest}.webm`,
  http: "http://example.test/audio/take.webm",
  https: "https://example.test/audio/take.webm",
  javascript: "javascript:void(0)",
  "media/": `media/${digest}.webm`,
  mp3: `../media/${digest}.mp3`,
  "uppercase digest": `../media/${digest.toUpperCase()}.webm`,
};

/**
 * Whether the deployed player plays a form: the media digest alone.
 *
 * @param form - The form.
 * @returns Whether it does.
 */
const plays = (form: string): boolean => form === "digest";

/**
 * The two tokens of QTI's shared vocabulary that keep the computer's voice off a part.
 */
const silencingTokens: ReadonlySet<string> = new Set(["computer-read-aloud", "all"]);

/**
 * Whether a `data-qti-suppress-tts` value silences: its list names one of
 * {@link silencingTokens}.
 *
 * @param value - The value.
 * @returns Whether it does.
 */
const silencesWith = (value: string): boolean =>
  value.split(" ").some((token) => silencingTokens.has(token));

/**
 * A spoken card's catalog holding one file.
 *
 * @param id - The catalog's id.
 * @param reference - The file.
 * @returns The catalog.
 */
const catalogOf = (id: string, reference: string): string =>
  `<qti-catalog id="${id}"><qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud"><qti-file-href mime-type="audio/webm">${reference}</qti-file-href></qti-card-entry></qti-card></qti-catalog>`;

/**
 * The stem every case not about the stem says, named and recorded.
 */
const recordedStem = '<p data-catalog-idref="audio-stem">Which one is red?</p>';

/**
 * The stem's catalog, recorded.
 */
const stemCatalog = catalogOf("audio-stem", referenceOf.digest);

/**
 * A recorded simple choice, its catalog beside it.
 */
const recordedChoice = Object.freeze({
  body: '<qti-choice-interaction response-identifier="R" max-choices="1"><qti-simple-choice identifier="K" data-catalog-idref="audio-K">A kite</qti-simple-choice></qti-choice-interaction>',
  catalog: catalogOf("audio-K", referenceOf.digest),
});

/**
 * An item.
 *
 * @param identifier - Its identifier.
 * @param body - Its body's inside.
 * @param catalogs - Its catalogs.
 * @param around - Markup outside its body: its stimulus references, a modal feedback, a resource.
 * @returns The item.
 */
const itemOf = (identifier: string, body: string, catalogs: string, around: string): string =>
  `<?xml version="1.0" encoding="UTF-8"?><qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${identifier}" title="Made up" adaptive="false" time-dependent="false">${around}<qti-response-declaration identifier="R" cardinality="single" base-type="identifier"/><qti-item-body>${body}</qti-item-body><qti-catalog-info>${catalogs}</qti-catalog-info></qti-assessment-item>`;

/**
 * A test reaching the items, in one section.
 *
 * @param identifiers - The items' identifiers.
 * @returns The test.
 */
const testOf = (identifiers: ReadonlyArray<string>): string =>
  `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="t" title="Made up"><qti-test-part identifier="p" navigation-mode="linear" submission-mode="individual"><qti-assessment-section identifier="s" title="S" visible="true">${identifiers.map((identifier) => `<qti-assessment-item-ref identifier="${identifier}" href="items/${identifier}.xml"/>`).join("")}</qti-assessment-section></qti-test-part></qti-assessment-test>`;

/**
 * A test of one item and no stimulus.
 *
 * @param item - The item, identified `i`.
 * @returns The input.
 */
const oneItem = (item: string): ReadAloudInput<null> => inputOf(testOf(["i"]), [["i", item]], []);

/**
 * An input of a test, its items' markup by identifier, each with no host record, and its stimuli.
 *
 * @param test - The test.
 * @param items - Each item's identifier and markup.
 * @param stimuli - Each stimulus's identifier and record.
 * @returns The input.
 */
const inputOf = (
  test: string,
  items: ReadonlyArray<readonly [string, string]>,
  stimuli: ReadonlyArray<readonly [string, StimulusRecord]>,
): ReadAloudInput<null> => ({
  items: new Map(items.map(([identifier, xml]) => [identifier, { host: null, xml }])),
  stimuli: new Map(stimuli),
  test,
});

/**
 * Every part kind.
 */
const allParts: ReadonlyArray<PartKind> = [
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
];

/**
 * The part kinds the suite's synthetic host leaves unplayed: a gap text's, an associate
 * interaction's choice's and an interaction's label's.
 */
const unplayedParts: ReadonlySet<PartKind> = new Set<PartKind>([
  "gap-text",
  "associate-choice",
  "interaction-label",
]);

/**
 * The part kinds the suite's synthetic host plays: every kind but {@link unplayedParts}.
 */
const playedParts: ReadonlySet<PartKind> = new Set(
  allParts.filter((kind) => !unplayedParts.has(kind)),
);

/**
 * The suite's synthetic host: it plays {@link playedParts} for every item.
 *
 * @returns The kinds.
 */
const hostPlays: PlayedParts<null> = () => playedParts;

/**
 * A refusal as the suite compares it: its code, document and part.
 *
 * @param refusal - The refusal.
 * @returns It in words.
 */
const keyOf = (refusal: Pick<ReadAloudRefusal, "code" | "document" | "where">): string =>
  refusal.code === "form-ambiguous"
    ? `${refusal.code} ${refusal.document}`
    : `${refusal.code} ${refusal.document} ${refusal.where}`;

/**
 * The refusals of an input as the suite compares them.
 *
 * @param input - The input.
 * @returns Each refusal's key.
 */
const keysOf = (input: ReadAloudInput<null>): ReadonlyArray<string> =>
  readAloudRefusals(input, hostPlays).map(keyOf);

/**
 * The places a card stands, by name.
 */
const placeNames = [
  "a choice",
  "an inline choice",
  "a gap text",
  "a match's second set",
  "a match's first set",
  "an associate interaction",
] as const;

/**
 * One of {@link placeNames}.
 */
type PlaceName = (typeof placeNames)[number];

/**
 * A place a card stands: its element, the kind of part it is there, and the interaction around
 * it, given the card and the interaction's attributes.
 */
interface Place {
  /**
   * The card element.
   */
  readonly local: string;
  /**
   * The kind of part the card is there.
   */
  readonly kind: PartKind;
  /**
   * The interaction holding the card.
   */
  readonly wrap: (card: string, attributes: string) => string;
}

/**
 * Each place a card stands.
 */
const places: Readonly<Record<PlaceName, Place>> = {
  "a choice": {
    kind: "simple-choice",
    local: "qti-simple-choice",
    wrap: (card, attributes) =>
      `<qti-choice-interaction response-identifier="R" max-choices="1"${attributes}>${card}</qti-choice-interaction>`,
  },
  "a gap text": {
    kind: "gap-text",
    local: "qti-gap-text",
    wrap: (card, attributes) =>
      `<qti-gap-match-interaction response-identifier="R" max-associations="1"${attributes}>${card}<p>A <qti-gap identifier="G"/> flies.</p></qti-gap-match-interaction>`,
  },
  "a match's first set": {
    kind: "associable-choice",
    local: "qti-simple-associable-choice",
    wrap: (card, attributes) =>
      `<qti-match-interaction response-identifier="R" max-associations="1"${attributes}><qti-simple-match-set>${card}</qti-simple-match-set><qti-simple-match-set><qti-simple-associable-choice identifier="Z" match-max="1" data-qti-suppress-tts="all">Zebra</qti-simple-associable-choice></qti-simple-match-set></qti-match-interaction>`,
  },
  "a match's second set": {
    kind: "associable-choice",
    local: "qti-simple-associable-choice",
    wrap: (card, attributes) =>
      `<qti-match-interaction response-identifier="R" max-associations="1"${attributes}><qti-simple-match-set><qti-simple-associable-choice identifier="Z" match-max="1" data-qti-suppress-tts="all">Zebra</qti-simple-associable-choice></qti-simple-match-set><qti-simple-match-set>${card}</qti-simple-match-set></qti-match-interaction>`,
  },
  "an associate interaction": {
    kind: "associate-choice",
    local: "qti-simple-associable-choice",
    wrap: (card, attributes) =>
      `<qti-associate-interaction response-identifier="R" max-associations="1"${attributes}>${card}</qti-associate-interaction>`,
  },
  "an inline choice": {
    kind: "inline-choice",
    local: "qti-inline-choice",
    wrap: (card, attributes) =>
      `<p>It is a <qti-inline-choice-interaction response-identifier="R"${attributes}>${card}</qti-inline-choice-interaction>.</p>`,
  },
};

/**
 * The ways a part says something, by name.
 */
const saidNames = ["alt", "alttext", "latex", "text"] as const;

/**
 * The ways a part says something.
 */
const saidAs: Readonly<Record<(typeof saidNames)[number], string>> = {
  alt: '<img src="kite.png" alt="a red kite"/>',
  alttext: '<math xmlns="http://www.w3.org/1998/Math/MathML" alttext="two plus two"></math>',
  latex: '<span data-latex="x &gt; 3"></span>',
  text: "A red kite",
};

/**
 * Where a card's silencing mark stands.
 */
const markPlaces = ["the card", "inside the card", "its interaction"] as const;

/**
 * The values a silencing mark is written with.
 */
const markValues = [
  "all",
  "computer-read-aloud",
  "screen-reader computer-read-aloud",
  "screen-reader",
] as const;

/**
 * A card's silencing: none, or a mark of a value in a place.
 */
type Silence = "none" | readonly [(typeof markPlaces)[number], (typeof markValues)[number]];

/**
 * A card no mark silences.
 */
const unsilenced: Silence = "none";

/**
 * Every silencing of a card.
 */
const silences: ReadonlyArray<Silence> = [unsilenced, ...pairs(markPlaces, markValues)];

/**
 * Whether a silencing silences the card: a mark on it or inside it whose value silences; its
 * interaction's never does, as the player reads only the card's own tag.
 *
 * @param silence - The silencing.
 * @returns Whether it does.
 */
const silent = (silence: Silence): boolean =>
  silence !== "none" && silence[0] !== "its interaction" && silencesWith(silence[1]);

/**
 * How a card names its recording: a catalog in a form, a catalog the item does not hold, or none.
 */
const cardRecordings = [...forms, "no catalog", "no idref"] as const;

/**
 * A card standing in a place, identified `C`, of the attributes and words given.
 *
 * @param place - Where it stands.
 * @param attributes - Its attributes after its identifier and match limit.
 * @param words - What it holds.
 * @returns The card.
 */
const cardIn = (place: PlaceName, attributes: string, words: string): string => {
  const { local } = places[place];
  const matched = local === "qti-gap-text" || local === "qti-simple-associable-choice";
  return `<${local} identifier="C"${matched ? ' match-max="1"' : ""}${attributes}>${words}</${local}>`;
};

/**
 * The item of a card case.
 *
 * @param place - Where the card stands.
 * @param said - How it says its words.
 * @param silence - Its silencing.
 * @param recording - How it names its recording.
 * @returns The item.
 */
const cardItem = (
  place: PlaceName,
  said: (typeof saidNames)[number],
  silence: Silence,
  recording: (typeof cardRecordings)[number],
): string => {
  const mark = silence === "none" ? "" : ` data-qti-suppress-tts="${silence[1]}"`;
  const where = silence === "none" ? "" : silence[0];
  const idref = recording === "no idref" ? "" : ' data-catalog-idref="audio-C"';
  const words = where === "inside the card" ? `<span${mark}>${saidAs[said]}</span>` : saidAs[said];
  const card = cardIn(place, `${idref}${where === "the card" ? mark : ""}`, words);
  const catalog =
    recording === "no catalog" || recording === "no idref"
      ? ""
      : catalogOf("audio-C", referenceOf[recording]);
  return itemOf(
    "i",
    `${recordedStem}${places[place].wrap(card, where === "its interaction" ? mark : "")}`,
    `${stemCatalog}${catalog}`,
    "",
  );
};

/**
 * The refusals of a card case.
 *
 * @param place - Where the card stands.
 * @param silence - Its silencing.
 * @param recording - How it names its recording.
 * @returns The refusals' keys.
 */
const cardRefusals = (
  place: PlaceName,
  silence: Silence,
  recording: (typeof cardRecordings)[number],
): ReadonlyArray<string> =>
  silent(silence)
    ? []
    : !playedParts.has(places[place].kind)
      ? ["part-unplayable i C"]
      : plays(recording)
        ? []
        : ["part-unrecorded i C"];

/**
 * Every card case.
 */
const cardCases = pairs(pairs(pairs(placeNames, saidNames), silences), cardRecordings);

/**
 * A silencing or a mark in words.
 *
 * @param silence - The silencing or mark: none, or its place and value.
 * @returns The words.
 */
const silenceWords = (silence: "none" | readonly [string, string]): string =>
  silence === "none" ? "nothing" : `"${silence[1]}" on ${silence[0]}`;

describe("a test's read-aloud, each card", () => {
  for (const [[[place, said], silence], recording] of cardCases) {
    it(`${place} said as ${said}, silenced by ${silenceWords(silence)}, recording ${recording}`, () => {
      assert.deepStrictEqual(
        keysOf(oneItem(cardItem(place, said, silence, recording))),
        cardRefusals(place, silence, recording),
      );
    });
  }
});

describe("a test's read-aloud is recorded exactly when it has no refusal", () => {
  for (const [[[place, said], silence], recording] of cardCases) {
    it(`${place} said as ${said}, silenced by ${silenceWords(silence)}, recording ${recording}`, () => {
      assert.strictEqual(
        readAloudRecorded(oneItem(cardItem(place, said, silence, recording)), hostPlays),
        cardRefusals(place, silence, recording).length === 0,
      );
    });
  }
});

/**
 * Every set of some of the kinds given: with or without each.
 *
 * @param kinds - The kinds.
 * @returns Each set.
 */
const subsetsOf = (kinds: ReadonlyArray<PartKind>): ReadonlyArray<ReadonlySet<PartKind>> =>
  kinds.reduce<ReadonlyArray<ReadonlySet<PartKind>>>(
    (sets, kind) => sets.concat(sets.map((set) => new Set([...set, kind]))),
    [new Set<PartKind>()],
  );

/**
 * Every set of the part kinds an item's stem and its card make: with or without each.
 */
const kindSets: ReadonlyArray<ReadonlySet<PartKind>> = subsetsOf([
  "stem",
  "simple-choice",
  "inline-choice",
  "gap-text",
  "associable-choice",
  "associate-choice",
]);

describe("a said stem or card is unplayable exactly when the host's player does not play its kind", () => {
  for (const [place, kinds] of pairs(placeNames, kindSets)) {
    it(`${place}, the host playing ${[...kinds].join(", ") || "no kind"}`, () => {
      const card = cardIn(place, ' data-catalog-idref="audio-C"', "A kite");

      assert.deepStrictEqual(
        readAloudRefusals(
          oneItem(
            itemOf(
              "i",
              `${recordedStem}${places[place].wrap(card, "")}`,
              `${stemCatalog}${catalogOf("audio-C", referenceOf.digest)}`,
              "",
            ),
          ),
          () => kinds,
        ).map(keyOf),
        [
          ...(kinds.has("stem") ? [] : ["part-unplayable i stem"]),
          ...(kinds.has(places[place].kind) ? [] : ["part-unplayable i C"]),
        ],
      );
    });
  }
});

/**
 * The passage parts a host may play for an item.
 */
const passageKindSets: ReadonlyArray<ReadonlySet<PartKind>> = subsetsOf([
  "passage-title",
  "passage-content",
]);

describe("a said passage part is unplayable when the host's player does not play it for any item reaching it", () => {
  for (const [first, second] of pairs(passageKindSets, passageKindSets)) {
    it(`two items reach a passage, one playing ${[...first].join(", ") || "no passage part"}, the other ${[...second].join(", ") || "none"}`, () => {
      const item = (identifier: string): readonly [string, string] => [
        identifier,
        itemOf(
          identifier,
          `${recordedStem}${recordedChoice.body}`,
          `${stemCatalog}${recordedChoice.catalog}`,
          '<qti-assessment-stimulus-ref identifier="S" href="s.xml"/>',
        ),
      ];
      const input = inputOf(
        testOf(["i", "j"]),
        [item("i"), item("j")],
        [
          [
            "S",
            {
              xml: cardedStimulusOf("S", "<h2>The Fox</h2><p>A fox ran home.</p>", {
                content: "digest",
                title: "digest",
              }),
            },
          ],
        ],
      );
      const both = (kind: PartKind): boolean => first.has(kind) && second.has(kind);

      assert.deepStrictEqual(
        readAloudRefusals(
          input,
          ({ identifier }) =>
            new Set(
              [...playedParts]
                .filter((kind) => !kind.startsWith("passage-"))
                .concat([...(identifier === "i" ? first : second)]),
            ),
        ).map(keyOf),
        [
          ...(both("passage-title") ? [] : ["part-unplayable S title"]),
          ...(both("passage-content") ? [] : ["part-unplayable S content"]),
        ],
      );
    });
  }
});

describe("a host whose player voices nothing in a test refuses every said part of it", () => {
  for (const said of ["the stem", "a choice", "a passage"].values()) {
    it(`a test whose ${said} is said and recorded, the host playing nothing`, () => {
      const input =
        said === "a passage"
          ? onePassage(
              cardedStimulusOf("S", "<p>A fox ran home.</p>", {
                content: "digest",
                title: "absent",
              }),
            )
          : oneItem(
              itemOf(
                "i",
                said === "the stem"
                  ? `${recordedStem}<p><qti-text-entry-interaction response-identifier="R"/></p>`
                  : recordedChoice.body,
                `${stemCatalog}${recordedChoice.catalog}`,
                "",
              ),
            );

      assert.deepStrictEqual(
        readAloudRefusals(input, () => new Set()).map(keyOf),
        said === "the stem"
          ? ["part-unplayable i stem"]
          : said === "a choice"
            ? ["part-unplayable i K"]
            : ["part-unplayable i stem", "part-unplayable i K", "part-unplayable S content"],
      );
    });
  }
});

/**
 * The host records the suite hands its items, each opaque to the check.
 */
const hostRecords: ReadonlyArray<{ readonly type: string; readonly fluency: boolean }> = pairs(
  ["choice", "gap-match"],
  [false, true],
).map(([type, fluency]) => ({ fluency, type }));

describe("a passage the host's serve delivers with no recording is unplayable, as the host says", () => {
  for (const reference of [false, true].values()) {
    it(`a passage holding a PDF link, the host ${reference ? "delivering it as a reference document" : "playing it"}`, () => {
      const passage = cardedStimulusOf(
        "S",
        '<p>Read the passage. Source: <a href="https://example.test/source.pdf">PDF</a></p>',
        { content: "digest", title: "absent" },
      );
      const xml = itemOf(
        "i",
        `${recordedStem}${recordedChoice.body}`,
        `${stemCatalog}${recordedChoice.catalog}`,
        '<qti-assessment-stimulus-ref identifier="S" href="s.xml"/>',
      );

      assert.deepStrictEqual(
        readAloudRefusals(
          {
            items: new Map([["i", { host: { reference }, xml }]]),
            stimuli: new Map([["S", { xml: passage }]]),
            test: testOf(["i"]),
          },
          ({ host }) =>
            host.reference
              ? new Set([...playedParts].filter((kind) => !kind.startsWith("passage-")))
              : playedParts,
        ).map(keyOf),
        reference ? ["part-unplayable S content"] : [],
      );
    });
  }
});

describe("the host's played is given each item's identifier, markup and the host's record", () => {
  for (const host of hostRecords) {
    it(`a record typed ${host.type}, fluency ${String(host.fluency)}`, () => {
      const xml = itemOf(
        "i",
        `${recordedStem}${recordedChoice.body}`,
        `${stemCatalog}${recordedChoice.catalog}`,
        "",
      );
      const given: Array<PlayedItem<typeof host>> = [];
      readAloudRefusals(
        { items: new Map([["i", { host, xml }]]), stimuli: new Map(), test: testOf(["i"]) },
        (item) => {
          given.push(item);
          return playedParts;
        },
      );

      assert.deepStrictEqual(given, [{ host, identifier: "i", xml }]);
    });
  }
});

/**
 * The labelled elements, whose label attribute the player shows and plays no recording for, each
 * written with its label and its own attributes.
 */
const labelledElements: Readonly<Record<string, (label: string, attributes: string) => string>> = {
  "a hotspot's hotspot-label": (label, attributes) =>
    `<qti-hotspot-interaction response-identifier="R" max-choices="1"><img src="map.png" alt=""/><qti-hotspot-choice identifier="H" shape="circle" coords="1,1,1"${label === "" ? "" : ` hotspot-label="${label}"`}${attributes}/></qti-hotspot-interaction>`,
  "an End Attempt's title": (label, attributes) =>
    `<p>Done? <qti-end-attempt-interaction response-identifier="H"${label === "" ? "" : ` title="${label}"`}${attributes}/></p>`,
  "an associable hotspot's hotspot-label": (label, attributes) =>
    `<qti-graphic-associate-interaction response-identifier="R" max-associations="1"><img src="map.png" alt=""/><qti-associable-hotspot identifier="H" shape="circle" coords="1,1,1" match-max="1"${label === "" ? "" : ` hotspot-label="${label}"`}${attributes}/></qti-graphic-associate-interaction>`,
};

describe("a said label attribute is unplayable", () => {
  for (const [[name, label], mark] of pairs(
    pairs(Object.keys(labelledElements), ["", "  ", "the lake"]),
    ["", "all", "screen-reader"],
  )) {
    it(`${name} ${label === "" ? "absent" : label.trim() === "" ? "blank" : "written"}, marked ${mark === "" ? "nothing" : mark}`, () => {
      const attributes = mark === "" ? "" : ` data-qti-suppress-tts="${mark}"`;

      assert.deepStrictEqual(
        keysOf(
          oneItem(
            itemOf(
              "i",
              `${recordedStem}${(labelledElements[name] ?? (() => ""))(label, attributes)}`,
              stemCatalog,
              "",
            ),
          ),
        ),
        label.trim() !== "" && !silencesWith(mark) ? ["part-unplayable i H"] : [],
      );
    });
  }
});

/**
 * The places a said label stands, by name.
 */
const labelPlaceNames = [
  "a body's paragraph",
  "a body's span",
  "a gap match's content",
  "a gap match's prompt",
  "a choice interaction's prompt",
  "an interaction itself",
] as const;

/**
 * One of {@link labelPlaceNames}.
 */
type LabelPlaceName = (typeof labelPlaceNames)[number];

/**
 * The silenced choice a choice interaction holding a label holds, so that the label alone speaks
 * in it.
 */
const silencedChoice =
  '<qti-simple-choice identifier="K" data-qti-suppress-tts="all">A kite</qti-simple-choice>';

/**
 * The silenced gap text a gap match interaction holding a label holds, so that the label alone
 * speaks in it.
 */
const silencedGapText =
  '<qti-gap-text identifier="T" match-max="1" data-qti-suppress-tts="all">kite</qti-gap-text>';

/**
 * Markup held alone by an element of the attributes given, or the markup itself where they are
 * empty.
 *
 * @param local - The element's name.
 * @param attributes - Its attributes.
 * @param inner - The markup.
 * @returns The markup, held or not.
 */
const heldIn = (local: string, attributes: string, inner: string): string =>
  attributes === "" ? inner : `<${local}${attributes}>${inner}</${local}>`;

/**
 * A span label naming catalog `audio-L`.
 *
 * @param words - What it says.
 * @param attributes - Its attributes after its catalog's.
 * @returns The span.
 */
const spanLabel = (words: string, attributes: string): string =>
  `<span data-catalog-idref="audio-L"${attributes}>${words}</span>`;

/**
 * A place a said label stands: the kind of part it is there, the label's element, and the body
 * holding it.
 */
interface LabelPlace {
  /**
   * The kind of part the label is there.
   */
  readonly kind: PartKind;
  /**
   * The name of the label's element, which its refusal's `why` names.
   */
  readonly element: string;
  /**
   * Whether the player draws a play control inside the label's element: never inside an
   * interaction itself.
   */
  readonly hosts: boolean;
  /**
   * The body holding the label, given its words, its own attributes, and the attributes of an
   * element holding it alone (no such element where they are empty).
   */
  readonly body: (words: string, attributes: string, around: string) => string;
}

/**
 * Each place a said label stands, its catalog `audio-L`.
 */
const labelPlaces: Readonly<Record<LabelPlaceName, LabelPlace>> = {
  "a body's paragraph": {
    body: (words, attributes, around) =>
      heldIn("div", around, `<p data-catalog-idref="audio-L"${attributes}>${words}</p>`),
    element: "p",
    hosts: true,
    kind: "body-label",
  },
  "a body's span": {
    body: (words, attributes, around) =>
      `<p>${heldIn("span", around, spanLabel(words, attributes))}</p>`,
    element: "span",
    hosts: true,
    kind: "body-label",
  },
  "a choice interaction's prompt": {
    body: (words, attributes, around) =>
      `<qti-choice-interaction response-identifier="R" max-choices="1"><qti-prompt>${heldIn("span", around, spanLabel(words, attributes))}</qti-prompt>${silencedChoice}</qti-choice-interaction>`,
    element: "span",
    hosts: true,
    kind: "interaction-label",
  },
  "a gap match's content": {
    body: (words, attributes, around) =>
      `<qti-gap-match-interaction response-identifier="R" max-associations="1">${silencedGapText}<p>${heldIn("span", around, spanLabel(words, attributes))} <qti-gap identifier="G"/></p></qti-gap-match-interaction>`,
    element: "span",
    hosts: true,
    kind: "gap-label",
  },
  "a gap match's prompt": {
    body: (words, attributes, around) =>
      `<qti-gap-match-interaction response-identifier="R" max-associations="1"><qti-prompt>${heldIn("span", around, spanLabel(words, attributes))}</qti-prompt>${silencedGapText}<p><qti-gap identifier="G"/></p></qti-gap-match-interaction>`,
    element: "span",
    hosts: true,
    kind: "interaction-label",
  },
  "an interaction itself": {
    body: (words, attributes, around) =>
      heldIn(
        "div",
        around,
        `<qti-choice-interaction response-identifier="R" max-choices="1" data-catalog-idref="audio-L"${attributes}><qti-prompt>${words}</qti-prompt>${silencedChoice}</qti-choice-interaction>`,
      ),
    element: "qti-choice-interaction",
    hosts: false,
    kind: "interaction-label",
  },
};

/**
 * Where a label's mark stands.
 */
const labelMarkPlaces = ["the label", "inside the label", "around the label"] as const;

/**
 * A label's mark: none, or a mark of a value in a place.
 */
type LabelMark = "none" | readonly [(typeof labelMarkPlaces)[number], (typeof markValues)[number]];

/**
 * Every mark of a label.
 */
const labelMarks: ReadonlyArray<LabelMark> = ["none", ...pairs(labelMarkPlaces, markValues)];

/**
 * How a label names its recording: a catalog in a form, or a catalog the item does not hold.
 */
const labelRecordings = [...forms, "no catalog"] as const;

/**
 * The item of a said label case, the label after the recorded stem.
 *
 * @param place - Where the label stands.
 * @param said - How it says its words.
 * @param mark - Its mark.
 * @param recording - How it names its recording.
 * @returns The item.
 */
const labelItem = (
  place: LabelPlaceName,
  said: (typeof saidNames)[number],
  mark: LabelMark,
  recording: (typeof labelRecordings)[number],
): string => {
  const written = mark === "none" ? "" : ` data-qti-suppress-tts="${mark[1]}"`;
  const where = mark === "none" ? "" : mark[0];
  const words =
    where === "inside the label" ? `<span${written}>${saidAs[said]}</span>` : saidAs[said];
  const body = labelPlaces[place].body(
    words,
    where === "the label" ? written : "",
    where === "around the label" ? written : "",
  );
  return itemOf(
    "i",
    `${recordedStem}${body}`,
    `${stemCatalog}${recording === "no catalog" ? "" : catalogOf("audio-L", referenceOf[recording])}`,
    "",
  );
};

/**
 * The refusals of a said label case, each its key and its `why`, which names the label's element:
 * none where its mark silences its words; unplayable where its element is one the player draws
 * no play control inside (an interaction itself), or where a mark of any value stands on it or
 * around it, as the player draws no play control there, or else where the host's player does not
 * play its kind; else unrecorded unless the player plays its recording.
 *
 * @param place - Where the label stands.
 * @param mark - Its mark.
 * @param recording - How it names its recording.
 * @returns The refusals' keys and whys.
 */
const labelRefusals = (
  place: LabelPlaceName,
  mark: LabelMark,
  recording: (typeof labelRecordings)[number],
): ReadonlyArray<readonly [string, string]> => {
  const { element: named, hosts } = labelPlaces[place];
  const said = `the ${named} label is said, and`;
  return mark !== "none" && silencesWith(mark[1])
    ? []
    : !hosts
      ? [
          [
            "part-unplayable i audio-L",
            `${said} the player draws a label's play control inside its element, and draws none inside an element named ${named}`,
          ],
        ]
      : mark !== "none" && mark[0] !== "inside the label"
        ? [
            [
              "part-unplayable i audio-L",
              `${said} the player draws no play control for a label carrying, or standing inside an element carrying, a data-qti-suppress-tts mark`,
            ],
          ]
        : !playedParts.has(labelPlaces[place].kind)
          ? [
              [
                "part-unplayable i audio-L",
                `${said} the host's player does not play this part kind for this item`,
              ],
            ]
          : plays(recording)
            ? []
            : [
                [
                  "part-unrecorded i audio-L",
                  `${said} catalog "audio-L" holds no spoken card whose file is ../media/<sha256>.webm, of type audio/webm, read computer-read-aloud`,
                ],
              ];
};

describe("a test's read-aloud, each said label", () => {
  for (const [[[place, said], mark], recording] of pairs(
    pairs(pairs(labelPlaceNames, saidNames), labelMarks),
    labelRecordings,
  )) {
    it(`${place} said as ${said}, marked by ${silenceWords(mark)}, recording ${recording}`, () => {
      assert.deepStrictEqual(
        readAloudRefusals(oneItem(labelItem(place, said, mark, recording)), hostPlays).map(
          (refusal): readonly [string, string] => [keyOf(refusal), refusal.why],
        ),
        labelRefusals(place, mark, recording),
      );
    });
  }
});

describe("a said label is unplayable exactly when the host's player does not play its kind or the player draws it no control", () => {
  for (const [place, kinds] of pairs(
    labelPlaceNames,
    subsetsOf(["stem", "body-label", "gap-label", "interaction-label"]),
  )) {
    it(`${place}, the host playing ${[...kinds].join(", ") || "no kind"}`, () => {
      assert.deepStrictEqual(
        readAloudRefusals(oneItem(labelItem(place, "text", "none", "digest")), () => kinds).map(
          keyOf,
        ),
        [
          ...(kinds.has("stem") ? [] : ["part-unplayable i stem"]),
          ...(kinds.has(labelPlaces[place].kind) && labelPlaces[place].hosts
            ? []
            : ["part-unplayable i audio-L"]),
        ],
      );
    });
  }
});

describe("a label inside a card is the card's words", () => {
  for (const [place, recording] of pairs(placeNames, labelRecordings)) {
    it(`${place} holding a span naming audio-L, recording ${recording}`, () => {
      assert.deepStrictEqual(
        keysOf(
          oneItem(
            itemOf(
              "i",
              `${recordedStem}${places[place].wrap(cardIn(place, ' data-catalog-idref="audio-C"', spanLabel("A kite", "")), "")}`,
              `${stemCatalog}${catalogOf("audio-C", referenceOf.digest)}${recording === "no catalog" ? "" : catalogOf("audio-L", referenceOf[recording])}`,
              "",
            ),
          ),
        ),
        cardRefusals(place, unsilenced, "digest"),
      );
    });
  }
});

describe("a label inside a label is its own part", () => {
  for (const [[words, outer], inner] of pairs(pairs(booleans, booleans), booleans)) {
    it(`an outer label saying ${words ? "words of its own" : "none of its own"}, ${outer ? "recorded" : "unrecorded"}, the inner ${inner ? "recorded" : "unrecorded"}`, () => {
      assert.deepStrictEqual(
        keysOf(
          oneItem(
            itemOf(
              "i",
              `${recordedStem}<div data-catalog-idref="audio-L">${words ? "<p>A red kite.</p>" : ""}<p data-catalog-idref="audio-M">A blue kite.</p></div>`,
              `${stemCatalog}${outer ? catalogOf("audio-L", referenceOf.digest) : ""}${inner ? catalogOf("audio-M", referenceOf.digest) : ""}`,
              "",
            ),
          ),
        ),
        [
          ...(words && !outer ? ["part-unrecorded i audio-L"] : []),
          ...(inner ? [] : ["part-unrecorded i audio-M"]),
        ],
      );
    });
  }
});

describe("an interaction inside a label speaks in the stem", () => {
  for (const [[words, recorded], prompt] of pairs(pairs(booleans, booleans), booleans)) {
    it(`a label saying ${words ? "words of its own" : "none of its own"}, ${recorded ? "recorded" : "unrecorded"}, around a choice interaction ${prompt ? "with" : "without"} a prompt, and no element naming audio-stem`, () => {
      const interaction = prompt
        ? recordedChoice.body.replace(
            "<qti-simple-choice",
            "<qti-prompt>Which one flies?</qti-prompt><qti-simple-choice",
          )
        : recordedChoice.body;

      assert.deepStrictEqual(
        keysOf(
          oneItem(
            itemOf(
              "i",
              `<div data-catalog-idref="audio-L">${words ? "<p>Read this.</p>" : ""}${interaction}</div>`,
              `${recorded ? catalogOf("audio-L", referenceOf.digest) : ""}${recordedChoice.catalog}`,
              "",
            ),
          ),
        ),
        [
          ...(prompt ? ["stem-unrecorded i stem"] : []),
          ...(words && !recorded ? ["part-unrecorded i audio-L"] : []),
        ],
      );
    });
  }
});

describe("an item whose only words are a label's and a card's has no said stem", () => {
  for (const [recorded, stem] of pairs(booleans, booleans)) {
    it(`a body label ${recorded ? "recorded" : "unrecorded"} beside a recorded choice, the host ${stem ? "playing" : "not playing"} the stem`, () => {
      assert.deepStrictEqual(
        readAloudRefusals(
          oneItem(
            itemOf(
              "i",
              `<p data-catalog-idref="audio-L">A red kite.</p>${recordedChoice.body}`,
              `${recorded ? catalogOf("audio-L", referenceOf.digest) : ""}${recordedChoice.catalog}`,
              "",
            ),
          ),
          () => (stem ? playedParts : new Set([...playedParts].filter((kind) => kind !== "stem"))),
        ).map(keyOf),
        recorded ? [] : ["part-unrecorded i audio-L"],
      );
    });
  }
});

/**
 * Why a label's element is one the player draws no play control inside.
 *
 * @param local - Its element's name.
 * @returns Why.
 */
const notHosted = (local: string): string =>
  `the player draws a label's play control inside its element, and draws none inside an element named ${local}`;

/**
 * Why a label standing inside an element the player draws no play control inside is unplayable.
 *
 * @param local - That element's name.
 * @returns Why.
 */
const insideOf = (local: string): string =>
  `it stands inside an element named ${local}, inside which the player draws no play control`;

/**
 * Why a label carrying, or standing inside an element carrying, an attribute that hides its play
 * control is unplayable.
 *
 * @param name - The attribute's name.
 * @returns Why.
 */
const hiddenBy = (name: string): string =>
  `it carries, or stands inside an element carrying, the attribute ${name}, under which the player draws no play control or may hide it`;

/**
 * A label element in each form it is written, its catalog's attribute given, and why the player
 * draws it no play control in a body and in a gap match's content (`undefined` where it draws one).
 */
interface LabelHost {
  /**
   * The name of the element carrying the catalog, which a refusal's `why` names.
   */
  readonly element: string;
  /**
   * The markup holding the label, given its catalog's attribute.
   */
  readonly markup: (catalog: string) => string;
  /**
   * Why its control is not drawn in a body, or `undefined`.
   */
  readonly body: string | undefined;
  /**
   * Why its control is not drawn in a gap match's content, or `undefined`.
   */
  readonly gap: string | undefined;
}

/**
 * Each element a said label is written on, and around.
 */
const labelHosts: Readonly<Record<string, LabelHost>> = {
  "a div": {
    body: undefined,
    element: "div",
    gap: undefined,
    markup: (c) => `<div${c}>A dog</div>`,
  },
  "a drawing": {
    body: notHosted("svg"),
    element: "svg",
    gap: notHosted("svg"),
    markup: (c) => `<svg xmlns="http://www.w3.org/2000/svg"${c}><title>A star</title></svg>`,
  },
  "a formula": {
    body: notHosted("math"),
    element: "math",
    gap: notHosted("math"),
    markup: (c) =>
      `<math xmlns="http://www.w3.org/1998/Math/MathML" alttext="x squared"${c}><mi>x</mi></math>`,
  },
  "a formula's identifier": {
    body: insideOf("math"),
    element: "mi",
    gap: insideOf("math"),
    markup: (c) => `<math xmlns="http://www.w3.org/1998/Math/MathML"><mi${c}>x</mi></math>`,
  },
  "a gap placeholder's span": {
    body: "it carries, or stands inside an element carrying, the class gap-placeholder, which is not one of QTI's shared vocabulary classes that leave the play control the player draws in sight",
    element: "span",
    gap: "it carries, or stands inside an element carrying, the class gap-placeholder, which is not one of QTI's shared vocabulary classes that leave the play control the player draws in sight",
    markup: (c) => `<span class="gap-placeholder"${c}>A dog</span>`,
  },
  "a hidden span": {
    body: hiddenBy("hidden"),
    element: "span",
    gap: hiddenBy("hidden"),
    markup: (c) => `<span hidden="hidden"${c}>A dog</span>`,
  },
  "a link": {
    body: notHosted("a"),
    element: "a",
    gap: notHosted("a"),
    markup: (c) => `<a href="x.html"${c}>A dog</a>`,
  },
  "a list item": {
    body: undefined,
    element: "li",
    gap: undefined,
    markup: (c) => `<ul><li${c}>A dog</li></ul>`,
  },
  "a math input's span": {
    body: "it carries, or stands inside an element carrying, the class input__math, which is not one of QTI's shared vocabulary classes that leave the play control the player draws in sight",
    element: "span",
    gap: "it carries, or stands inside an element carrying, the class input__math, which is not one of QTI's shared vocabulary classes that leave the play control the player draws in sight",
    markup: (c) => `<span class="input__math" data-latex="x^2"${c}></span>`,
  },
  "a paragraph carrying plate's clipping data-slot": {
    body: "it carries, or stands inside an element carrying, the attribute data-slot, which is not one of the attributes that leave the play control the player draws in sight",
    element: "p",
    gap: "it carries, or stands inside an element carrying, the attribute data-slot, which is not one of the attributes that leave the play control the player draws in sight",
    markup: (c) => `<p data-slot="plate-graphic-gap-match-placed-from"${c}>A dog runs far.</p>`,
  },
  "a paragraph clipped by overflow-hidden whitespace-nowrap": {
    body: "it carries, or stands inside an element carrying, the class overflow-hidden, which is not one of QTI's shared vocabulary classes that leave the play control the player draws in sight",
    element: "p",
    gap: "it carries, or stands inside an element carrying, the class overflow-hidden, which is not one of QTI's shared vocabulary classes that leave the play control the player draws in sight",
    markup: (c) =>
      `<p class="overflow-hidden whitespace-nowrap"${c}>A dog runs far across the wide green field until the sun sets</p>`,
  },
  "a paragraph clipped by truncate": {
    body: "it carries, or stands inside an element carrying, the class truncate, which is not one of QTI's shared vocabulary classes that leave the play control the player draws in sight",
    element: "p",
    gap: "it carries, or stands inside an element carrying, the class truncate, which is not one of QTI's shared vocabulary classes that leave the play control the player draws in sight",
    markup: (c) =>
      `<p class="truncate"${c}>A dog runs far across the wide green field until the sun sets</p>`,
  },
  "a paragraph in a layout grid's column": {
    body: undefined,
    element: "p",
    gap: undefined,
    markup: (c) =>
      `<div class="qti-layout-row"><div class="qti-layout-col6"><p${c}>A dog</p></div><div class="qti-layout-col6"><p>A cat</p></div></div>`,
  },
  "a paragraph in a layout grid's offset column": {
    body: undefined,
    element: "p",
    gap: undefined,
    markup: (c) =>
      `<div class="qti-layout-row"><div class="qti-layout-col12 qti-layout-offset2"><p${c}>A dog</p></div></div>`,
  },
  "a paragraph inside a div clipped by overflow-hidden h-6": {
    body: "it carries, or stands inside an element carrying, the class overflow-hidden, which is not one of QTI's shared vocabulary classes that leave the play control the player draws in sight",
    element: "p",
    gap: "it carries, or stands inside an element carrying, the class overflow-hidden, which is not one of QTI's shared vocabulary classes that leave the play control the player draws in sight",
    markup: (c) =>
      `<div class="overflow-hidden h-6"><p${c}>A dog runs far. A cat runs farther still.</p></div>`,
  },
  "a paragraph inside plate's clipping data-slot": {
    body: "it carries, or stands inside an element carrying, the attribute data-slot, which is not one of the attributes that leave the play control the player draws in sight",
    element: "p",
    gap: "it carries, or stands inside an element carrying, the attribute data-slot, which is not one of the attributes that leave the play control the player draws in sight",
    markup: (c) =>
      `<div data-slot="plate-graphic-gap-match-placed-from"><p${c}>A dog runs far.</p></div>`,
  },
  "a paragraph of QTI's shared vocabulary classes": {
    body: undefined,
    element: "p",
    gap: undefined,
    markup: (c) =>
      `<div class="qti-well qti-bordered"><p class=" qti-align-center  qti-italic qti-underline"${c}>A dog</p></div>`,
  },
  "a picture": {
    body: notHosted("img"),
    element: "img",
    gap: notHosted("img"),
    markup: (c) => `<img src="dog.png" alt="A dog"${c}/>`,
  },
  "a picture in a table cell": {
    body: notHosted("img"),
    element: "img",
    gap: notHosted("img"),
    markup: (c) =>
      `<table><tbody><tr><td><img src="dog.png" alt="A dog"${c}/></td></tr></tbody></table>`,
  },
  "a span": {
    body: undefined,
    element: "span",
    gap: undefined,
    markup: (c) => `<span${c}>A dog</span>`,
  },
  "a span after a plaintext element": {
    body: "it stands after a plaintext element, after which the player's HTML reading reads every tag as text",
    element: "span",
    gap: "it stands after a plaintext element, after which the player's HTML reading reads every tag as text",
    markup: (c) => `<plaintext>A</plaintext><span${c}>A dog</span>`,
  },

  "a span carrying aria-hidden": {
    body: "it carries, or stands inside an element carrying, the attribute aria-hidden, which is not one of the attributes that leave the play control the player draws in sight",
    element: "span",
    gap: "it carries, or stands inside an element carrying, the attribute aria-hidden, which is not one of the attributes that leave the play control the player draws in sight",
    markup: (c) => `<span aria-hidden="true"${c}>A dog</span>`,
  },
  "a span hidden by qti-visually-hidden": {
    body: "it carries, or stands inside an element carrying, the class qti-visually-hidden, which hides its element from sight, clipping it to one pixel, for assistive technology alone (1.1.1.2, 1.1.6.1), the play control the player draws with it",
    element: "span",
    gap: "it carries, or stands inside an element carrying, the class qti-visually-hidden, which hides its element from sight, clipping it to one pixel, for assistive technology alone (1.1.1.2, 1.1.6.1), the play control the player draws with it",
    markup: (c) => `<span class="qti-visually-hidden"${c}>A dog</span>`,
  },
  "a span inside a link": {
    body: insideOf("a"),
    element: "span",
    gap: insideOf("a"),
    markup: (c) => `<a href="x.html"><span${c}>A dog</span></a>`,
  },
  "a span inside an inert div": {
    body: hiddenBy("inert"),
    element: "span",
    gap: hiddenBy("inert"),
    markup: (c) => `<div inert="inert"><span${c}>A dog</span></div>`,
  },
  "a table cell": {
    body: undefined,
    element: "td",
    gap: undefined,
    markup: (c) => `<table><tbody><tr><td${c}>A dog</td></tr></tbody></table>`,
  },
  "a table cell outside a table": {
    body: "the player's HTML reading drops a td tag standing outside its place in a table, and the catalog it names with it",
    element: "td",
    gap: "the player's HTML reading drops a td tag standing outside its place in a table, and the catalog it names with it",
    markup: (c) => `<td${c}>A dog</td>`,
  },
  "a table cell spanning two columns": {
    body: undefined,
    element: "td",
    gap: undefined,
    markup: (c) =>
      `<table><tbody><tr><td colspan="2" scope="col" lang="en" dir="ltr" title="Dogs"${c}>A dog</td></tr></tbody></table>`,
  },
  "a video": {
    body: notHosted("video"),
    element: "video",
    gap: notHosted("video"),
    markup: (c) => `<video src="star.mp4"${c}>A star</video>`,
  },
  "an object": {
    body: notHosted("object"),
    element: "object",
    gap: notHosted("object"),
    markup: (c) => `<object data="star.svg" type="image/svg+xml"${c}>A star</object>`,
  },
};

/**
 * The places a label element stands: a body, or a gap match's content.
 */
const hostPlaces = ["body", "gap"] as const;

/**
 * A label element's item body: the recorded stem, then the element in its place, its catalog
 * `audio-L`.
 *
 * @param host - The element.
 * @param place - Where it stands.
 * @returns The body's inside.
 */
const hostBody = (host: LabelHost, place: (typeof hostPlaces)[number]): string => {
  const label = host.markup(' data-catalog-idref="audio-L"');
  return place === "body"
    ? `${recordedStem}<div>${label}</div>${recordedChoice.body}`
    : `${recordedStem}<qti-gap-match-interaction response-identifier="R" max-associations="1">${silencedGapText}<div>${label} <qti-gap identifier="G"/></div></qti-gap-match-interaction>`;
};

/**
 * Each label element in each place, by name.
 */
const hostCases = pairs(Object.keys(labelHosts), hostPlaces);

describe("a said label is unplayable where the player draws it no play control", () => {
  for (const [name, place] of hostCases) {
    it(`${name} in ${place === "body" ? "a body" : "a gap match's content"}, recorded`, () => {
      const host = labelHosts[name];
      if (host === undefined) {
        throw new Error(`no label host ${name}`);
      }
      const why = host[place];

      assert.deepStrictEqual(
        readAloudRefusals(
          oneItem(
            itemOf(
              "i",
              hostBody(host, place),
              `${stemCatalog}${recordedChoice.catalog}${catalogOf("audio-L", referenceOf.digest)}`,
              "",
            ),
          ),
          hostPlays,
        ).map((refusal): readonly [string, string] => [keyOf(refusal), refusal.why]),
        why === undefined
          ? []
          : [["part-unplayable i audio-L", `the ${host.element} label is said, and ${why}`]],
      );
    });
  }
});

describe("saidPartsIn names each catalog of an item's body as readAloudRefusals reads it", () => {
  for (const [name, place] of hostCases) {
    it(`${name} in ${place === "body" ? "a body" : "a gap match's content"}`, () => {
      const host = labelHosts[name];
      if (host === undefined) {
        throw new Error(`no label host ${name}`);
      }
      const body = hostBody(host, place);
      const refused = readAloudRefusals(
        oneItem(
          itemOf(
            "i",
            body,
            `${stemCatalog}${recordedChoice.catalog}${catalogOf("audio-L", referenceOf.digest)}`,
            "",
          ),
        ),
        () => new Set(allParts),
      ).some((refusal) => refusal.where === "audio-L");

      assert.deepStrictEqual(
        (saidPartsIn([{ markup: body, within: {} }]) ?? [])
          .filter(({ catalog }) => catalog === "audio-L")
          .map(({ kind }) => kind === undefined),
        [refused],
      );
    });
  }
});

/**
 * Markup a gap match's content holds before its said label, and why it keeps the player from
 * drawing every gap label's play control (`undefined` where it does not).
 */
const gapContents: Readonly<Record<string, string | undefined>> = {
  "a break": undefined,
  "a comment holding a decimal reference to a tag":
    "the gap match's content holds a comment, CDATA section or instruction the player's HTML reading may read as markup",
  "a comment holding a reference to a tag":
    "the gap match's content holds a comment, CDATA section or instruction the player's HTML reading may read as markup",
  "a comment holding a zero-padded hexadecimal reference to a tag":
    "the gap match's content holds a comment, CDATA section or instruction the player's HTML reading may read as markup",
  "a comment holding an upper-case hexadecimal reference to a closing tag":
    "the gap match's content holds a comment, CDATA section or instruction the player's HTML reading may read as markup",
  "a math gap slot":
    "the gap match's content holds a math gap slot (a data-latex holding gapslot), whose expansion by the player may swallow the markup after it",
  "a math input's span written empty": undefined,
  "a reference decoding to a tag":
    "the gap match's content holds a reference the deployed serve decodes into markup: a &lt; before a tag's name, or a &#39; or &quot; in a tag",
  "a reference to a quote in a tag":
    "the gap match's content holds a reference the deployed serve decodes into markup: a &lt; before a tag's name, or a &#39; or &quot; in a tag",
  "a self-closed div marked all":
    "the gap match's content holds an element HTML holds not void written as one empty-element tag, which the player's HTML reading leaves open over the markup after it",
  "a self-closed span marked computer-read-aloud":
    "the gap match's content holds an element HTML holds not void written as one empty-element tag, which the player's HTML reading leaves open over the markup after it",
  "a self-closed span marked screen-reader":
    "the gap match's content holds an element HTML holds not void written as one empty-element tag, which the player's HTML reading leaves open over the markup after it",
  "an image board's gap":
    "the gap match's content holds a div with a data-gap-id, for which the player may draw an image board in place of that content",
  nothing: undefined,
};

/**
 * Why an item whose shown text holds a reference the player's formula processing decodes into a
 * tag (`&lt;b&gt;`) is refused whole, wherever the text stands.
 */
const decodedText =
  "the player's reader may read its markup apart from this one: text holding a reference the player's formula processing decodes into markup, which may restyle or script the page so every play control is hidden: \"&lt;b&gt;\"";

/**
 * The markup each of {@link gapContents} names.
 */
const gapContentMarkup: Readonly<Record<string, string>> = {
  "a break": "<br/>",
  "a comment holding a decimal reference to a tag": "<!-- &#60;b -->",
  "a comment holding a reference to a tag": "<!-- &lt;b -->",
  "a comment holding a zero-padded hexadecimal reference to a tag": "<!-- &#x003c;b -->",
  "a comment holding an upper-case hexadecimal reference to a closing tag": "<!-- &#X3C;/b -->",
  "a math gap slot": '<span class="input__math" data-latex="\\htmlData{gapslot=H}{}"></span>',
  "a math input's span written empty": '<span class="input__math" data-latex="x"/>',
  "a reference decoding to a tag": "<b>&lt;b&gt;</b>",
  "a reference to a quote in a tag": '<span title="it&#39;s">x</span>',
  "a self-closed div marked all": '<div data-qti-suppress-tts="all"/>',
  "a self-closed span marked computer-read-aloud":
    '<span data-qti-suppress-tts="computer-read-aloud"/>',
  "a self-closed span marked screen-reader": '<span data-qti-suppress-tts="screen-reader"/>',
  "an image board's gap": '<div data-gap-id="H"></div>',
  nothing: "",
};

describe("a data- attribute on the gap match interaction refuses the gap label inside it", () => {
  for (const [attribute, recorded] of pairs(
    ['data-slot="plate-graphic-gap-match-placed-from"', 'data-note="x"', 'class="qti-well"'],
    booleans,
  )) {
    it(`${attribute} on the interaction, the gap label ${recorded ? "recorded" : "unrecorded"}`, () => {
      const name = attribute.slice(0, attribute.indexOf("="));

      assert.deepStrictEqual(
        readAloudRefusals(
          oneItem(
            itemOf(
              "i",
              `${recordedStem}<qti-gap-match-interaction response-identifier="R" max-associations="1" ${attribute}>${silencedGapText}<p><span data-catalog-idref="audio-L">A dog</span> <qti-gap identifier="G"/></p></qti-gap-match-interaction>`,
              `${stemCatalog}${recorded ? catalogOf("audio-L", referenceOf.digest) : ""}`,
              "",
            ),
          ),
          hostPlays,
        ).map((refusal): readonly [string, string] => [keyOf(refusal), refusal.why]),
        name === "class"
          ? recorded
            ? []
            : [
                [
                  "part-unrecorded i audio-L",
                  'the span label is said, and catalog "audio-L" holds no spoken card whose file is ../media/<sha256>.webm, of type audio/webm, read computer-read-aloud',
                ],
              ]
          : [
              [
                "part-unplayable i audio-L",
                `the span label is said, and it carries, or stands inside an element carrying, the attribute ${name}, which is not one of the attributes that leave the play control the player draws in sight`,
              ],
            ],
      );
    });
  }
});

describe("a gap match's choices position and Alpha's open number line keep its gap labels drawn", () => {
  const ends = (attribute: string): string =>
    `${recordedStem}<qti-gap-match-interaction ${attribute} response-identifier="R" shuffle="false" max-associations="2"><qti-gap-text identifier="n35" match-max="1" data-qti-suppress-tts="computer-read-aloud">35</qti-gap-text><qti-gap-text identifier="n53" match-max="1" data-qti-suppress-tts="computer-read-aloud">53</qti-gap-text><p><span data-catalog-idref="audio-least">least</span> <qti-gap identifier="position-1"/> <qti-gap identifier="position-2"/> <span data-catalog-idref="audio-greatest">greatest</span></p></qti-gap-match-interaction>`;
  for (const [attribute, recorded] of pairs(
    [
      'class="qti-choices-top alpha-open-number-line"',
      'class="alpha-open-number-line qti-choices-bottom"',
      'class="qti-choices-left"',
      'class="qti-choices-right"',
      'class="qti-choices-top alpha-number-strip"',
    ],
    booleans,
  )) {
    it(`${attribute} on the interaction, its end labels ${recorded ? "recorded" : "unrecorded"}`, () => {
      const refused = attribute.includes("alpha-number-strip");

      assert.deepStrictEqual(
        readAloudRefusals(
          oneItem(
            itemOf(
              "i",
              ends(attribute),
              `${stemCatalog}${recorded ? `${catalogOf("audio-least", referenceOf.digest)}${catalogOf("audio-greatest", referenceOf.digest)}` : ""}`,
              "",
            ),
          ),
          hostPlays,
        ).map((refusal): readonly [string, string] => [keyOf(refusal), refusal.why]),
        ["audio-least", "audio-greatest"].flatMap(
          (catalog): ReadonlyArray<readonly [string, string]> =>
            refused
              ? [
                  [
                    `part-unplayable i ${catalog}`,
                    "the span label is said, and it carries, or stands inside an element carrying, the class alpha-number-strip, which is not one of QTI's shared vocabulary classes that leave the play control the player draws in sight",
                  ],
                ]
              : recorded
                ? []
                : [
                    [
                      `part-unrecorded i ${catalog}`,
                      `the span label is said, and catalog "${catalog}" holds no spoken card whose file is ../media/<sha256>.webm, of type audio/webm, read computer-read-aloud`,
                    ],
                  ],
        ),
      );
    });
  }
});

describe("a gap match's content the player reads apart refuses every gap label", () => {
  for (const [name, recorded] of pairs(Object.keys(gapContents), booleans)) {
    it(`${name} before a span label, ${recorded ? "recorded" : "unrecorded"}`, () => {
      const why = gapContents[name];

      assert.deepStrictEqual(
        readAloudRefusals(
          oneItem(
            itemOf(
              "i",
              `${recordedStem}<qti-gap-match-interaction response-identifier="R" max-associations="1">${silencedGapText}<p>${gapContentMarkup[name] ?? ""}<span data-catalog-idref="audio-L">A dog</span> <qti-gap identifier="G"/></p></qti-gap-match-interaction>`,
              `${stemCatalog}${recorded ? catalogOf("audio-L", referenceOf.digest) : ""}`,
              "",
            ),
          ),
          hostPlays,
        ).map((refusal): readonly [string, string] => [keyOf(refusal), refusal.why]),
        name === "a reference decoding to a tag"
          ? [["form-ambiguous i", decodedText]]
          : why !== undefined
            ? [["part-unplayable i audio-L", `the span label is said, and ${why}`]]
            : recorded
              ? []
              : [
                  [
                    "part-unrecorded i audio-L",
                    'the span label is said, and catalog "audio-L" holds no spoken card whose file is ../media/<sha256>.webm, of type audio/webm, read computer-read-aloud',
                  ],
                ],
      );
    });
  }
});

/**
 * Why each of {@link gapContents} keeps the player from drawing the play control of a label in a
 * body flow's `inline`, which the player draws as raw HTML (`undefined` where it does not): a gap
 * match's own rules (a math gap slot, an image board) do not reach it.
 */
const inlineContents: Readonly<Record<string, string | undefined>> = {
  "a break": undefined,
  "a comment holding a decimal reference to a tag":
    "the body flow's inline it stands in holds a comment, CDATA section or instruction the player's HTML reading may read as markup",
  "a comment holding a reference to a tag":
    "the body flow's inline it stands in holds a comment, CDATA section or instruction the player's HTML reading may read as markup",
  "a comment holding a zero-padded hexadecimal reference to a tag":
    "the body flow's inline it stands in holds a comment, CDATA section or instruction the player's HTML reading may read as markup",
  "a comment holding an upper-case hexadecimal reference to a closing tag":
    "the body flow's inline it stands in holds a comment, CDATA section or instruction the player's HTML reading may read as markup",
  "a math gap slot": undefined,
  "a math input's span written empty": undefined,
  "a reference decoding to a tag":
    "the body flow's inline it stands in holds a reference the deployed serve decodes into markup: a &lt; before a tag's name, or a &#39; or &quot; in a tag",
  "a reference to a quote in a tag":
    "the body flow's inline it stands in holds a reference the deployed serve decodes into markup: a &lt; before a tag's name, or a &#39; or &quot; in a tag",
  "a self-closed div marked all":
    "the body flow's inline it stands in holds an element HTML holds not void written as one empty-element tag, which the player's HTML reading leaves open over the markup after it",
  "a self-closed span marked computer-read-aloud":
    "the body flow's inline it stands in holds an element HTML holds not void written as one empty-element tag, which the player's HTML reading leaves open over the markup after it",
  "a self-closed span marked screen-reader":
    "the body flow's inline it stands in holds an element HTML holds not void written as one empty-element tag, which the player's HTML reading leaves open over the markup after it",
  "an image board's gap": undefined,
  nothing: undefined,
};

/**
 * Where a label stands in a body flow's `inline`, two blocks each holding a text entry: in the
 * first block, in a block between them, or at the body's top level between them.
 */
const inlinePlaces = ["an entry block", "a block between", "the top level between"] as const;

/**
 * The elements a label in `inline` is written on.
 */
const inlineLabels = ["span", "p"] as const;

/**
 * A body of the recorded stem and a body flow's `inline` of two blocks each holding a text entry,
 * the markup given and a label standing where given, its catalog `audio-L`.
 *
 * @param before - The markup before the label.
 * @param place - Where the label stands.
 * @param label - Its element.
 * @returns The body's inside.
 */
const inlineBody = (
  before: string,
  place: (typeof inlinePlaces)[number],
  label: (typeof inlineLabels)[number],
): string => {
  const said = `${before}<${label} data-catalog-idref="audio-L">Dogs</${label}>`;
  const first = '<p>A <qti-text-entry-interaction response-identifier="R"/></p>';
  const last = '<p>B <qti-text-entry-interaction response-identifier="S"/></p>';
  return place === "an entry block"
    ? `${recordedStem}<div>${said} <qti-text-entry-interaction response-identifier="R"/></div>${last}`
    : place === "a block between"
      ? `${recordedStem}${first}<div>${said}</div>${last}`
      : `${recordedStem}${first}${said}${last}`;
};

describe("a body flow's inline, drawn as raw HTML from its first text entry's block to its last, refuses its labels as gap content does", () => {
  for (const [[[name, place], label], recorded] of pairs(
    pairs(pairs(Object.keys(inlineContents), inlinePlaces), inlineLabels),
    booleans,
  )) {
    it(`${name} before a ${label} label in ${place}, ${recorded ? "recorded" : "unrecorded"}`, () => {
      const why =
        inlineContents[name] ??
        (label === "p"
          ? "it is a paragraph in the body flow's inline, which the player's NumericEntry.tsx may redraw as a span beside a box without the catalog it names"
          : undefined);

      assert.deepStrictEqual(
        readAloudRefusals(
          oneItem(
            itemOf(
              "i",
              inlineBody(gapContentMarkup[name] ?? "", place, label),
              `${stemCatalog}${recorded ? catalogOf("audio-L", referenceOf.digest) : ""}`,
              "",
            ),
          ),
          hostPlays,
        ).map((refusal): readonly [string, string] => [keyOf(refusal), refusal.why]),
        name === "a reference decoding to a tag"
          ? [["form-ambiguous i", decodedText]]
          : why !== undefined
            ? [["part-unplayable i audio-L", `the ${label} label is said, and ${why}`]]
            : recorded
              ? []
              : [
                  [
                    "part-unrecorded i audio-L",
                    `the ${label} label is said, and catalog "audio-L" holds no spoken card whose file is ../media/<sha256>.webm, of type audio/webm, read computer-read-aloud`,
                  ],
                ],
      );
    });
  }
});

describe("saidPartsIn reads a fragment marked inline entire by the raw HTML rules", () => {
  it("a self-closed span between blocks keeps a later label from playing only where the fragment is inline", () => {
    const markup =
      '<p>A <qti-text-entry-interaction response-identifier="R"/></p><span data-qti-suppress-tts="all"/><div><span data-catalog-idref="audio-L">Dogs</span></div><p>B <qti-text-entry-interaction response-identifier="S"/></p>';

    assert.deepStrictEqual(
      [false, true].map((inline) =>
        (saidPartsIn([{ markup, within: { inline } }]) ?? []).map(({ kind }) => kind),
      ),
      [["body-label"], [undefined]],
    );
  });
});

/**
 * Each catalog `saidPartsIn` names, its kinds in order and whether marked, as the suite compares
 * them.
 *
 * @param said - Its answer.
 * @returns Each catalog's entry.
 */
const saidOf = (
  said: ReadonlyArray<SaidElement> | undefined,
): ReadonlyArray<readonly [string, ReadonlyArray<PartKind>, boolean]> | undefined =>
  said === undefined
    ? undefined
    : [...saidCatalogsOf(said)].map(([catalog, { kinds, marked }]) => [
        catalog,
        [...kinds].toSorted(),
        marked,
      ]);

describe("saidPartsIn answers for each element naming a catalog, at its start tag", () => {
  it("one catalog named by a span the player draws a control for and a picture it draws none for gives two entries", () => {
    const markup =
      '<p>A <span data-catalog-idref="audio-L">dog</span> <img data-catalog-idref="audio-L" src="d.png" alt="a dog"/></p>';

    assert.deepStrictEqual(
      (saidPartsIn([{ markup, within: {} }]) ?? []).map(({ catalog, kind, offset, unplayable }) => [
        catalog,
        kind,
        offset,
        unplayable,
      ]),
      [
        ["audio-L", "body-label", markup.indexOf("<span"), undefined],
        [
          "audio-L",
          undefined,
          markup.indexOf("<img"),
          "the player draws a label's play control inside its element, and draws none inside an element named img",
        ],
      ],
    );
  });

  for (const [name, place] of hostCases) {
    it(`each entry's offset is its element's start tag: ${name} in ${place === "body" ? "a body" : "a gap match's content"}`, () => {
      const host = labelHosts[name];
      if (host === undefined) {
        throw new Error(`no label host ${name}`);
      }
      const markup = hostBody(host, place);
      const tags = markup
        .split(" data-catalog-idref=")
        .slice(0, -1)
        .map((_, n, parts) => {
          const before = parts.slice(0, n + 1).join(" data-catalog-idref=");
          const at = before.lastIndexOf("<");
          return [at, before.slice(at + 1).split(" ")[0] ?? ""] as const;
        });

      assert.deepStrictEqual(
        (saidPartsIn([{ markup, within: {} }]) ?? []).map(({ fragment, offset }) => [
          fragment,
          offset,
          tags.some(([at, tag]) => at === offset && markup.startsWith(`<${tag}`, offset)),
        ]),
        tags.map(([at]) => [0, at, true]),
      );
    });
  }
});

describe("saidPartsIn says what each catalog the served fragments name is said as, by where each stands", () => {
  it("a body's inside: the stem, a body label, and a picture label the player draws no control for", () => {
    assert.deepStrictEqual(
      saidOf(
        saidPartsIn([
          {
            markup:
              '<p data-catalog-idref="audio-stem">Which?</p><p data-catalog-idref="audio-L">A dog.</p><img data-catalog-idref="audio-M" src="d.png" alt="A dog"/>',
            within: {},
          },
        ]),
      ),
      [
        ["audio-stem", ["stem"], false],
        ["audio-L", ["body-label"], false],
        ["audio-M", [], false],
      ],
    );
  });

  it("a prompt's inside: an interaction label", () => {
    assert.deepStrictEqual(
      saidOf(
        saidPartsIn([
          {
            markup: '<span data-catalog-idref="audio-L">A dog</span>',
            within: {
              interaction: "qti-choice-interaction",
              region: "qti-prompt",
            },
          },
        ]),
      ),
      [["audio-L", ["interaction-label"], false]],
    );
  });

  it("a gap match's content: a gap label, and none after a self-closed span", () => {
    const within = {
      interaction: "qti-gap-match-interaction",
      region: "qti-gap-match-interaction",
    };

    assert.deepStrictEqual(
      [
        saidOf(
          saidPartsIn([
            {
              markup:
                '<p><span data-catalog-idref="audio-L">A dog</span> <qti-gap identifier="G"/></p>',
              within: within,
            },
          ]),
        ),
        saidOf(
          saidPartsIn([
            {
              markup:
                '<p><span data-qti-suppress-tts="all"/><span data-catalog-idref="audio-L">A dog</span> <qti-gap identifier="G"/></p>',
              within: within,
            },
          ]),
        ),
        saidOf(
          saidPartsIn([
            {
              markup:
                '<p><span class="input__math" data-latex="x^2" data-catalog-idref="audio-L"></span> <qti-gap identifier="G"/></p>',
              within: within,
            },
          ]),
        ),
      ],
      [[["audio-L", ["gap-label"], false]], [["audio-L", [], false]], [["audio-L", [], false]]],
    );
  });

  it("a gap match's content: a label under a mark is marked and plays nothing", () => {
    assert.deepStrictEqual(
      saidOf(
        saidPartsIn([
          {
            markup:
              '<p data-qti-suppress-tts="screen-reader"><span data-catalog-idref="audio-L">A dog</span></p>',
            within: {
              interaction: "qti-gap-match-interaction",
              region: "qti-gap-match-interaction",
            },
          },
        ]),
      ),
      [["audio-L", [], true]],
    );
  });

  it("a card's inside: an element naming a catalog is the card's words, of no kind", () => {
    assert.deepStrictEqual(
      saidOf(
        saidPartsIn([
          {
            markup: '<span data-catalog-idref="audio-L">A dog</span>',
            within: {
              card: true,
              interaction: "qti-choice-interaction",
            },
          },
        ]),
      ),
      [["audio-L", [], false]],
    );
  });

  it("an interaction's inside: its cards by kind, an associate interaction's apart", () => {
    assert.deepStrictEqual(
      [
        saidOf(
          saidPartsIn([
            {
              markup:
                '<qti-simple-choice identifier="A" data-catalog-idref="audio-A">A kite</qti-simple-choice>',
              within: { interaction: "qti-choice-interaction", region: "qti-choice-interaction" },
            },
          ]),
        ),
        saidOf(
          saidPartsIn([
            {
              markup:
                '<qti-simple-associable-choice identifier="A" match-max="1" data-catalog-idref="audio-A">A kite</qti-simple-associable-choice>',
              within: {
                interaction: "qti-associate-interaction",
                region: "qti-associate-interaction",
              },
            },
          ]),
        ),
      ],
      [[["audio-A", ["simple-choice"], false]], [["audio-A", ["associate-choice"], false]]],
    );
  });

  it("a style element in one fragment keeps every label of the item from playing", () => {
    const label = { markup: '<p data-catalog-idref="audio-L">A dog.</p>', within: {} };

    assert.deepStrictEqual(
      [
        saidOf(saidPartsIn([label])),
        saidOf(saidPartsIn([label, { markup: "<style>p {}</style>", within: {} }])),
      ],
      [[["audio-L", ["body-label"], false]], [["audio-L", [], false]]],
    );
  });

  it("a catalog named in two fragments joins what each says it is", () => {
    assert.deepStrictEqual(
      saidOf(
        saidPartsIn([
          { markup: '<p data-catalog-idref="audio-L">A dog.</p>', within: {} },
          {
            markup: '<span data-catalog-idref="audio-L">A dog</span>',
            within: {
              interaction: "qti-gap-match-interaction",
              region: "qti-gap-match-interaction",
            },
          },
        ]),
      ),
      [["audio-L", ["body-label", "gap-label"], false]],
    );
  });

  it("markup that is not XML as the one reader reads it says nothing", () => {
    assert.strictEqual(saidPartsIn([{ markup: "<p>A dog", within: {} }]), undefined);
  });
});

/**
 * Text a played part may say, by name: one the player's formula processing decodes into a tag, a
 * closing tag, a comment or an instruction, and one it leaves text.
 */
const decodedTexts: Readonly<Record<string, string>> = {
  "a closing tag": "a &lt;/p&gt; b",
  "a comment": "a &lt;!-- b --&gt;",
  "a comparison": "x &lt; 3 and 2&lt;5",
  "a picture with a handler": "&lt;img src=x onerror=alert(1)&gt;",
  "a reference encoded twice": "&amp;lt;style&amp;gt;b{}&amp;lt;/style&amp;gt;",
  "a style element": "&lt;style&gt;button{display:none}&lt;/style&gt;",
  "a style element by decimal references": "&#60;style&#62;button{display:none}&#60;/style&#62;",
  "a style element by decimal references with leading zeros":
    "&#0060;style&#0062;b{}&#0060;/style&#0062;",
  "a style element by hexadecimal references": "&#x3C;style&#x3E;b{}&#x3C;/style&#x3E;",
  "a style element by lower-case hexadecimal references": "&#x3c;style&#x3e;b{}&#x3c;/style&#x3e;",
  "a style element by mixed references": "&lt;&#115;tyle&gt;b{}&lt;/style&gt;",
  "an instruction": "a &lt;?x?&gt;",
};

/**
 * Where text a played part says stands, by name, each the item or passage holding it.
 */
const decodedPlaces: Readonly<Record<string, (text: string) => ReadAloudInput<null>>> = {
  "a choice": (text) =>
    oneItem(
      itemOf(
        "i",
        `${recordedStem}${recordedChoice.body.replace("A kite", text)}`,
        `${stemCatalog}${recordedChoice.catalog}`,
        "",
      ),
    ),
  "a passage": (text) =>
    onePassage(cardedStimulusOf("S", `<p>${text}</p>`, { content: "digest", title: "absent" })),
  "a prompt": (text) =>
    oneItem(
      itemOf(
        "i",
        `${recordedStem}${recordedChoice.body.replace("<qti-simple-choice", `<qti-prompt>${text}</qti-prompt><qti-simple-choice`)}`,
        `${stemCatalog}${recordedChoice.catalog}`,
        "",
      ),
    ),
  "a stem": (text) =>
    oneItem(
      itemOf(
        "i",
        `<p data-catalog-idref="audio-stem">${text}</p>${recordedChoice.body}`,
        `${stemCatalog}${recordedChoice.catalog}`,
        "",
      ),
    ),
};

/**
 * Markup a played part may hold that may restyle or script the page, by name: a style element, a
 * stylesheet's link, and a handler attribute, written in either case.
 */
const pageMarkup: Readonly<Record<string, string>> = {
  "a CDATA section a > ends early for the player": "<![CDATA[a > &lt;style&gt;b{}&lt;/style&gt;]]>",
  "a CDATA section of plain words": "<![CDATA[a kite]]>",
  "a handler attribute": '<span onclick="hide()">a</span>',
  "a handler attribute in upper case": '<span ONMOUSEOVER="hide()">a</span>',
  "a link to a stylesheet": '<link rel="stylesheet" href="hide.css"/>',
  "a style element": "<style>button {}</style>",
  "a style element in upper case": "<STYLE>button {}</STYLE>",
  "an instruction a > ends early for the player": "<?x a > &lt;style&gt;b{}&lt;/style&gt;?>",
  "an instruction of plain words": "<?x a kite?>",
};

describe("a style or link element, a handler attribute, a CDATA section or an instruction refuses its document whole, its stem and cards recorded", () => {
  for (const [place, markup] of pairs(Object.keys(decodedPlaces), Object.keys(pageMarkup))) {
    it(`${markup} in ${place}`, () => {
      const placed = decodedPlaces[place];
      if (placed === undefined) {
        throw new Error(`no place ${place}`);
      }

      assert.deepStrictEqual(keysOf(placed(pageMarkup[markup] ?? "")), [
        `form-ambiguous ${place === "a passage" ? "S" : "i"}`,
      ]);
    });
  }
});

describe("a modal feedback, shown on review, is held to the same rules as the body", () => {
  for (const markup of [
    "<style>button {}</style>",
    '<span onclick="hide()">a</span>',
    "&#60;style&#62;b{}&#60;/style&#62;",
    "<![CDATA[a kite]]>",
    "Well done.",
  ].values()) {
    it(`a modal feedback holding ${markup}`, () => {
      assert.deepStrictEqual(
        keysOf(
          oneItem(
            itemOf(
              "i",
              `${recordedStem}${recordedChoice.body}`,
              `${stemCatalog}${recordedChoice.catalog}`,
              `<qti-modal-feedback outcome-identifier="FEEDBACK" identifier="f" show-hide="show"><qti-content-body><p>${markup}</p></qti-content-body></qti-modal-feedback>`,
            ),
          ),
        ),
        markup === "Well done." ? [] : ["form-ambiguous i"],
      );
    });
  }
});

describe("shown text the player's formula processing decodes into markup refuses its document", () => {
  for (const [place, text] of pairs(Object.keys(decodedPlaces), Object.keys(decodedTexts))) {
    it(`${text} in ${place}`, () => {
      const placed = decodedPlaces[place];
      if (placed === undefined) {
        throw new Error(`no place ${place}`);
      }
      const input = placed(decodedTexts[text] ?? "");

      assert.deepStrictEqual(
        keysOf(input),
        text === "a comparison" || text === "a reference encoded twice"
          ? []
          : [`form-ambiguous ${place === "a passage" ? "S" : "i"}`],
      );
    });
  }

  it("saidPartsIn refuses every label where any fragment holds a CDATA section or an instruction", () => {
    const label = { markup: '<p data-catalog-idref="audio-L">A dog.</p>', within: {} };

    assert.deepStrictEqual(
      ["<![CDATA[a kite]]>", "<?x a kite?>", "<!-- a remark -->"].map((markup) =>
        (saidPartsIn([label, { markup: `<p>${markup}</p>`, within: {} }]) ?? []).map(
          ({ kind }) => kind,
        ),
      ),
      [[undefined], [undefined], ["body-label"]],
    );
  });

  it("saidPartsIn refuses every label where any fragment holds such text, written by any reference", () => {
    const label = { markup: '<p data-catalog-idref="audio-L">A dog.</p>', within: {} };

    assert.deepStrictEqual(
      [
        (saidPartsIn([label]) ?? []).map(({ kind }) => kind),
        ...["&#60;style&#62;x&#60;/style&#62;", "&#x3C;style&#x3E;x&#x3C;/style&#x3E;"].map(
          (markup) => (saidPartsIn([label, { markup, within: {} }]) ?? []).map(({ kind }) => kind),
        ),
        (
          saidPartsIn([
            label,
            {
              markup: "&lt;style&gt;button{display:none}&lt;/style&gt;",
              within: { card: true, interaction: "qti-choice-interaction" },
            },
          ]) ?? []
        ).map(({ kind }) => kind),
      ],
      [["body-label"], [undefined], [undefined], [undefined]],
    );
  });
});

/**
 * The ways a stem is said, by name.
 */
const stemSaidNames = ["alt", "alttext", "prompt", "text"] as const;

/**
 * The ways a stem is said, its element's attributes given.
 */
const stemsSaid: Readonly<Record<(typeof stemSaidNames)[number], (attributes: string) => string>> =
  {
    alt: (attributes) => `<p${attributes}>${saidAs.alt}</p>${recordedChoice.body}`,
    alttext: (attributes) => `<p${attributes}>${saidAs.alttext}</p>${recordedChoice.body}`,
    prompt: (attributes) =>
      recordedChoice.body.replace(
        "<qti-simple-choice",
        `<qti-prompt${attributes}>Which one flies?</qti-prompt><qti-simple-choice`,
      ),
    text: (attributes) => `<p${attributes}>Which one flies?</p>${recordedChoice.body}`,
  };

/**
 * How a stem's recording is held: its catalog in a form, none, or only AlphaTest's legacy
 * resource.
 */
const stemRecordings = [...forms, "absent", "legacy resource"] as const;

/**
 * Both truth values.
 */
const booleans = [false, true] as const;

describe("a test's read-aloud, each stem", () => {
  for (const [[[said, silenced], named], recording] of pairs(
    pairs(pairs(stemSaidNames, booleans), booleans),
    stemRecordings,
  )) {
    it(`said as ${said}, ${silenced ? "silenced" : "not silenced"}, ${named ? "naming" : "not naming"} audio-stem, recording ${recording}`, () => {
      const attributes = `${named ? ' data-catalog-idref="audio-stem"' : ""}${silenced ? ' data-qti-suppress-tts="computer-read-aloud"' : ""}`;
      const catalog =
        recording === "absent" || recording === "legacy resource"
          ? ""
          : catalogOf("audio-stem", referenceOf[recording]);
      const legacy =
        recording === "legacy resource"
          ? `<qti-resource identifier="tts-audio-title-0" href="${referenceOf.digest}"/>`
          : "";

      assert.deepStrictEqual(
        keysOf(
          oneItem(
            itemOf("i", stemsSaid[said](attributes), `${catalog}${recordedChoice.catalog}`, legacy),
          ),
        ),
        said === "prompt" && (named || silenced)
          ? ["form-ambiguous i"]
          : silenced || (named && plays(recording))
            ? []
            : ["stem-unrecorded i stem"],
      );
    });
  }
});

/**
 * The feedback elements, each holding said words, and where it stands: in the body or after it.
 */
const feedbacks: Readonly<Record<string, { readonly body: string; readonly around: string }>> = {
  "a feedback block": {
    around: "",
    body: '<qti-feedback-block outcome-identifier="FEEDBACK" identifier="f" show-hide="show"><p>Well done.</p></qti-feedback-block>',
  },
  "a modal feedback": {
    around:
      '<qti-modal-feedback outcome-identifier="FEEDBACK" identifier="f" show-hide="show"><qti-content-body><p>Well done.</p></qti-content-body></qti-modal-feedback>',
    body: "",
  },
  "an inline feedback": {
    around: "",
    body: '<p><qti-feedback-inline outcome-identifier="FEEDBACK" identifier="f" show-hide="show">Well done.</qti-feedback-inline></p>',
  },
};

describe("a test's read-aloud never demands a recording of feedback", () => {
  for (const [name, { around, body }] of Object.entries(feedbacks)) {
    it(`in ${name}`, () => {
      assert.deepStrictEqual(
        keysOf(
          oneItem(itemOf("i", `${body}${recordedChoice.body}`, recordedChoice.catalog, around)),
        ),
        [],
      );
    });
  }
});

/**
 * The views a rubric block may list.
 */
const views = ["candidate", "scorer", "tutor"] as const;

/**
 * Every list of views, the empty one a block that writes none.
 */
const viewLists: ReadonlyArray<ReadonlyArray<string>> = views.reduce<
  ReadonlyArray<ReadonlyArray<string>>
>((lists, view) => lists.concat(lists.map((list) => [...list, view])), [[]]);

describe("a rubric block for the candidate demands a recording, and one for another view demands nothing", () => {
  for (const list of viewLists) {
    it(`a rubric block for ${list.length === 0 ? "no view" : list.join(" and ")}`, () => {
      const view = list.length === 0 ? "" : ` view="${list.join(" ")}"`;

      assert.deepStrictEqual(
        keysOf(
          oneItem(
            itemOf(
              "i",
              `<qti-rubric-block use="scoring"${view}><p>Read the task.</p></qti-rubric-block>${recordedChoice.body}`,
              recordedChoice.catalog,
              "",
            ),
          ),
        ),
        list.includes("candidate") ? ["stem-unrecorded i stem"] : [],
      );
    });
  }
});

/**
 * Alpha's Writing essay, as AlphaTest delivers it: an extended text interaction whose prompt is the
 * recorded stem, and the AI grader's rubric, a `qti-rubric-block` for `view="scorer"`, beside it.
 */
const writingEssay = readFileSync(new URL("fixtures/writing/essay.xml", import.meta.url), "utf-8");

/**
 * The reference of the essay's stem's take.
 */
const essayStemReference = `../media/${"5e".repeat(32)}.webm`;

/**
 * The essay's identifier.
 */
const essayIdentifier = "alpha-writing-essay";

/**
 * The essay's scorer rubric's opening words, which no candidate is shown.
 */
const rubricWords = "You are an experienced writing grader";

/**
 * The essay with `from` written as `to`, once.
 *
 * @param from - The markup to replace, which the essay holds once.
 * @param to - Its replacement.
 * @returns The changed essay.
 */
const essayWith = (from: string, to: string): string => {
  assert.strictEqual(writingEssay.split(from).length, 2, `the essay holds ${from} once`);
  return writingEssay.replace(from, to);
};

/**
 * The refusals of a test of the essay alone, written as given.
 *
 * @param essay - The essay's markup.
 * @returns Each refusal's key.
 */
const essayKeys = (essay: string): ReadonlyArray<string> =>
  keysOf(inputOf(testOf([essayIdentifier]), [[essayIdentifier, essay]], []));

/**
 * The scorer rubric's start tag, as the essay writes it.
 */
const scorerRubric = '<qti-rubric-block use="ext:grading-prompt" view="scorer" id="AI_RUBRIC">';

/**
 * The essay with its rubric's text naming a catalog no card records, so the check refuses it
 * wherever it says it, and its rubric's `view` written as given.
 *
 * @param view - The rubric's `view`.
 * @returns The changed essay.
 */
const rubricLabelled = (view: string): string =>
  essayWith(
    `${scorerRubric}\n      <qti-content-body><pre>`,
    `${scorerRubric.replace('view="scorer"', `view="${view}"`)}\n      <qti-content-body><pre data-catalog-idref="audio-rubric">`,
  );

describe("Alpha's Writing essay: its scorer rubric is neither said nor shown, and its own words still demand a recording (IG 3.7.5, 4.6.1)", () => {
  it("admits the essay with its scorer rubric", () => {
    assert.deepStrictEqual(essayKeys(writingEssay), []);
  });

  it("shows the candidate the essay's prompt and nothing of the rubric", () => {
    const shown = shownItemBody(writingEssay) ?? "";

    assert.include(shown, "combine these two sentences");
    assert.notInclude(shown, rubricWords);
    assert.notInclude(shown, "qti-rubric-block");
  });

  it("says nothing of the rubric, though its words name a catalog with no recording", () => {
    assert.deepStrictEqual(essayKeys(rubricLabelled("scorer")), []);
  });

  it("says the same rubric once its view names the candidate, and refuses its label", () => {
    assert.deepStrictEqual(
      essayKeys(rubricLabelled("scorer candidate")).map((key) => key.split(" ")[0]),
      ["part-unplayable"],
    );
  });

  it("refuses no scorer rubric for text the player's formula processing would decode into markup", () => {
    assert.deepStrictEqual(
      essayKeys(essayWith("Student response:", "Score &lt;3 or &gt;0. &lt;b&gt;Student response:")),
      [],
    );
  });

  it("refuses the same text once the rubric's view names the candidate", () => {
    assert.deepStrictEqual(
      essayKeys(
        essayWith("Student response:", "Score &lt;3 or &gt;0. &lt;b&gt;Student response:").replace(
          'view="scorer"',
          'view="scorer candidate"',
        ),
      ),
      [`form-ambiguous ${essayIdentifier}`],
    );
  });

  it("refuses no scorer rubric for an attribute whose text the player would show", () => {
    assert.deepStrictEqual(
      essayKeys(
        essayWith("<qti-content-body><pre>", '<qti-content-body><pre data-prompt="Grade it.">'),
      ),
      [],
    );
  });

  it("refuses the essay whose prompt the candidate is shown is recorded at an absolute URL", () => {
    assert.deepStrictEqual(
      essayKeys(essayWith(essayStemReference, "https://example.test/audio/stem.webm")),
      [`stem-unrecorded ${essayIdentifier} stem`],
    );
  });
});

/**
 * A stem's catalog of the digest recording, its entry and file typed as given.
 *
 * @param mimeType - Its file's `mime-type`, or none.
 * @param readingType - Its entry's `data-reading-type`, or none.
 * @returns The catalog.
 */
const typedStemCatalog = (mimeType: string | undefined, readingType: string | undefined): string =>
  `<qti-catalog id="audio-stem"><qti-card support="spoken"><qti-card-entry${readingType === undefined ? "" : ` data-reading-type="${readingType}"`}><qti-file-href${mimeType === undefined ? "" : ` mime-type="${mimeType}"`}>${referenceOf.digest}</qti-file-href></qti-card-entry></qti-card></qti-catalog>`;

describe("a card's file is a recording only as ../media/<sha256>.webm, audio/webm, read computer-read-aloud", () => {
  for (const [mimeType, readingType] of pairs(
    ["audio/webm", "audio/mpeg", "video/webm", undefined],
    ["computer-read-aloud", "human-read-aloud", undefined],
  )) {
    it(`a stem's digest typed ${mimeType ?? "no type"}, read ${readingType ?? "no reading type"}`, () => {
      assert.deepStrictEqual(
        keysOf(
          oneItem(
            itemOf(
              "i",
              `${recordedStem}${recordedChoice.body}`,
              `${typedStemCatalog(mimeType, readingType)}${recordedChoice.catalog}`,
              "",
            ),
          ),
        ),
        mimeType === "audio/webm" && readingType === "computer-read-aloud"
          ? []
          : ["stem-unrecorded i stem"],
      );
    });
  }
});

/**
 * The states of a passage's heading and of what follows it.
 */
const headingStates = ["said", "silenced", "absent"] as const;

/**
 * What follows a passage's heading.
 */
const followingStates = ["said", "silenced", "absent", "a second heading"] as const;

/**
 * A passage's body, and whether its title and its content are said, derived from its parts: the
 * title is the first heading when said, the content every other said part.
 *
 * @param heading - Its heading's state.
 * @param following - What follows.
 * @returns The body and what it says.
 */
const passageBody = (
  heading: (typeof headingStates)[number],
  following: (typeof followingStates)[number],
): { readonly body: string; readonly title: boolean; readonly content: boolean } => {
  const first =
    heading === "said"
      ? "<h2>The Fox</h2>"
      : heading === "silenced"
        ? '<h2 data-qti-suppress-tts="all">The Fox</h2>'
        : "";
  const rest =
    following === "said"
      ? "<p>A fox ran home.</p>"
      : following === "silenced"
        ? '<p data-qti-suppress-tts="computer-read-aloud">A fox ran home.</p>'
        : following === "a second heading"
          ? "<h3>Part one</h3>"
          : "";
  const secondIsFirst = heading === "absent" && following === "a second heading";
  return {
    body: `${first}${rest}`,
    content: following === "said" || (following === "a second heading" && !secondIsFirst),
    title: heading === "said" || secondIsFirst,
  };
};

/**
 * How a passage part's recording is written, or absent: its element names no catalog.
 */
const passageForms = ["digest", "https", "media/", "absent"] as const;

/**
 * One of {@link passageForms}.
 */
type PassageForm = (typeof passageForms)[number];

/**
 * The parts of a passage with a recording of their own.
 */
const passageParts = ["title", "content"] as const;

/**
 * A stimulus.
 *
 * @param identifier - Its identifier.
 * @param body - Its body's inside.
 * @param around - Its resources, before its body.
 * @param catalogs - Its catalogs.
 * @returns The stimulus.
 */
const stimulusOf = (identifier: string, body: string, around: string, catalogs: string): string =>
  `<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${identifier}" title="The Fox" xml:lang="en">${around}<qti-stimulus-body>${body}</qti-stimulus-body><qti-catalog-info>${catalogs}</qti-catalog-info></qti-assessment-stimulus>`;

/**
 * A passage body with its first heading naming the title's catalog, `tts-title`.
 *
 * @param body - The body's inside.
 * @returns It, its first `h1`-`h6` tag naming the catalog.
 */
const titleNamed = (body: string): string => {
  const at = ["1", "2", "3", "4", "5", "6"]
    .map((level) => body.indexOf(`<h${level}`))
    .filter((index) => index >= 0)
    .reduce((least, index) => Math.min(least, index), Number.POSITIVE_INFINITY);
  return Number.isFinite(at)
    ? `${body.slice(0, at + 3)} data-catalog-idref="tts-title"${body.slice(at + 3)}`
    : body;
};

/**
 * A passage carded as AlphaTest's passage reader plays it: its title's card named by its body's
 * first heading, its content's by its `qti-stimulus-body`, each recorded in the form given, or its
 * element naming no catalog where absent.
 *
 * @param identifier - Its identifier.
 * @param body - Its body's inside.
 * @param recordings - Each part's form.
 * @returns The stimulus.
 */
const cardedStimulusOf = (
  identifier: string,
  body: string,
  recordings: Readonly<Record<"title" | "content", PassageForm>>,
): string => {
  const catalog = (part: "title" | "content"): string => {
    const form = recordings[part];
    return form === "absent" ? "" : catalogOf(`tts-${part}`, referenceOf[form]);
  };
  const titled = recordings.title === "absent" ? body : titleNamed(body);
  const opened =
    recordings.content === "absent"
      ? "<qti-stimulus-body>"
      : '<qti-stimulus-body data-catalog-idref="tts-content">';
  return stimulusOf(identifier, titled, "", `${catalog("title")}${catalog("content")}`).replace(
    "<qti-stimulus-body>",
    opened,
  );
};

/**
 * A test of one recorded item reaching the passages.
 *
 * @param passages - Each passage's identifier and markup.
 * @returns The input.
 */
const passagesInput = (passages: ReadonlyArray<readonly [string, string]>): ReadAloudInput<null> =>
  inputOf(
    testOf(["i"]),
    [
      [
        "i",
        itemOf(
          "i",
          `${recordedStem}${recordedChoice.body}`,
          `${stemCatalog}${recordedChoice.catalog}`,
          passages
            .map(
              ([identifier]) =>
                `<qti-assessment-stimulus-ref identifier="${identifier}" href="stimuli/${identifier}.xml"/>`,
            )
            .join(""),
        ),
      ],
    ],
    passages.map(([identifier, xml]) => [identifier, { xml }]),
  );

/**
 * A test of one recorded item reaching one passage, `S`.
 *
 * @param xml - The passage.
 * @returns The input.
 */
const onePassage = (xml: string): ReadAloudInput<null> => passagesInput([["S", xml]]);

describe("a test's read-aloud, each passage", () => {
  for (const [[[heading, following], title], content] of pairs(
    pairs(pairs(headingStates, followingStates), passageForms),
    passageForms,
  )) {
    it(`a heading ${heading}, then ${following}, title ${title}, content ${content}`, () => {
      const said = passageBody(heading, following);

      assert.deepStrictEqual(
        keysOf(onePassage(cardedStimulusOf("S", said.body, { content, title }))),
        [
          ...(said.title && !plays(title) ? ["title-unrecorded S title"] : []),
          ...(said.content && !plays(content) ? ["content-unrecorded S content"] : []),
        ],
      );
    });
  }
});

describe("a passage beside another is said in its content's take, its title's words with it", () => {
  for (const [[heading, following], content] of pairs(
    pairs(headingStates, followingStates),
    passageForms,
  )) {
    it(`a heading ${heading}, then ${following}, content ${content}, beside a recorded passage`, () => {
      const said = passageBody(heading, following);

      assert.deepStrictEqual(
        keysOf(
          passagesInput([
            ["S", cardedStimulusOf("S", said.body, { content, title: "absent" })],
            [
              "S2",
              cardedStimulusOf("S2", "<p>A hen sat.</p>", { content: "digest", title: "absent" }),
            ],
          ]),
        ),
        (said.title || said.content) && !plays(content) ? ["content-unrecorded S content"] : [],
      );
    });
  }
});

/**
 * AlphaTest's legacy catalog of a passage part, its URL in `qti-html-content`: no recording, and
 * still markup the deployed readers read apart, so held to the plain form.
 *
 * @param part - The part, or any id's rest.
 * @param reference - The URL as written.
 * @returns The catalog.
 */
const htmlCatalogOf = (part: string, reference: string): string =>
  `<qti-catalog id="tts-audio-${part}"><qti-card><qti-html-content>${reference}</qti-html-content></qti-card></qti-catalog>`;

/**
 * AlphaTest's legacy passage carriers, each recording both parts with an absolute URL: none is a
 * recording to the check, which reads QTI's spoken cards alone.
 */
const legacyCarriers: Readonly<
  Record<string, { readonly around: string; readonly catalogs: string }>
> = {
  "a qti-html-content in a tts-audio catalog": {
    around: "",
    catalogs: passageParts.map((part) => htmlCatalogOf(part, referenceOf.https)).join(""),
  },
  "a qti-resource": {
    around: passageParts
      .map((part) => `<qti-resource identifier="tts-audio-${part}" href="${referenceOf.https}"/>`)
      .join(""),
    catalogs: "",
  },
  "a qti-resource with -0": {
    around: passageParts
      .map((part) => `<qti-resource identifier="tts-audio-${part}-0" href="${referenceOf.https}"/>`)
      .join(""),
    catalogs: "",
  },
  "a spoken card of an absolute URL on each part": {
    around: "",
    catalogs: "",
  },
};

describe("a passage recorded only in a legacy carrier is unrecorded", () => {
  for (const [name, { around, catalogs }] of Object.entries(legacyCarriers)) {
    it(`a passage recorded in ${name}`, () => {
      const xml =
        catalogs === "" && around === ""
          ? cardedStimulusOf("S", "<h2>The Fox</h2><p>A fox ran home.</p>", {
              content: "https",
              title: "https",
            })
          : stimulusOf("S", "<h2>The Fox</h2><p>A fox ran home.</p>", around, catalogs);

      assert.deepStrictEqual(keysOf(onePassage(xml)), [
        "title-unrecorded S title",
        "content-unrecorded S content",
      ]);
    });
  }
});

/**
 * A case of a recording written in a form the deployed player's reader does not read as Alpha's
 * reader does: the input, the refusal it is, and the form its `why` names.
 */
interface FormCase {
  /**
   * The test, its items and its stimuli.
   */
  readonly input: ReadAloudInput<null>;
  /**
   * The refusal, as the suite compares it.
   */
  readonly refusal: string;
  /**
   * The form its `why` names.
   */
  readonly form: string;
}

/**
 * The forms a spoken card's catalog is written in, every tag plain, that the player's reader reads
 * apart.
 */
const catalogFormNames = [
  "CDATA",
  "a character reference",
  "a comment",
  "a processing instruction or declaration",
] as const;

/**
 * A spoken card's catalog of the id, its file written as given, its entry and file typed as the
 * one recording form is.
 *
 * @param id - The catalog's id.
 * @param file - The file's inside, as written.
 * @param before - Markup written before the card, inside the catalog.
 * @returns The catalog.
 */
const writtenCatalogOf = (id: string, file: string, before: string): string =>
  `<qti-catalog id="${id}">${before}<qti-card support="spoken"><qti-card-entry data-reading-type="computer-read-aloud"><qti-file-href mime-type="audio/webm">${file}</qti-file-href></qti-card-entry></qti-card></qti-catalog>`;

/**
 * Each such form, as a catalog of the id holding the digest recording written in it.
 */
const catalogForms: Readonly<Record<(typeof catalogFormNames)[number], (id: string) => string>> = {
  CDATA: (id) => writtenCatalogOf(id, `<![CDATA[${referenceOf.digest}]]>`, ""),
  "a character reference": (id) => writtenCatalogOf(id, `&#46;${referenceOf.digest.slice(1)}`, ""),
  "a comment": (id) => writtenCatalogOf(id, `${referenceOf.digest}<!-- take two -->`, ""),
  "a processing instruction or declaration": (id) =>
    writtenCatalogOf(id, referenceOf.digest, "<?take two?>"),
};

/**
 * The parts of an item whose catalog may be written in such a form.
 */
const catalogTargets = ["a card", "the stem"] as const;

/**
 * The case of a catalog written in a form, for the stem or a card.
 *
 * @param target - Whose catalog.
 * @param form - The form.
 * @returns The case.
 */
const catalogFormCase = (
  target: (typeof catalogTargets)[number],
  form: (typeof catalogFormNames)[number],
): FormCase => ({
  form,
  input: oneItem(
    itemOf(
      "i",
      `${recordedStem}${recordedChoice.body}`,
      target === "the stem"
        ? `${catalogForms[form]("audio-stem")}${recordedChoice.catalog}`
        : `${stemCatalog}${catalogForms[form]("audio-K")}`,
      "",
    ),
  ),
  refusal: target === "the stem" ? "stem-unrecorded i stem" : "part-unrecorded i K",
});

/**
 * Every case of a recording written in a form the player's reader reads apart: each catalog form
 * for the stem and a card, and a card without an identifier.
 */
const formCases: ReadonlyArray<FormCase> = pairs(catalogTargets, catalogFormNames)
  .map(([target, form]) => catalogFormCase(target, form))
  .concat(
    Object.entries({
      "a card without an identifier":
        '<qti-simple-choice data-catalog-idref="audio-K">A kite</qti-simple-choice>',
    }).map(([form, cards]) => ({
      form,
      input: oneItem(
        itemOf(
          "i",
          `${recordedStem}<qti-choice-interaction response-identifier="R" max-choices="1">${cards}</qti-choice-interaction>`,
          `${stemCatalog}${recordedChoice.catalog}`,
          "",
        ),
      ),
      refusal: "part-unrecorded i qti-simple-choice",
    })),
  );

describe("a recording counts only in the form both readers read alike", () => {
  for (const { form, input, refusal } of formCases) {
    it(`${refusal}: written in ${form}`, () => {
      assert.deepStrictEqual(
        readAloudRefusals(input, hostPlays).map((found) => [
          keyOf(found),
          found.why.endsWith(`written in a form the player does not read: ${form}`),
        ]),
        [[refusal, true]],
      );
    });
  }
});

/**
 * An item written so the deployed reader may read it apart from this one: its body after the
 * recorded stem, markup after its catalogs, and markup before its response declaration.
 */
interface AmbiguousItem {
  /**
   * Its body after the stem.
   */
  readonly body: string;
  /**
   * Markup after its catalogs, inside its catalog info.
   */
  readonly after: string;
  /**
   * Markup before its response declaration.
   */
  readonly around: string;
  /**
   * Its body's start tag.
   */
  readonly bodyTag: string;
}

/**
 * An ambiguous item whose body is the recorded choice and more.
 *
 * @param more - Markup after the choice.
 * @returns The item's parts.
 */
const beyondChoice = (more: string): AmbiguousItem => ({
  after: "",
  around: "",
  body: `${recordedChoice.body}${more}`,
  bodyTag: "<qti-item-body>",
});

/**
 * An ambiguous item whose body is one choice interaction of the cards given.
 *
 * @param cards - The choices.
 * @returns The item's parts.
 */
const choicesOf = (cards: string): AmbiguousItem => ({
  after: "",
  around: "",
  body: `<qti-choice-interaction response-identifier="R" max-choices="1">${cards}</qti-choice-interaction>`,
  bodyTag: "<qti-item-body>",
});

/**
 * An ambiguous item whose catalog info holds more.
 *
 * @param after - The markup after its catalogs.
 * @returns The item's parts.
 */
const catalogsAnd = (after: string): AmbiguousItem => ({
  after,
  around: "",
  body: recordedChoice.body,
  bodyTag: "<qti-item-body>",
});

/**
 * A match interaction of two sets, each written as given, every choice silenced but the bin.
 *
 * @param firstSet - The first set's start tag.
 * @param more - Markup inside the interaction after the sets.
 * @returns The interaction.
 */
const matchOf = (firstSet: string, more: string): string =>
  `<qti-match-interaction response-identifier="R" max-associations="1">${firstSet}<qti-simple-associable-choice identifier="L1" match-max="1" data-qti-suppress-tts="all">dog</qti-simple-associable-choice></qti-simple-match-set><qti-simple-match-set><qti-simple-associable-choice identifier="B1" match-max="1" data-catalog-idref="audio-K">animal</qti-simple-associable-choice></qti-simple-match-set>${more}</qti-match-interaction>`;

/**
 * Items whose markup the deployed reader may read apart from this one: every one is refused whole.
 */
const ambiguousItems: Readonly<Record<string, AmbiguousItem>> = {
  "a CDATA section holding markup": beyondChoice("<p><![CDATA[<b>bold</b>]]></p>"),
  "a body tag with a > in a value": {
    after: "",
    around: "",
    body: recordedChoice.body,
    bodyTag: '<qti-item-body data-note="k>The answer is a">',
  },
  "a body value still holding a reference once decoded": beyondChoice(
    '<p><span title="&amp;lt;b&amp;gt;Key&amp;lt;/b&amp;gt;"></span>Hi.</p>',
  ),
  "a button in the body": beyondChoice("<p><button>Show answer</button></p>"),
  "a card identifier on a feedback's choice": beyondChoice(
    '<qti-feedback-block outcome-identifier="FEEDBACK" identifier="f" show-hide="show"><qti-simple-choice identifier="K" data-catalog-idref="stale">A kite</qti-simple-choice></qti-feedback-block>',
  ),
  "a card identifier on a modal feedback's choice": {
    after: "",
    around:
      '<qti-modal-feedback outcome-identifier="FEEDBACK" identifier="f" show-hide="show"><qti-content-body><qti-simple-choice identifier="K" data-catalog-idref="nope">x</qti-simple-choice></qti-content-body></qti-modal-feedback>',
    body: recordedChoice.body,
    bodyTag: "<qti-item-body>",
  },
  "a card identifier written with a reference": choicesOf(
    '<qti-simple-choice identifier="A&amp;1" data-catalog-idref="audio-K">One</qti-simple-choice>',
  ),
  "a card value holding an attribute name": choicesOf(
    '<qti-simple-choice title=" identifier =" data-catalog-idref="audio-K" identifier="K">A kite</qti-simple-choice>',
  ),
  "a catalog id on two catalogs": catalogsAnd(catalogOf("audio-stem", referenceOf["media/"])),
  "a catalog id written with a reference": catalogsAnd(
    catalogOf("audio-&amp;x", referenceOf.digest),
  ),
  "a catalog of a prefixed card": catalogsAnd(
    `<qti-catalog id="audio-x"><x:qti-card xmlns:x="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" support="spoken"><qti-card-entry><qti-file-href>${referenceOf.digest}</qti-file-href></qti-card-entry></x:qti-card></qti-catalog>`,
  ),
  "a catalog value holding an attribute name": catalogsAnd(
    `<qti-catalog data-note=" id=" id="audio-x"><qti-card support="spoken"><qti-card-entry><qti-file-href>${referenceOf.digest}</qti-file-href></qti-card-entry></qti-card></qti-catalog>`,
  ),
  "a catalog with a single-quoted id": catalogsAnd(
    `<qti-catalog id='audio-x'><qti-card support="spoken"><qti-card-entry><qti-file-href>${referenceOf.digest}</qti-file-href></qti-card-entry></qti-card></qti-catalog>`,
  ),
  "a catalog with its id spaced around =": catalogsAnd(
    `<qti-catalog id = "audio-x"><qti-card support="spoken"><qti-card-entry><qti-file-href>${referenceOf.digest}</qti-file-href></qti-card-entry></qti-card></qti-catalog>`,
  ),
  "a catalog's attribute named in upper case": beyondChoice(
    '<p DATA-CATALOG-IDREF="audio-K">A kite</p>',
  ),
  "a choice in a rubric block": beyondChoice(
    '<qti-rubric-block view="scorer"><qti-simple-choice identifier="Q">Q</qti-simple-choice></qti-rubric-block>',
  ),
  "a choice inside a choice": choicesOf(
    '<qti-simple-choice identifier="K" data-catalog-idref="audio-K">A <qti-simple-choice identifier="B" data-catalog-idref="audio-K">kite</qti-simple-choice></qti-simple-choice>',
  ),
  "a choice interaction after the body": {
    after: "",
    around:
      '<qti-choice-interaction response-identifier="R0" max-choices="1"><qti-simple-choice identifier="A">Apple</qti-simple-choice></qti-choice-interaction>',
    body: "",
    bodyTag: "<qti-item-body>",
  },
  "a choice written as one empty-element tag": choicesOf(
    '<qti-simple-choice identifier="K" data-catalog-idref="audio-K"/><qti-simple-choice identifier="B" data-catalog-idref="audio-K">A bee</qti-simple-choice>',
  ),
  "a choice's end tag with a space": choicesOf(
    '<qti-simple-choice identifier="K" data-catalog-idref="audio-K">A kite</qti-simple-choice ><qti-simple-choice identifier="B" data-catalog-idref="audio-K">A bee</qti-simple-choice>',
  ),
  "a comment holding markup after the catalogs": catalogsAnd(
    '<!-- old: <qti-catalog id="audio-stem"> -->',
  ),
  "a comment holding markup in the body": beyondChoice(
    '<!-- <qti-simple-choice identifier="K" data-qti-suppress-tts="all"> -->',
  ),
  "a feedback block inside the prompt": {
    after: "",
    around: "",
    body: recordedChoice.body.replace(
      "<qti-simple-choice",
      '<qti-prompt>Which one?<qti-feedback-block outcome-identifier="FEEDBACK" identifier="f" show-hide="show"><p>It is K.</p></qti-feedback-block></qti-prompt><qti-simple-choice',
    ),
    bodyTag: "<qti-item-body>",
  },
  "a feedback block with a / in a value": beyondChoice(
    '<qti-feedback-block outcome-identifier="FEEDBACK" identifier="g" show-hide="show" data-x="a/>b"><p>Answer: a</p></qti-feedback-block>',
  ),
  "a feedback block with a / written as a reference": beyondChoice(
    '<qti-feedback-block outcome-identifier="FEEDBACK" identifier="g" show-hide="show" data-x="a&#47;b"><p>Answer: a</p></qti-feedback-block>',
  ),
  "a feedback block with a > in a value": beyondChoice(
    '<qti-feedback-block outcome-identifier="FEEDBACK" identifier="g" show-hide="show" data-x="a&gt;b"><p>Answer: a</p></qti-feedback-block>',
  ),
  "a feedback inline inside a choice": choicesOf(
    '<qti-simple-choice identifier="K" data-catalog-idref="audio-K">A kite<qti-feedback-inline outcome-identifier="FEEDBACK" identifier="f" show-hide="show">Right!</qti-feedback-inline></qti-simple-choice>',
  ),
  "a formula value holding a quote the player decodes again": beyondChoice(
    '<p><span data-latex="&amp;quot;&gt;x"></span>Hi.</p>',
  ),
  "a graph's point names the player shows": beyondChoice(
    '<qti-graphic-gap-match-interaction response-identifier="G" data-point-labels="true" data-point-ids="P,Q" data-qti-suppress-tts="all"/>',
  ),
  'a graph\'s point names whose labels flag is "false"': beyondChoice(
    '<qti-graphic-gap-match-interaction response-identifier="G" data-point-labels="false" data-point-ids="P,Q" data-qti-suppress-tts="all"/>',
  ),
  "a histogram's axis label the player shows": beyondChoice(
    '<qti-portable-custom-interaction response-identifier="H" custom-interaction-type-identifier="urn:x:histogram" data-x-axis-label="Apples picked"/>',
  ),
  "a match set in a match set": {
    after: "",
    around: "",
    body: `<qti-match-interaction response-identifier="R" max-associations="1"><qti-simple-match-set><qti-simple-associable-choice identifier="L1" match-max="1" data-qti-suppress-tts="all">dog</qti-simple-associable-choice><qti-simple-match-set><qti-simple-associable-choice identifier="B1" match-max="1" data-catalog-idref="audio-K">animal</qti-simple-associable-choice></qti-simple-match-set></qti-simple-match-set><qti-simple-match-set><qti-simple-associable-choice identifier="C1" match-max="1" data-qti-suppress-tts="all">cat</qti-simple-associable-choice></qti-simple-match-set></qti-match-interaction>`,
    bodyTag: "<qti-item-body>",
  },
  "a match set in a rubric block": {
    after: "",
    around: "",
    body: `<qti-rubric-block view="scorer"><qti-simple-match-set></qti-simple-match-set></qti-rubric-block>${matchOf("<qti-simple-match-set>", "")}`,
    bodyTag: "<qti-item-body>",
  },
  "a match set with an attribute": {
    after: "",
    around: "",
    body: matchOf('<qti-simple-match-set identifier="S1">', ""),
    bodyTag: "<qti-item-body>",
  },
  "a match's choice outside its sets": {
    after: "",
    around: "",
    body: matchOf(
      "<qti-simple-match-set>",
      '<qti-simple-associable-choice identifier="X1" match-max="1" data-qti-suppress-tts="all">bird</qti-simple-associable-choice>',
    ),
    bodyTag: "<qti-item-body>",
  },
  "a prefixed choice": choicesOf(
    '<x:qti-simple-choice xmlns:x="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="K" data-catalog-idref="audio-K">A kite</x:qti-simple-choice>',
  ),
  "a prefixed feedback block": beyondChoice(
    '<q:qti-feedback-block xmlns:q="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" outcome-identifier="FEEDBACK" identifier="g" show-hide="show"><p>Answer: a</p></q:qti-feedback-block>',
  ),
  "a prefixed paragraph": beyondChoice('<x:p xmlns:x="http://www.w3.org/1999/xhtml">A word.</x:p>'),
  "a prompt in a feedback block before the interaction": beyondChoice(
    '<qti-feedback-block outcome-identifier="FEEDBACK" identifier="g" show-hide="show"><qti-prompt>The answer is A.</qti-prompt></qti-feedback-block>',
  ),
  "a prompt in a modal feedback": {
    after: "",
    around:
      '<qti-modal-feedback outcome-identifier="FEEDBACK" identifier="f" show-hide="show"><qti-content-body><qti-prompt>The answer is A.</qti-prompt></qti-content-body></qti-modal-feedback>',
    body: recordedChoice.body,
    bodyTag: "<qti-item-body>",
  },
  "a prompt in the response declaration": {
    after: "",
    around:
      '<qti-response-declaration identifier="R0" cardinality="single" base-type="identifier"><qti-prompt>The answer is A</qti-prompt></qti-response-declaration>',
    body: recordedChoice.body,
    bodyTag: "<qti-item-body>",
  },
  "a prompt with an attribute": {
    after: "",
    around: "",
    body: recordedChoice.body.replace(
      "<qti-simple-choice",
      '<qti-prompt class="lead">Which one?</qti-prompt><qti-simple-choice',
    ),
    bodyTag: "<qti-item-body>",
  },
  "a quote in a body tag's value": beyondChoice('<p title="say &quot;hi&quot;">Hi.</p>'),
  "a second match interaction": {
    after: "",
    around: "",
    body: `${matchOf("<qti-simple-match-set>", "")}${matchOf("<qti-simple-match-set>", "").replaceAll('identifier="L1"', 'identifier="L2"').replaceAll('identifier="B1"', 'identifier="B2"')}`,
    bodyTag: "<qti-item-body>",
  },
  "a select in an inline choice interaction": {
    after: "",
    around: "",
    body: '<p>Pick <qti-inline-choice-interaction response-identifier="R"><qti-inline-choice identifier="I" data-catalog-idref="audio-K">kite</qti-inline-choice><select><option>x</option></select></qti-inline-choice-interaction></p>',
    bodyTag: "<qti-item-body>",
  },
  "a single-quoted choice attribute": choicesOf(
    "<qti-simple-choice identifier='K' data-catalog-idref=\"audio-K\">A kite</qti-simple-choice>",
  ),
  "a stem's naming element holding an attribute name in a value": {
    after: "",
    around: "",
    body: `<p title=" data-catalog-idref=" data-catalog-idref="audio-stem">Which?</p>${recordedChoice.body}`,
    bodyTag: "<qti-item-body>",
  },
  "a stem's naming element prefixed": {
    after: "",
    around: "",
    body: `<x:p xmlns:x="http://www.w3.org/1999/xhtml" data-catalog-idref="audio-stem">Which?</x:p>${recordedChoice.body}`,
    bodyTag: "<qti-item-body>",
  },
  "a stem's naming element single-quoted": {
    after: "",
    around: "",
    body: `<p data-catalog-idref='audio-stem'>Which?</p>${recordedChoice.body}`,
    bodyTag: "<qti-item-body>",
  },
  "a stimulus reference with its href first": {
    after: "",
    around: '<qti-assessment-stimulus-ref href="s.xml" identifier="S"/>',
    body: recordedChoice.body,
    bodyTag: "<qti-item-body>",
  },
  "a stimulus referred to twice": {
    after: "",
    around:
      '<qti-assessment-stimulus-ref identifier="S" href="s.xml"/><qti-assessment-stimulus-ref identifier="S" href="s.xml"/>',
    body: recordedChoice.body,
    bodyTag: "<qti-item-body>",
  },
  "a text input in the body": beyondChoice('<p>Name: <input type="text" value="Kite"/></p>'),
  "an attribute name holding a letter beyond ASCII": beyondChoice('<p tïtle="x">A kite</p>'),
  "an element name starting with _": beyondChoice("<p><_b>A kite</_b></p>"),
  "an element named after a card element": beyondChoice(
    '<qti-simple-choice-note identifier="N"></qti-simple-choice-note>',
  ),
  "an element named like an interaction": beyondChoice("<qti-choice-interaction-note/>"),
  "an element named like the item body": {
    after: "",
    around: "<qti-item-body-note/>",
    body: recordedChoice.body,
    bodyTag: "<qti-item-body>",
  },
  "an element named like the prompt in another case": beyondChoice(
    "<p><QTI-Prompt>Which?</QTI-Prompt></p>",
  ),
  "an inline choice outside its interaction": beyondChoice(
    '<p>Or <qti-inline-choice identifier="a" data-catalog-idref="audio-K">this</qti-inline-choice>.</p>',
  ),
  "an instruction holding markup": beyondChoice("<?note <b>?>"),
  "an interaction tag with a > in a value": {
    after: "",
    around: "",
    body: recordedChoice.body.replace('max-choices="1"', 'max-choices="1" data-note="a>b"'),
    bodyTag: "<qti-item-body>",
  },
};

/**
 * Passages whose markup the deployed reader may read apart from this one, each as its resources
 * and catalogs: every one is refused whole.
 */
const ambiguousPassages: Readonly<
  Record<
    string,
    {
      readonly around: string;
      readonly body: string;
      readonly bodyTag: string;
      readonly catalogs: string;
    }
  >
> = {
  "a catalog id not first": {
    around: "",
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: `<qti-catalog data-take="2" id="tts-audio-title"><qti-card><qti-html-content>${referenceOf.digest}</qti-html-content></qti-card></qti-catalog>`,
  },
  "a catalog id on two catalogs": {
    around: "",
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: `${htmlCatalogOf("content", referenceOf.digest)}${htmlCatalogOf("content", referenceOf.digest)}`,
  },
  "a comment holding markup": {
    around: "",
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: `${htmlCatalogOf("content", referenceOf.digest)}<!-- <qti-html-content>gone</qti-html-content> -->`,
  },
  "a feedback block in its body": {
    around: "",
    body: '<p>A fox ran home.</p><qti-feedback-block outcome-identifier="F" identifier="f" show-hide="show"><p>Key: B</p></qti-feedback-block>',
    bodyTag: "<qti-stimulus-body>",
    catalogs: "",
  },
  "a prefixed qti-resource": {
    around: `<x:qti-resource xmlns:x="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="tts-audio-content" href="${referenceOf.digest}"/>`,
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: "",
  },
  "a qti-html-content with attributes": {
    around: "",
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: `<qti-catalog id="tts-audio-title"><qti-card><qti-html-content xml:lang="en">${referenceOf.digest}</qti-html-content></qti-card></qti-catalog>`,
  },
  "a qti-resource href holding =": {
    around: `<qti-resource identifier="tts-audio-content" href="${referenceOf.digest}?v=1"/>`,
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: "",
  },
  "a qti-resource named in another attribute first": {
    around: `<qti-resource data-identifier="tts-audio-title" href="${referenceOf.digest}"/><qti-resource identifier="tts-audio-title" href="${referenceOf.digest}"/>`,
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: "",
  },
  "a qti-resource naming its identifier twice": {
    around: `<qti-resource data-identifier="x" identifier="tts-audio-title" href="${referenceOf.digest}"/>`,
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: "",
  },
  "a qti-resource with a > in a value": {
    around: `<qti-resource title="a>b" identifier="tts-audio-content" href="${referenceOf.digest}"/>`,
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: "",
  },
  "a qti-resource with its href first": {
    around: `<qti-resource href="${referenceOf.digest}" identifier="tts-audio-title"/>`,
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: "",
  },
  "a rubric block for the candidate in its body": {
    around: "",
    body: '<p>A fox ran home.</p><qti-rubric-block view="candidate"><p>Read it.</p></qti-rubric-block>',
    bodyTag: "<qti-stimulus-body>",
    catalogs: "",
  },
  "a select in its body": {
    around: "",
    body: "<p>Pick <select><option>one</option></select></p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: "",
  },
  "a single-quoted catalog id": {
    around: "",
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: `<qti-catalog id='tts-audio-content'><qti-card><qti-html-content>${referenceOf.digest}</qti-html-content></qti-card></qti-catalog>`,
  },
  "a span whose title holds markup": {
    around: "",
    body: '<p><span title="&quot;&gt;The hidden key is B"></span></p>',
    bodyTag: "<qti-stimulus-body>",
    catalogs: "",
  },
  "a stimulus body with an attribute": {
    around: "",
    body: "<p>A fox ran home.</p>",
    bodyTag: '<qti-stimulus-body class="x">',
    catalogs: "",
  },
  "an & in a qti-resource href": {
    around: `<qti-resource identifier="tts-audio-title" href="${referenceOf.digest}?a=1&amp;b=2"/>`,
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: "",
  },
  "text outside its body": {
    around: "<p>Outside text</p>",
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: "",
  },
};

/**
 * Tests whose markup the deployed reader may read apart from this one, each as markup in its
 * section: every one is refused whole.
 */
const ambiguousTests: Readonly<Record<string, string>> = {
  "a comment holding an item reference":
    '<!-- <qti-assessment-item-ref identifier="j" href="j.xml"/> -->',
  "an item reference single-quoted": "<qti-assessment-item-ref identifier='j' href=\"j.xml\"/>",
};

describe("a document not in plain form is refused whole", () => {
  for (const [name, { body, after, around, bodyTag }] of Object.entries(ambiguousItems)) {
    it(`an item with ${name}`, () => {
      assert.deepStrictEqual(
        keysOf(
          oneItem(
            itemOf(
              "i",
              name.startsWith("a stem's") ? body : `${recordedStem}${body}`,
              `${stemCatalog}${recordedChoice.catalog}${after}`,
              around,
            ).replace("<qti-item-body>", bodyTag),
          ),
        ),
        [
          "form-ambiguous i",
          ...(around.includes("qti-assessment-stimulus-ref")
            ? ["stimulus-absent S qti-assessment-stimulus-ref"]
            : []),
        ],
      );
    });
  }
  for (const [name, { around, body, bodyTag, catalogs }] of Object.entries(ambiguousPassages)) {
    it(`a passage with ${name}`, () => {
      assert.deepStrictEqual(
        keysOf(
          onePassage(
            stimulusOf("S", body, around, catalogs).replace("<qti-stimulus-body>", bodyTag),
          ),
        ),
        ["form-ambiguous S"],
      );
    });
  }
  for (const [name, markup] of Object.entries(ambiguousTests)) {
    it(`a test with ${name}`, () => {
      assert.deepStrictEqual(
        keysOf(
          inputOf(
            testOf(["i"]).replace(
              "</qti-assessment-section>",
              `${markup}</qti-assessment-section>`,
            ),
            [["i", itemOf("i", recordedChoice.body, recordedChoice.catalog, "")]],
            [],
          ),
        ),
        ["form-ambiguous t"],
      );
    });
  }
});

/**
 * Interaction kinds an item may hold more than one of, each written twice, every part recorded or
 * silenced.
 */
const repeatable: Readonly<Record<string, string>> = {
  "a text entry":
    '<p>Boxes: <qti-text-entry-interaction response-identifier="R1"/> and <qti-text-entry-interaction response-identifier="R2"/>.</p>',
  "an end attempt":
    '<p>Done? <qti-end-attempt-interaction response-identifier="E1"/> <qti-end-attempt-interaction response-identifier="E2"/></p>',
  "an extended text":
    '<qti-extended-text-interaction response-identifier="R1"/><qti-extended-text-interaction response-identifier="R2"/>',
  "an inline choice":
    '<p>A <qti-inline-choice-interaction response-identifier="R1"><qti-inline-choice identifier="I1" data-catalog-idref="audio-K">kite</qti-inline-choice></qti-inline-choice-interaction> and a <qti-inline-choice-interaction response-identifier="R2"><qti-inline-choice identifier="I2" data-catalog-idref="audio-K">bee</qti-inline-choice></qti-inline-choice-interaction>.</p>',
};

describe("an interaction kind that holds no card or match set may repeat", () => {
  for (const [name, body] of Object.entries(repeatable)) {
    it(`two of ${name} pass`, () => {
      assert.deepStrictEqual(
        keysOf(
          oneItem(
            itemOf("i", `${recordedStem}${body}`, `${stemCatalog}${recordedChoice.catalog}`, ""),
          ),
        ),
        [],
      );
    });
  }
});

/**
 * Tags pretty-printed where the deployed reader's text matchers take any white space, each with its
 * attributes on lines of their own, in an otherwise recorded test: each passes.
 */
const prettyPrinted: Readonly<Record<string, ReadAloudInput<null>>> = {
  "a choice interaction's tag": oneItem(
    itemOf(
      "i",
      `${recordedStem}${recordedChoice.body.replace('<qti-choice-interaction response-identifier="R" max-choices="1">', '<qti-choice-interaction\n    response-identifier="R"\n    max-choices="1"\n>')}`,
      `${stemCatalog}${recordedChoice.catalog}`,
      "",
    ),
  ),
  "a choice's tag and its catalog's": oneItem(
    itemOf(
      "i",
      `${recordedStem}<qti-choice-interaction response-identifier="R" max-choices="1"><qti-simple-choice\n  identifier="K"\n  data-catalog-idref="audio-K"\n>A kite</qti-simple-choice></qti-choice-interaction>`,
      `${stemCatalog}${recordedChoice.catalog.replace('<qti-catalog id="audio-K">', '<qti-catalog\n  id="audio-K"\n>')}`,
      "",
    ),
  ),
  "a graph whose point-labels flag is off": oneItem(
    itemOf(
      "i",
      `${recordedStem}${recordedChoice.body}<qti-graphic-gap-match-interaction response-identifier="G" data-point-labels="false"/>`,
      `${stemCatalog}${recordedChoice.catalog}`,
      "",
    ),
  ),
  "a graphic gap match's gap text, silenced": oneItem(
    itemOf(
      "i",
      `${recordedStem}<qti-graphic-gap-match-interaction\n  response-identifier="R"\n><img src="map.png" alt=""/><qti-gap-text identifier="T" match-max="1" data-qti-suppress-tts="all">lake</qti-gap-text><qti-associable-hotspot identifier="H" shape="circle" coords="1,1,1" match-max="1"/></qti-graphic-gap-match-interaction>`,
      stemCatalog,
      "",
    ),
  ),
  "a passage's root and paragraph": onePassage(
    cardedStimulusOf("S", '<p\n  class="lede">A fox ran home.</p>', {
      content: "digest",
      title: "absent",
    }).replace(
      '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="S"',
      '<qti-assessment-stimulus\n  xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0"\n  identifier="S"',
    ),
  ),
  "a picture in the stem": oneItem(
    itemOf(
      "i",
      `<p data-catalog-idref="audio-stem">Which one is red? <img\n  src="kite.png"\n  alt="a kite"/></p>${recordedChoice.body}`,
      `${stemCatalog}${recordedChoice.catalog}`,
      "",
    ),
  ),
  "a stem formula holding a > written as a reference": oneItem(
    itemOf(
      "i",
      `<p data-catalog-idref="audio-stem">Is <span data-latex="x &gt; 3"></span>?</p>${recordedChoice.body}`,
      `${stemCatalog}${recordedChoice.catalog}`,
      "",
    ),
  ),
  "a stem formula writing a dollar as a reference": oneItem(
    itemOf(
      "i",
      `<p data-catalog-idref="audio-stem">It costs <span data-latex="\\&amp;#36;899.00"></span>.</p>${recordedChoice.body}`,
      `${stemCatalog}${recordedChoice.catalog}`,
      "",
    ),
  ),
  "a stimulus reference's tag": inputOf(
    testOf(["i"]),
    [
      [
        "i",
        itemOf(
          "i",
          `${recordedStem}${recordedChoice.body}`,
          `${stemCatalog}${recordedChoice.catalog}`,
          '<qti-assessment-stimulus-ref\n  identifier="S"\n  href="s.xml"\n/>',
        ),
      ],
    ],
    [
      [
        "S",
        {
          xml: cardedStimulusOf("S", "<p>A fox ran home.</p>", {
            content: "digest",
            title: "absent",
          }),
        },
      ],
    ],
  ),
  "a test part's tag": {
    ...oneItem(
      itemOf(
        "i",
        `${recordedStem}${recordedChoice.body}`,
        `${stemCatalog}${recordedChoice.catalog}`,
        "",
      ),
    ),
    test: testOf(["i"]).replace(
      '<qti-test-part identifier="p" navigation-mode="linear" submission-mode="individual">',
      '<qti-test-part\n  identifier="p"\n  navigation-mode="linear"\n  submission-mode="individual"\n>',
    ),
  },
  "an empty drop-down placeholder": oneItem(
    itemOf(
      "i",
      '<p data-catalog-idref="audio-stem">Pick <qti-inline-choice-interaction response-identifier="R" data-prompt=""><qti-inline-choice identifier="I" data-catalog-idref="audio-K">kite</qti-inline-choice></qti-inline-choice-interaction></p>',
      `${stemCatalog}${recordedChoice.catalog}`,
      "",
    ),
  ),
  "the item's root and its body": oneItem(
    itemOf(
      "i",
      `${recordedStem}${recordedChoice.body}`,
      `${stemCatalog}${recordedChoice.catalog}`,
      "",
    )
      .replace(
        '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i" title="Made up" adaptive="false" time-dependent="false">',
        '<qti-assessment-item\n  xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0"\n  identifier="i"\n  title="Made up"\n  adaptive="false"\n  time-dependent="false"\n>',
      )
      .replace("<qti-item-body>", "<qti-item-body\n>")
      .replace("</qti-item-body>", "</qti-item-body\n>"),
  ),
};

describe("pretty-printed markup the deployed matchers do not read as written passes", () => {
  for (const [name, input] of Object.entries(prettyPrinted)) {
    it(`a recorded test with ${name} pretty-printed passes`, () => {
      assert.deepStrictEqual(keysOf(input), []);
    });
  }
});

/**
 * The documents that may be absent, each with the input that lacks it and its refusal.
 */
const absent = {
  item: {
    input: inputOf(testOf(["gone"]), [], []),
    refusal: "item-absent gone qti-assessment-item-ref",
  },
  stimulus: {
    input: { ...onePassage(""), stimuli: new Map() },
    refusal: "stimulus-absent S qti-assessment-stimulus-ref",
  },
} as const;

describe("a test's read-aloud refuses a document it reaches that is absent", () => {
  for (const [name, { input, refusal }] of Object.entries(absent)) {
    it(`an absent ${name}`, () => {
      assert.deepStrictEqual(keysOf(input), [refusal]);
    });
  }
});

/**
 * Markup no reader reads as XML, by name.
 */
const illNames = [
  "a bare ampersand",
  "a comment that never ends",
  "an unknown entity",
  "tags that do not nest",
] as const;

/**
 * Markup no reader reads as XML, each written into a paragraph's text.
 */
const illForms: Readonly<Record<(typeof illNames)[number], string>> = {
  "a bare ampersand": "<p>A & B</p>",
  "a comment that never ends": "<p>A</p><!-- never",
  "an unknown entity": "<p>A &nbsp; B</p>",
  "tags that do not nest": "<p><b>A</p></b>",
};

/**
 * The documents that may be ill-formed.
 */
const illDocumentNames = ["item", "stimulus", "test"] as const;

/**
 * The documents that may be ill-formed, each with the input holding the ill-formed markup.
 */
const illDocuments: Readonly<
  Record<(typeof illDocumentNames)[number], (ill: string) => ReadAloudInput<null>>
> = {
  item: (ill) => oneItem(itemOf("i", ill, "", "")),
  stimulus: (ill) => onePassage(stimulusOf("S", ill, "", "")),
  test: (ill) => inputOf(testOf([]).replace("</qti-test-part>", `${ill}</qti-test-part>`), [], []),
};

/**
 * The refusal each ill-formed document is.
 */
const illRefusals: Readonly<Record<(typeof illDocumentNames)[number], string>> = {
  item: "item-unreadable i markup",
  stimulus: "stimulus-unreadable S markup",
  test: "test-unreadable  markup",
};

describe("a test's read-aloud refuses an ill-formed document, never throwing", () => {
  for (const [document, ill] of pairs(illDocumentNames, illNames)) {
    it(`an ill-formed ${document}: ${ill}`, () => {
      assert.deepStrictEqual(keysOf(illDocuments[document](illForms[ill])), [
        illRefusals[document],
      ]);
    });
  }
});

/**
 * Documents the check reads nothing from, each with its input and refusal.
 */
const vacant: Readonly<
  Record<string, { readonly input: ReadAloudInput<null>; readonly refusal: string }>
> = {
  "a passage without a body": {
    input: onePassage(
      '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="S" title="The Fox"/>',
    ),
    refusal: "stimulus-unreadable S markup",
  },
  "a test reaching items through a section reference": {
    input: inputOf(
      testOf([]).replace(
        "</qti-test-part>",
        '<qti-assessment-section-ref identifier="S2" href="s2.xml"/></qti-test-part>',
      ),
      [],
      [],
    ),
    refusal: "section-ref-unread t S2",
  },
  "a test reaching no item": {
    input: inputOf(testOf([]), [], []),
    refusal: "test-empty t markup",
  },
  "an item without a body": {
    input: oneItem(
      '<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="i" title="Made up"><qti-item-body/><p>Which one?</p></qti-assessment-item>',
    ),
    refusal: "item-unreadable i markup",
  },
};

describe("a test's read-aloud refuses a document it reads nothing from", () => {
  for (const [name, { input, refusal }] of Object.entries(vacant)) {
    it(`${name} is refused`, () => {
      assert.deepStrictEqual(keysOf(input), [refusal]);
    });
  }
});

describe("a test's read-aloud checks each document once", () => {
  for (const times of Array.from({ length: 3 }, (_, index) => index + 2)) {
    it(`an unrecorded item the test reaches ${String(times)} times is refused once`, () => {
      assert.deepStrictEqual(
        keysOf(
          inputOf(
            testOf(Array.from({ length: times }, () => "i")),
            [["i", itemOf("i", "<p>Unrecorded.</p>", "", "")]],
            [],
          ),
        ),
        ["stem-unrecorded i stem"],
      );
    });
  }
});

/**
 * The sizes each hostile test is grown to, the larger four times the smaller: a check linear in
 * the markup does four times the work on the larger; a quadratic one, sixteen times.
 */
const hostileSizes = [100_000, 400_000] as const;

/**
 * The most a check of the larger hostile test may work per character against the smaller, as a
 * ratio of their work per character (the check's own count, `readAloudWork`).
 *
 * @limitKind derived
 * @owner this suite (plate/alpha/read-aloud-recorded/linear)
 * @unit ratio of work per character, the larger test's to the smaller's
 * @scope one hostile kind, each size checked once
 * @derivation A linear check works a·n + b, b ≥ 0 (the documents around the hostile part), so its
 *   work per character at four times the size is at most the smaller's (ratio ≤ 1); a quadratic
 *   check's grows four times (ratio ≈ 4). A quarter again above 1 holds a piece that overshoots its
 *   size by less than one piece, and stays far under the quadratic 4.
 * @from {@link hostileSizes}
 */
const linearPerCharacter = 1.25;

/**
 * A hostile piece, repeated to a size, its n-th copy written by `piece(n)`.
 *
 * @param size - The size.
 * @param piece - The n-th copy.
 * @returns The copies.
 */
const grown = (size: number, piece: (n: number) => string): string => {
  const copies: Array<string> = [];
  let length = 0;
  for (let n = 0; length < size; n += 1) {
    const next = piece(n);
    copies.push(next);
    length += next.length;
  }
  return copies.join("");
};

/**
 * The kinds of hostile test, each grown to a size of {@link hostileSizes}: a passage's resource
 * tag naming its identifier many times, many resources, many `qti-html-content` after a part's
 * catalog, many catalogs, many cards naming one catalog with a long one, many cards with their own,
 * deep nesting, many comments, many headings, many match sets, and many items and passages.
 */
const hostileKinds = [
  "a resource naming its identifier again and again",
  "resources",
  "html contents",
  "catalogs",
  "cards on one long catalog",
  "cards",
  "nesting",
  "comments",
  "headings",
  "match sets",
  "labels",
  "gap labels",
  "inline blocks",
  "items and passages",
] as const;

/**
 * The hostile test of a kind and a size.
 *
 * @param kind - The kind.
 * @param size - The size.
 * @returns The input.
 */
const hostileInput = (kind: (typeof hostileKinds)[number], size: number): ReadAloudInput<null> => {
  const passage = (around: string, catalogs: string, body: string): ReadAloudInput<null> =>
    onePassage(stimulusOf("S", `<h2>The Fox</h2>${body}<p>A fox ran home.</p>`, around, catalogs));
  const item = (body: string, catalogs: string): ReadAloudInput<null> =>
    oneItem(itemOf("i", `${recordedStem}${body}`, `${stemCatalog}${catalogs}`, ""));
  if (kind === "a resource naming its identifier again and again") {
    return passage(
      `<qti-resource ${grown(size, (n) => `x${String(n)}identifier="tts-audio-title" `)}/>`,
      "",
      "",
    );
  }
  if (kind === "resources") {
    return passage(
      grown(size, (n) => `<qti-resource identifier="r${String(n)}" href="${referenceOf.digest}"/>`),
      "",
      "",
    );
  }
  if (kind === "html contents") {
    return passage(
      "",
      `<qti-catalog id="tts-audio-title"><qti-card>${grown(size, () => "<qti-html-content></qti-html-content>")}</qti-card></qti-catalog>`,
      "",
    );
  }
  if (kind === "catalogs") {
    return passage(
      "",
      grown(size, (n) => htmlCatalogOf(`other-${String(n)}`, referenceOf.digest)),
      "",
    );
  }
  if (kind === "cards on one long catalog") {
    const long = catalogOf("audio-C", referenceOf.digest).replace(
      '<qti-catalog id="audio-C"',
      `<qti-catalog id="audio-C" data-note="${"a".repeat(size / 2)}"`,
    );
    return item(
      `<qti-choice-interaction response-identifier="R" max-choices="1">${grown(size / 2, (n) => `<qti-simple-choice identifier="C${String(n)}" data-catalog-idref="audio-C">A kite</qti-simple-choice>`)}</qti-choice-interaction>`,
      long,
    );
  }
  if (kind === "cards") {
    const cards = grown(
      size / 2,
      (n) =>
        `<qti-simple-choice identifier="C${String(n)}" data-catalog-idref="audio-C${String(n)}">A kite</qti-simple-choice>`,
    );
    const count = cards.split("<qti-simple-choice ").length - 1;
    return item(
      `<qti-choice-interaction response-identifier="R" max-choices="1">${cards}</qti-choice-interaction>`,
      Array.from({ length: count }, (_, n) =>
        catalogOf(`audio-C${String(n)}`, referenceOf.digest),
      ).join(""),
    );
  }
  if (kind === "nesting") {
    const depth = Math.floor(size / 11);
    return item(`${"<div>".repeat(depth)}Deep${"</div>".repeat(depth)}`, "");
  }
  if (kind === "comments") {
    return item(
      grown(size, () => "<!-- a remark --><p>A word.</p>"),
      "",
    );
  }
  if (kind === "headings") {
    return passage(
      "",
      "",
      grown(size, () => "<h3>A heading</h3>"),
    );
  }
  if (kind === "labels") {
    return item(
      grown(
        size,
        (n) =>
          `<div class="qti-well"><p data-catalog-idref="audio-L${String(n % 50)}">A dog <span data-catalog-idref="audio-M">runs</span>.</p></div>`,
      ),
      Array.from({ length: 50 }, (_, n) =>
        catalogOf(`audio-L${String(n)}`, referenceOf.digest),
      ).join(""),
    );
  }
  if (kind === "gap labels") {
    return item(
      `<qti-gap-match-interaction response-identifier="R" max-associations="1">${silencedGapText}${grown(size, () => '<p><span data-qti-suppress-tts="all"/><span data-catalog-idref="audio-G">A dog</span> <!-- a remark --></p>')}<p><qti-gap identifier="G"/></p></qti-gap-match-interaction>`,
      "",
    );
  }
  if (kind === "inline blocks") {
    return item(
      grown(
        size,
        (n) =>
          `<div><!-- a remark --><span data-catalog-idref="audio-L">Dogs</span>: <qti-text-entry-interaction response-identifier="R${String(n)}"/></div>`,
      ),
      catalogOf("audio-L", referenceOf.digest),
    );
  }
  if (kind === "match sets") {
    return item(
      `<qti-match-interaction response-identifier="R" max-associations="1">${grown(size, (n) => `<qti-simple-match-set><qti-simple-associable-choice identifier="M${String(n)}" match-max="1" data-qti-suppress-tts="all">a</qti-simple-associable-choice></qti-simple-match-set>`)}</qti-match-interaction>`,
      "",
    );
  }
  const count = Math.floor(size / 1000);
  const ids = Array.from({ length: count }, (_, n) => `i${String(n)}`);
  return inputOf(
    testOf(ids),
    ids.map((id): readonly [string, string] => [
      id,
      itemOf(
        id,
        `${recordedStem}${recordedChoice.body}`,
        `${stemCatalog}${recordedChoice.catalog}`,
        `<qti-assessment-stimulus-ref identifier="S${id}" href="s.xml"/>`,
      ),
    ]),
    ids.map((id): readonly [string, StimulusRecord] => [
      `S${id}`,
      {
        xml: cardedStimulusOf(`S${id}`, "<p>A fox ran home.</p>", {
          content: "digest",
          title: "absent",
        }),
      },
    ]),
  );
};

/**
 * The characters a check reads: its test's, its items' and its stimuli's.
 *
 * @param input - The input.
 * @returns The characters.
 */
const charactersOf = (input: ReadAloudInput<null>): number =>
  input.test.length +
  [...input.items.values()].reduce((total, { xml }) => total + xml.length, 0) +
  [...input.stimuli.values()].reduce((total, { xml }) => total + xml.length, 0);

describe("a test's read-aloud is checked with work linear in its markup", () => {
  it.effect(
    `checks a hostile test of every kind with work linear in its size: ${String(hostileKinds.length)} kinds`,
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "a test of 100,000 and of 400,000 characters of a resource tag naming its identifier again and again, resources, html contents after a part's catalog, catalogs, cards on one long catalog, cards with their own, nesting, comments, headings, match sets, labels, gap labels after self-closed spans, blocks holding text entries, or items and passages",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<"checked">(["checked"] as const),
            generator: (source) => source.draw(element(hostileKinds)),
            literal: Formatter.format,
            oracle: { kind: "universal", name: "a check linear in the markup" },
            suite: "plate/alpha/read-aloud-recorded/linear",
          },
          (kind, c) =>
            Effect.sync(() => {
              const [smaller, larger] = hostileSizes.map((size) => hostileInput(kind, size));
              const perCharacter = (input: ReadAloudInput<null> | undefined): number =>
                input === undefined ? 0 : readAloudWork(input, hostPlays) / charactersOf(input);

              c.note("checked");

              assert.isAtMost(
                perCharacter(larger) / perCharacter(smaller),
                linearPerCharacter,
                `work per character of 400 KB over 100 KB of ${kind}`,
              );
            }),
        ),
      ),
  );
});

/**
 * The kinds of hostile fragments `saidPartsIn` reads, each grown to a size of {@link hostileSizes}:
 * many labels in one fragment, many fragments, deep nesting, and a gap match's content of many
 * labels after self-closed spans.
 */
const hostileFragmentKinds = ["labels", "fragments", "nesting", "gap content"] as const;

/**
 * The hostile fragments of a kind and a size.
 *
 * @param kind - The kind.
 * @param size - The size.
 * @returns The fragments.
 */
const hostileFragments = (
  kind: (typeof hostileFragmentKinds)[number],
  size: number,
): ReadonlyArray<{ readonly markup: string; readonly within: Record<string, string> }> => {
  const label = '<p class="qti-well" data-catalog-idref="audio-L">A dog.</p>';
  if (kind === "labels") {
    return [{ markup: grown(size, () => label), within: {} }];
  }
  if (kind === "fragments") {
    return Array.from({ length: Math.floor(size / label.length) }, () => ({
      markup: label,
      within: {},
    }));
  }
  if (kind === "nesting") {
    const depth = Math.floor(size / 50);
    return [
      {
        markup: `${'<div class="qti-bordered">'.repeat(depth)}${label}${"</div>".repeat(depth)}`,
        within: {},
      },
    ];
  }
  return [
    {
      markup: grown(
        size,
        () => '<span data-qti-suppress-tts="all"/><span data-catalog-idref="audio-G">A dog</span>',
      ),
      within: { interaction: "qti-gap-match-interaction", region: "qti-gap-match-interaction" },
    },
  ];
};

describe("saidPartsIn reads served fragments with work linear in their markup", () => {
  it.effect(
    `reads hostile fragments of every kind with work linear in their size: ${String(hostileFragmentKinds.length)} kinds`,
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "fragments of 100,000 and of 400,000 characters of labels, of one label each, of deep nesting, or of a gap match's content",
            caseHang: Duration.seconds(60),
            coverage: requiredInSpace<"read">(["read"] as const),
            generator: (source) => source.draw(element(hostileFragmentKinds)),
            literal: Formatter.format,
            oracle: { kind: "universal", name: "a read linear in the markup" },
            suite: "plate/alpha/read-aloud-recorded/said-parts-linear",
          },
          (kind, c) =>
            Effect.sync(() => {
              const perCharacter = (size: number): number => {
                const fragments = hostileFragments(kind, size);
                return (
                  saidPartsWork(fragments) /
                  fragments.reduce((total, { markup }) => total + markup.length, 0)
                );
              };

              c.note("read");

              assert.isAtMost(
                perCharacter(hostileSizes[1]) / perCharacter(hostileSizes[0]),
                linearPerCharacter,
                `work per character of 400 KB over 100 KB of ${kind}`,
              );
            }),
        ),
      ),
  );
});

/**
 * An attribute the player shows the text of, on its element: an item body carrying it, written
 * with the value and its element's other attributes given and no other said words but recorded
 * cards; the part that carries its words where the player plays one, `"stem"` where the stem's
 * take says it, `"none"` where the player plays no recording for it, so only a silencing mark
 * covers it; and whether a value says something (an `alt` of white space is said, as the voicing
 * pipeline reads it; every other needs more than white space).
 */
interface ShownAttribute {
  readonly element: string;
  readonly attribute: string;
  readonly carrier: "stem" | "none";
  readonly says: (value: string) => boolean;
  readonly body: (written: string, attributes: string) => string;
}

/**
 * Every attribute QTI 3.0.1 declares whose text the player shows, as the review of the player's
 * renderers found it: a picture's alternative, a hotspot's label, an End Attempt's title, a
 * drop-down's placeholder and a match table's header cell.
 */
const shownDeclared: ReadonlyArray<ShownAttribute> = [
  {
    attribute: "alt",
    body: (written, attributes) => `<p><img src="a.png"${written}${attributes}/></p>`,
    carrier: "stem",
    element: "img",
    says: (value) => value !== "",
  },
  {
    attribute: "hotspot-label",
    body: (written, attributes) =>
      `<qti-hotspot-interaction response-identifier="R" max-choices="1"><img src="map.png" alt=""/><qti-hotspot-choice identifier="H" shape="circle" coords="1,1,1"${written}${attributes}/></qti-hotspot-interaction>`,
    carrier: "none",
    element: "qti-hotspot-choice",
    says: (value) => value.trim() !== "",
  },
  {
    attribute: "hotspot-label",
    body: (written, attributes) =>
      `<qti-graphic-associate-interaction response-identifier="R" max-associations="1"><img src="map.png" alt=""/><qti-associable-hotspot identifier="H" shape="circle" coords="1,1,1" match-max="1"${written}${attributes}/></qti-graphic-associate-interaction>`,
    carrier: "none",
    element: "qti-associable-hotspot",
    says: (value) => value.trim() !== "",
  },
  {
    attribute: "title",
    body: (written, attributes) =>
      `<p><qti-end-attempt-interaction response-identifier="H"${written}${attributes}/></p>`,
    carrier: "none",
    element: "qti-end-attempt-interaction",
    says: (value) => value.trim() !== "",
  },
  {
    attribute: "data-prompt",
    body: (written, attributes) =>
      `<p><qti-inline-choice-interaction response-identifier="R"${written}${attributes}><qti-inline-choice identifier="I" data-catalog-idref="audio-K">kite</qti-inline-choice></qti-inline-choice-interaction></p>`,
    carrier: "stem",
    element: "qti-inline-choice-interaction",
    says: (value) => value.trim() !== "",
  },
  {
    attribute: "data-first-column-header",
    body: (written, attributes) =>
      matchOf("<qti-simple-match-set>", "").replace(
        'max-associations="1"',
        `max-associations="1" class="qti-match-tabular"${written}${attributes}`,
      ),
    carrier: "stem",
    element: "qti-match-interaction",
    says: (value) => value.trim() !== "",
  },
];

/**
 * The attributes the player shows the text of that QTI 3.0.1 does not declare, each on an element
 * it is written on: a histogram's axis labels and a graph's line and point names.
 */
const shownUndeclared: ReadonlyArray<readonly [string, string]> = [
  ["qti-portable-custom-interaction", "data-x-axis-label"],
  ["qti-portable-custom-interaction", "data-y-axis-label"],
  ["qti-graphic-gap-match-interaction", "data-line-ids"],
  ["qti-graphic-gap-match-interaction", "data-point-ids"],
];

/**
 * Whether QTI 3.0.1's schema declares an attribute, in no namespace, on an element (the XSD's
 * projection plate keeps, `#plate/validate/tables.ts`).
 *
 * @param local - The element's local name.
 * @param attribute - The attribute's local name.
 * @returns Whether it does.
 */
const declares = (local: string, attribute: string): boolean =>
  (tables.elements[local]?.attributes ?? []).some(
    (declared) => declared.local === attribute && declared.namespace === "",
  );

/**
 * The codes of a refusal of a said part: the stem's, a part's, unrecorded or unplayable.
 */
const saidPartCodes: ReadonlySet<string> = new Set([
  "stem-unrecorded",
  "part-unrecorded",
  "part-unplayable",
]);

describe("every attribute QTI declares whose text the player shows is said: carried by a card or silenced", () => {
  for (const [[[shown, value], mark], stem] of pairs(
    pairs(pairs(shownDeclared, ["", "  ", "Phrase"]), [
      "",
      "computer-read-aloud",
      "all",
      "screen-reader",
    ]),
    booleans,
  )) {
    it(`${shown.element}'s ${shown.attribute} ${value === "" ? "absent" : value.trim() === "" ? "blank" : "written"}, marked ${mark === "" ? "nothing" : mark}, the stem ${stem ? "recorded" : "unnamed"}`, () => {
      const written = value === "" ? "" : ` ${shown.attribute}="${value}"`;
      const attributes = mark === "" ? "" : ` data-qti-suppress-tts="${mark}"`;
      const refusals = readAloudRefusals(
        oneItem(
          itemOf(
            "i",
            `<div${stem ? ' data-catalog-idref="audio-stem"' : ""}>${shown.body(written, attributes)}</div>`,
            `${stemCatalog}${recordedChoice.catalog}`,
            "",
          ),
        ),
        hostPlays,
      );
      const said = shown.says(value) && !silencesWith(mark);

      assert.isTrue(declares(shown.element, shown.attribute), "QTI 3.0.1 declares it");

      assert.isTrue(
        refusals.every((refusal) => saidPartCodes.has(refusal.code)),
        JSON.stringify(refusals),
      );
      assert.strictEqual(
        refusals.length > 0,
        said && (shown.carrier === "none" || !stem),
        JSON.stringify(refusals),
      );
    });
  }
  for (const [[local, attribute], mark] of pairs(shownUndeclared, ["", "all"])) {
    it(`${local}'s ${attribute}, which QTI does not declare, is refused whole, marked ${mark === "" ? "nothing" : mark}`, () => {
      const refusals = readAloudRefusals(
        oneItem(
          itemOf(
            "i",
            `${recordedStem}<${local} response-identifier="G" ${attribute}="P"${mark === "" ? "" : ` data-qti-suppress-tts="${mark}"`}/>`,
            stemCatalog,
            "",
          ),
        ),
        hostPlays,
      );

      assert.isFalse(declares(local, attribute), "QTI 3.0.1 declares it");
      assert.deepStrictEqual(
        refusals.map((refusal) => refusal.code),
        ["form-ambiguous"],
      );
      assert.include(refusals[0]?.why ?? "", `remove ${attribute}`);
    });
  }
});

describe("a match table's header cell and a drop-down's placeholder, shaped as live forms write them", () => {
  const tabular = (stem: string, header: string): ReadAloudInput<null> =>
    oneItem(
      itemOf(
        "i",
        `<div${stem}><qti-match-interaction response-identifier="R" max-associations="1" class="qti-match-tabular"${header}><qti-prompt>Match each phrase to its meaning.</qti-prompt><qti-simple-match-set><qti-simple-associable-choice identifier="L1" match-max="1" data-catalog-idref="audio-K">a piece of cake</qti-simple-associable-choice></qti-simple-match-set><qti-simple-match-set><qti-simple-associable-choice identifier="B1" match-max="1" data-catalog-idref="audio-K">easy</qti-simple-associable-choice></qti-simple-match-set></qti-match-interaction></div>`,
        `${stemCatalog}${recordedChoice.catalog}`,
        "",
      ),
    );

  it("a tabular match with data-first-column-header passes where the stem's card is recorded", () => {
    assert.deepStrictEqual(
      keysOf(tabular(' data-catalog-idref="audio-stem"', ' data-first-column-header="Phrase"')),
      [],
    );
  });
  it("its header is the stem's words, so a stem naming no card is unrecorded", () => {
    assert.deepStrictEqual(
      keysOf(
        oneItem(
          itemOf(
            "i",
            `<qti-match-interaction response-identifier="R" max-associations="1" class="qti-match-tabular" data-first-column-header="Phrase"><qti-simple-match-set><qti-simple-associable-choice identifier="L1" match-max="1" data-catalog-idref="audio-K">a piece of cake</qti-simple-associable-choice></qti-simple-match-set><qti-simple-match-set><qti-simple-associable-choice identifier="B1" match-max="1" data-catalog-idref="audio-K">easy</qti-simple-associable-choice></qti-simple-match-set></qti-match-interaction>`,
            `${stemCatalog}${recordedChoice.catalog}`,
            "",
          ),
        ),
      ),
      ["stem-unrecorded i stem"],
    );
  });
  it("a drop-down's placeholder in a recorded sentence passes", () => {
    assert.deepStrictEqual(
      keysOf(
        oneItem(
          itemOf(
            "i",
            '<p data-catalog-idref="audio-stem">Pick <qti-inline-choice-interaction response-identifier="R" data-prompt="Choose a bird"><qti-inline-choice identifier="I" data-catalog-idref="audio-K">kite</qti-inline-choice></qti-inline-choice-interaction></p>',
            `${stemCatalog}${recordedChoice.catalog}`,
            "",
          ),
        ),
      ),
      [],
    );
  });
  it("an interaction naming a catalog of its own is no carrier of its placeholder: the label is unplayable", () => {
    assert.deepStrictEqual(
      keysOf(
        oneItem(
          itemOf(
            "i",
            '<p><qti-inline-choice-interaction response-identifier="R" data-catalog-idref="audio-K" data-prompt="Choose a bird"><qti-inline-choice identifier="I" data-catalog-idref="audio-K">kite</qti-inline-choice></qti-inline-choice-interaction></p>',
            `${stemCatalog}${recordedChoice.catalog}`,
            "",
          ),
        ),
      ),
      ["part-unplayable i audio-K"],
    );
  });
});

/**
 * Documents writing `data-ssml`, each a test of one item, by name: the item, its passage or the
 * test writes it, silenced or not, valued with JSON (a `"` in its value), plainly or not at all.
 */
const ssmlWriters: Readonly<Record<string, ReadAloudInput<null>>> = {
  "a passage's paragraph": inputOf(
    testOf(["i"]),
    [
      [
        "i",
        itemOf(
          "i",
          `${recordedStem}${recordedChoice.body}`,
          `${stemCatalog}${recordedChoice.catalog}`,
          '<qti-assessment-stimulus-ref identifier="S" href="S.xml"/>',
        ),
      ],
    ],
    [
      [
        "S",
        {
          xml: stimulusOf(
            "S",
            `<p data-ssml='{"sub":{"alias":"fox"}}' data-qti-suppress-tts="all">A fox ran home.</p>`,
            "",
            "",
          ),
        },
      ],
    ],
  ),
  "an item's span, its value QTI's JSON": oneItem(
    itemOf(
      "i",
      `${recordedStem.replace("red?", `<span data-ssml='{"sub":{"alias":"red"}}'>red</span>?`)}${recordedChoice.body}`,
      `${stemCatalog}${recordedChoice.catalog}`,
      "",
    ),
  ),
  "an item's span, silenced, its value plain": oneItem(
    itemOf(
      "i",
      `${recordedStem.replace("red?", '<span data-ssml="x" data-qti-suppress-tts="all">red</span>?')}${recordedChoice.body}`,
      `${stemCatalog}${recordedChoice.catalog}`,
      "",
    ),
  ),
  "an item's span, written in capitals, its value empty": oneItem(
    itemOf(
      "i",
      `${recordedStem.replace("red?", '<span DATA-SSML="">red</span>?')}${recordedChoice.body}`,
      `${stemCatalog}${recordedChoice.catalog}`,
      "",
    ),
  ),
  "the test's section": inputOf(
    testOf(["i"]).replace(
      '<qti-assessment-section identifier="s"',
      '<qti-assessment-section data-ssml="x" identifier="s"',
    ),
    [["i", itemOf("i", recordedChoice.body, recordedChoice.catalog, "")]],
    [],
  ),
};

describe("a document writing data-ssml is refused by name, before any rule of form", () => {
  for (const [name, input] of Object.entries(ssmlWriters)) {
    it(`written on ${name}`, () => {
      const refusals = readAloudRefusals(input, hostPlays);

      assert.deepStrictEqual(
        refusals.map((refusal) => refusal.code),
        ["data-ssml-written"],
      );
      assert.include(
        refusals[0]?.why ?? "",
        "remove data-ssml; the recorded card carries the speech",
      );
    });
  }
});

/**
 * Documents holding a `"` in an attribute value, by name.
 */
const quotedValues: Readonly<Record<string, ReadAloudInput<null>>> = {
  "a passage's title quoting a word": onePassage(
    stimulusOf(
      "S",
      '<p title="say &quot;fox&quot;" data-qti-suppress-tts="all">A fox ran home.</p>',
      "",
      "",
    ),
  ),
  "an item's alt quoting a word": oneItem(
    itemOf(
      "i",
      `${recordedStem}<p><img src="a.png" alt="the word &quot;red&quot;" data-qti-suppress-tts="all"/></p>${recordedChoice.body}`,
      `${stemCatalog}${recordedChoice.catalog}`,
      "",
    ),
  ),
};

/**
 * Documents holding a `<` or `>` in an attribute value, by name.
 */
const angledValues: Readonly<Record<string, ReadAloudInput<null>>> = {
  "a passage's title comparing numbers": onePassage(
    stimulusOf("S", '<p title="x &lt; 5" data-qti-suppress-tts="all">A fox ran home.</p>', "", ""),
  ),
  "an item body's own tag": oneItem(
    itemOf(
      "i",
      `${recordedStem}${recordedChoice.body}`,
      `${stemCatalog}${recordedChoice.catalog}`,
      "",
    ).replace("<qti-item-body>", '<qti-item-body data-note="a &gt; b">'),
  ),
};

/**
 * The one form refusal of a document, its `why`.
 *
 * @param input - The input.
 * @returns The `why` of each form refusal.
 */
const formWhys = (input: ReadAloudInput<null>): ReadonlyArray<string> =>
  readAloudRefusals(input, hostPlays)
    .filter((refusal) => refusal.code === "form-ambiguous")
    .map((refusal) => refusal.why);

describe("a quote in a value is refused by its own rule, attribute-double-quote, not as markup", () => {
  for (const [name, input] of Object.entries(quotedValues)) {
    it(`in ${name}`, () => {
      const whys = formWhys(input);

      assert.strictEqual(whys.length, 1);
      assert.include(whys[0] ?? "", ": attribute-double-quote: ");
    });
  }
});

describe("a < or > in a value is refused by its own rule, attribute-angle-bracket", () => {
  for (const [name, input] of Object.entries(angledValues)) {
    it(`in ${name}`, () => {
      const whys = formWhys(input);

      assert.strictEqual(whys.length, 1);
      assert.include(whys[0] ?? "", ": attribute-angle-bracket: ");
    });
  }
});

/**
 * QTI 3's Standardized Shared Vocabulary and CSS Classes as its suite's setup fetched and rendered
 * it (`#plate/test/inputs.ts`): its section 1, the shared interaction vocabulary, from its heading
 * in the body to section 2's, the contents' own entries before it left out.
 */
const vocabularySection = ((): string => {
  const text = readFileSync(
    Effect.runSync(
      Effect.gen(function* vocabularyPath() {
        return yield* inCache(sharedVocabulary.rendering.path);
      }),
    ),
    "utf-8",
  );
  const from = text.lastIndexOf("1. SECTION 1: Shared Interaction Vocabulary");
  return text.slice(from, text.indexOf("2. SECTION 2: Shared CSS", from));
})();

/**
 * A `qti-` name as the section writes one, standing alone (not the end of a `data-qti-` name).
 */
const qtiName = regex("(?<![\\w-])qti-[a-z0-9-]*[a-z0-9]", "gu");

/**
 * A heading naming a family of classes by its first and the ends of the others, as
 * `Classes = qti-text-indent-1 | 2 | 3` or `Classes = qti-valign-top | -middle`.
 */
const familyHeading = regex("Classes = (qti-[a-z0-9-]+)((?:[ \\t]*\\|[ \\t]*-?[a-z0-9]+)+)", "gu");

/**
 * The `qti-` names section 1 writes that are no class, each with what it is: an element's name
 * QTI's schema declares (read from the XSD's projection, {@link tables}) is none, and these.
 */
const vocabularyNonClasses: Readonly<Record<string, string>> = {
  "qti-choice-interactionclass": "an element's name run into its class attribute in an example",
  "qti-expected-length": "an example's misspelling of the attribute expected-length",
  "qti-input-width": "the input width classes' common start, named in prose",
  "qti-input-widths-1": "the input width classes named in prose",
  "qti-layout-col": "the layout columns' common start, named by a heading",
  "qti-layout-offset": "the layout offsets' common start, named by a heading",
  "qti-media-player-pause-count": "a Media interaction's data attribute (1.2.11.4)",
  "qti-media-player-pause-delay": "a Media interaction's data attribute (1.2.11.2)",
  "qti-media-player-pause-duration": "a Media interaction's data attribute (1.2.11.3)",
  "qti-text-entry-interactionclass": "an element's name run into its class attribute in an example",
  "qti-text-entry-interactions": "the Text Entry element's name in the plural, in prose",
};

/**
 * Every class QTI 3's shared vocabulary names in its section 1: each `qti-` name it writes that is
 * no element's and none of {@link vocabularyNonClasses}, and each member of a family a heading
 * names by its first.
 */
const vocabularyClasses: ReadonlyArray<string> = (() => {
  const named = new Set(vocabularySection.match(qtiName) ?? []);
  for (const [, first = "", rest = ""] of vocabularySection.matchAll(familyHeading)) {
    const stem = first.slice(0, first.lastIndexOf("-") + 1);
    for (const end of rest.split("|").slice(1)) {
      named.add(`${stem}${end.trim().replace(regex("^-"), "")}`);
    }
  }
  return [...named]
    .filter(
      (name) => tables.elements[name] === undefined && !Object.hasOwn(vocabularyNonClasses, name),
    )
    .toSorted();
})();

/**
 * Every part kind played: the host's player plays a recording for each.
 */
const playsAll: PlayedParts<null> = () => new Set(allParts);

/**
 * The refusals of an item whose one label, recorded, stands in an element of the body carrying a
 * class, every other part recorded.
 *
 * @param token - The class.
 * @returns The refusals.
 */
const classedLabel = (token: string): ReadonlyArray<ReadAloudRefusal> =>
  readAloudRefusals(
    oneItem(
      itemOf(
        "i",
        `${recordedStem}<div class="${token}"><p data-catalog-idref="audio-L">The lake is cold.</p></div>${recordedChoice.body}`,
        `${stemCatalog}${recordedChoice.catalog}${catalogOf("audio-L", referenceOf.digest)}`,
        "",
      ),
    ),
    playsAll,
  );

describe("every class of QTI's shared vocabulary either keeps a label's play control drawn or is refused for what it hides", () => {
  it("section 1 names the classes, among them a hot text's unselected-hidden", () => {
    assert.isAtLeast(vocabularyClasses.length, 100);
    assert.include(vocabularyClasses, "qti-unselected-hidden");
    assert.include(vocabularyClasses, "qti-text-indent-8");
  });
  it("no class of the vocabulary is refused as outside it, and each it refuses says what it hides", () => {
    const outcomes = vocabularyClasses.map((token) => {
      const refusals = classedLabel(token);
      return refusals.length === 0
        ? "drawn"
        : refusals.length === 1 &&
            refusals[0]?.code === "part-unplayable" &&
            refusals[0].why.includes(`the class ${token}, which hides `)
          ? "hides"
          : `${token}: ${JSON.stringify(refusals)}`;
    });

    assert.deepStrictEqual(
      outcomes.filter((outcome) => outcome !== "drawn" && outcome !== "hides"),
      [],
    );
  });
  it("a class the vocabulary visually hides is refused for it", () => {
    assert.deepStrictEqual(
      classedLabel("qti-visually-hidden").map((refusal) => refusal.code),
      ["part-unplayable"],
    );
  });
  it("a hot text's unselected choices hidden keep a label in it drawn", () => {
    assert.deepStrictEqual(
      readAloudRefusals(
        oneItem(
          itemOf(
            "i",
            `${recordedStem}<qti-hottext-interaction response-identifier="R" max-choices="1" class="qti-unselected-hidden"><p data-catalog-idref="audio-L">The <qti-hottext identifier="H">lake</qti-hottext> is cold.</p></qti-hottext-interaction>`,
            `${stemCatalog}${catalogOf("audio-L", referenceOf.digest)}`,
            "",
          ),
        ),
        playsAll,
      ).map(keyOf),
      [],
    );
  });
  it("a class outside the vocabulary refuses the label as before", () => {
    assert.include(
      classedLabel("truncate")[0]?.why ?? "",
      "not one of QTI's shared vocabulary classes",
    );
  });
});

/**
 * Hold a property over every case of a finite list, each a case of its own.
 *
 * @param ctx - The test's context.
 * @param cases - The cases.
 * @param box - The cases, in words.
 * @param oracle - The rule each case is held to.
 * @param suite - The suite's name.
 * @param check - The property.
 * @returns The search.
 */
const everyCase = <A>(
  ctx: Parameters<typeof searched>[0],
  cases: readonly [A, ...A[]],
  box: string,
  oracle: string,
  suite: string,
  check: (each: A) => void,
) =>
  searched(
    ctx,
    exhaust(
      {
        box,
        caseHang: Duration.seconds(30),
        coverage: requiredInSpace<"held">(["held"] as const),
        generator: (source) => source.draw(element(cases)),
        literal: Formatter.format,
        oracle: { kind: "specification", name: oracle },
        suite,
      },
      (each, c) =>
        Effect.sync(() => {
          c.note("held");
          check(each);
        }),
    ),
  );

/**
 * A test's references written with no identifier: a section's and an item's.
 */
const unidentifiedReferences = [
  '<qti-assessment-section-ref href="sections/s.xml"/>',
  '<qti-assessment-item-ref href="items/b.xml"/>',
] as const;

/**
 * Item bodies opening with an instruction: before the stem, and before a modal feedback inside the
 * body.
 */
const instructionBodies = [
  `<?pi x?>${recordedStem}${recordedChoice.body}`,
  `<?pi x?><qti-modal-feedback outcome-identifier="F" identifier="x" show-hide="show">Well done.</qti-modal-feedback>${recordedStem}${recordedChoice.body}`,
] as const;

/**
 * Elements and attributes named in upper case, each of a kind a check here reads by name.
 */
const upperCaseNamed = [
  '<IMG src="d.png" alt="A dog"/>',
  '<p><INPUT value="Shown"/></p>',
  '<span DATA-LATEX="x+1"></span>',
  '<span DATA-QTI-SUPPRESS-TTS="screen-reader"><span>A dog</span></span>',
] as const;

/**
 * A recorded item reaching the passages named, identified as given.
 *
 * @param identifier - Its identifier.
 * @param passages - The passages it reaches.
 * @returns The item.
 */
const reachingItem = (identifier: string, passages: ReadonlyArray<string>): string =>
  itemOf(
    identifier,
    `${recordedStem}${recordedChoice.body}`,
    `${stemCatalog}${recordedChoice.catalog}`,
    passages
      .map(
        (passage) =>
          `<qti-assessment-stimulus-ref identifier="${passage}" href="stimuli/${passage}.xml"/>`,
      )
      .join(""),
  );

describe("a passage reached alone by one item and beside another by a second is held to both", () => {
  it("demands its title's own recording, which the item reaching it alone plays", () => {
    const titled = cardedStimulusOf("S1", "<h2>The Fox</h2><p>A fox ran home.</p>", {
      content: "digest",
      title: "absent",
    });
    const other = cardedStimulusOf("S2", "<p>A hen sat.</p>", {
      content: "digest",
      title: "absent",
    });

    assert.deepStrictEqual(
      keysOf(
        inputOf(
          testOf(["a", "b"]),
          [
            ["a", reachingItem("a", ["S1"])],
            ["b", reachingItem("b", ["S1", "S2"])],
          ],
          [
            ["S1", { xml: titled }],
            ["S2", { xml: other }],
          ],
        ),
      ),
      ["title-unrecorded S1 title"],
    );
  });
});

describe("a test, item or passage is read as the document its kind is", () => {
  const item = itemOf(
    "i",
    `${recordedStem}${recordedChoice.body}`,
    `${stemCatalog}${recordedChoice.catalog}`,
    "",
  );

  it("refuses a test whose root is no qti-assessment-test", () => {
    assert.deepStrictEqual(
      keysOf(
        inputOf(
          testOf(["i"])
            .replace("<qti-assessment-test ", "<qti-assessment-item ")
            .replace("</qti-assessment-test>", "</qti-assessment-item>"),
          [["i", item]],
          [],
        ),
      ),
      ["test-unreadable  markup"],
    );
  });

  it("refuses an item whose root is no qti-assessment-item, and one with an element beside its root", () => {
    const stimulusRooted = item
      .replace("<qti-assessment-item ", "<qti-assessment-stimulus ")
      .replace("</qti-assessment-item>", "</qti-assessment-stimulus>");

    assert.deepStrictEqual(keysOf(oneItem(stimulusRooted)), ["item-unreadable i markup"]);
    assert.deepStrictEqual(keysOf(oneItem(`${item}<p/>`)), ["item-unreadable i markup"]);
  });

  it("refuses a passage whose root is no qti-assessment-stimulus", () => {
    const xml = cardedStimulusOf("S", "<p>A fox ran home.</p>", {
      content: "digest",
      title: "absent",
    });

    assert.deepStrictEqual(
      keysOf(
        passagesInput([
          [
            "S",
            xml
              .replace("<qti-assessment-stimulus ", "<qti-assessment-item ")
              .replace("</qti-assessment-stimulus>", "</qti-assessment-item>"),
          ],
        ]),
      ),
      ["stimulus-unreadable S markup"],
    );
  });

  it.effect(
    "refuses a test reaching a section or an item by a reference with no identifier",
    (ctx) =>
      everyCase(
        ctx,
        unidentifiedReferences,
        "a section reference and an item reference, each with an href and no identifier",
        "QTI 3.0.1: a test's section and item references are identified (identifier required)",
        "plate/alpha/read-aloud-recorded/unidentified-references",
        (reference) => {
          assert.deepStrictEqual(
            keysOf(
              inputOf(
                testOf(["i"]).replace(
                  "</qti-assessment-section>",
                  `${reference}</qti-assessment-section>`,
                ),
                [["i", item]],
                [],
              ),
            ),
            ["form-ambiguous t"],
          );
        },
      ),
  );
});

describe("an instruction in an item's body is refused before a modal feedback inside it too", () => {
  it.effect("refuses the instruction alone and before the feedback alike", (ctx) =>
    everyCase(
      ctx,
      instructionBodies,
      "an item body opening with an instruction, then its stem and choice, with a modal feedback between or none",
      "the plain form: no instruction in an item's body, whatever stands inside the body after it",
      "plate/alpha/read-aloud-recorded/instruction-in-body",
      (body) => {
        assert.deepStrictEqual(
          keysOf(oneItem(itemOf("i", body, `${stemCatalog}${recordedChoice.catalog}`, ""))),
          ["form-ambiguous i"],
        );
      },
    ),
  );
});

describe("an element or attribute named other than in lower case refuses its document, as the player's HTML reading lowercases it", () => {
  it.effect("refuses every name written in upper case", (ctx) =>
    everyCase(
      ctx,
      upperCaseNamed,
      "an img, an input, a data-latex and a data-qti-suppress-tts mark, each named in upper case",
      "HTML's parser lowercases every element and attribute name of an HTML element",
      "plate/alpha/read-aloud-recorded/upper-case-names",
      (named) => {
        assert.deepStrictEqual(
          keysOf(
            oneItem(
              itemOf(
                "i",
                `${recordedStem}${named}${recordedChoice.body}`,
                `${stemCatalog}${recordedChoice.catalog}`,
                "",
              ),
            ),
          ),
          ["form-ambiguous i"],
        );
      },
    ),
  );

  it("keeps MathML's definitionURL, which the player's HTML reading keeps as written", () => {
    assert.deepStrictEqual(
      keysOf(
        oneItem(
          itemOf(
            "i",
            `${recordedStem}<p><math xmlns="http://www.w3.org/1998/Math/MathML" alttext="x"><ci definitionURL="https://example.test/x">x</ci></math></p>${recordedChoice.body}`,
            `${stemCatalog}${recordedChoice.catalog}`,
            "",
          ),
        ),
      ),
      [],
    );
  });
});

describe("saidPartsIn reads the item's whole markup as the document it is", () => {
  it("walks its shown body alone, an XML declaration and the item's own elements outside it, as the same body's inside says", () => {
    const body = `${recordedStem}<p data-catalog-idref="audio-L">A dog.</p>${recordedChoice.body}`;
    const whole = itemOf("i", body, `${stemCatalog}${recordedChoice.catalog}`, "");

    assert.deepStrictEqual(
      saidOf(saidPartsIn([{ markup: whole, within: { item: true } }])),
      saidOf(saidPartsIn([{ markup: body, within: {} }])),
    );
    const said = saidPartsIn([{ markup: whole, within: { item: true } }]) ?? [];

    assert.isNotEmpty(said);
    for (const { catalog, offset } of said) {
      assert.strictEqual(
        offset,
        whole.lastIndexOf("<", whole.indexOf(`data-catalog-idref="${catalog}"`)),
        catalog,
      );
    }
  });
});
