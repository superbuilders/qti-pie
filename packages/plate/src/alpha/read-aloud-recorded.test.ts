/**
 * Alpha's read-aloud check (`#plate/alpha/read-aloud-recorded.ts`) over synthetic tests, each built
 * from generated lists of parts, each case one assertion:
 *
 * - **Cards.** Every card element in every place it stands (a choice, an inline choice, a gap text, a
 *   match's second or first set, an associate interaction), its words as text, an `img`'s `alt` or
 *   a `math`'s `alttext`, silenced on itself, inside it, on its interaction or not at all, and its
 *   recording absent, unnamed, or written `http:`, `https:`, relative, `javascript:` or `data:`.
 * - **Host.** A said part of every kind is unplayable exactly when the host's `played` leaves its
 *   kind out, a passage's for any item reaching it, and `played` is given each item's identifier,
 *   markup and the host's record. The suite's host is a synthetic fixture.
 * - **Labels.** A hotspot's and an associable hotspot's `hotspot-label` and an End Attempt's `title`.
 * - **Stem.** A stem said as text, a picture's `alt`, a formula's `alttext` or a prompt, silenced or
 *   not, naming `audio-stem` or not, its recording in each form, and AlphaTest's legacy resource.
 * - **Shown.** Feedback of every kind never demands a recording; a rubric block for the candidate
 *   demands one, and one for another view refuses its item.
 * - **Passage.** Every heading and paragraph said, silenced or absent, each part's recording in
 *   `catalogInfo`, the markup's catalog or its resource (with and without `-0`), in each form, a
 *   passage beside another, and every markup form the deployed reader reads apart.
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
import { assert, describe, it } from "@effect/vitest";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter } from "effect";
import type {
  CatalogInfoEntry,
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
 * The forms a recording is written in.
 */
const forms = ["http", "https", "relative", "javascript", "data"] as const;

/**
 * One of {@link forms}.
 */
type Form = (typeof forms)[number];

/**
 * Each form's reference.
 */
const referenceOf: Readonly<Record<Form, string>> = {
  data: "data:audio/mpeg;base64,AAAA",
  http: "http://example.test/audio/take.mp3",
  https: "https://example.test/audio/take.mp3",
  javascript: "javascript:void(0)",
  relative: "audio/take.mp3",
};

/**
 * Whether the deployed player plays a form: an absolute `http(s)` URL.
 *
 * @param form - The form.
 * @returns Whether it does.
 */
const plays = (form: string): boolean => form === "http" || form === "https";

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
  `<qti-catalog id="${id}"><qti-card support="spoken"><qti-card-entry xml:lang="en"><qti-file-href mime-type="audio/mpeg">${reference}</qti-file-href></qti-card-entry></qti-card></qti-catalog>`;

/**
 * The stem every case not about the stem says, named and recorded.
 */
const recordedStem = '<p data-catalog-idref="audio-stem">Which one is red?</p>';

/**
 * The stem's catalog, recorded.
 */
const stemCatalog = catalogOf("audio-stem", referenceOf.https);

/**
 * A recorded simple choice, its catalog beside it.
 */
const recordedChoice = Object.freeze({
  body: '<qti-choice-interaction response-identifier="R" max-choices="1"><qti-simple-choice identifier="K" data-catalog-idref="audio-K">A kite</qti-simple-choice></qti-choice-interaction>',
  catalog: catalogOf("audio-K", referenceOf.https),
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
  "passage-title",
  "passage-content",
];

/**
 * The part kinds the suite's synthetic host plays: every kind but a gap text's.
 */
const playedParts: ReadonlySet<PartKind> = new Set(allParts.filter((kind) => kind !== "gap-text"));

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
 * A place a card stands: its element, whether the player plays its own recording there, and the
 * interaction around it, given the card and the interaction's attributes.
 */
interface Place {
  /**
   * The card element.
   */
  readonly local: string;
  /**
   * Whether the player plays the card's own recording there.
   */
  readonly played: boolean;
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
    local: "qti-simple-choice",
    played: true,
    wrap: (card, attributes) =>
      `<qti-choice-interaction response-identifier="R" max-choices="1"${attributes}>${card}</qti-choice-interaction>`,
  },
  "a gap text": {
    local: "qti-gap-text",
    played: false,
    wrap: (card, attributes) =>
      `<qti-gap-match-interaction response-identifier="R" max-associations="1"${attributes}>${card}<p>A <qti-gap identifier="G"/> flies.</p></qti-gap-match-interaction>`,
  },
  "a match's first set": {
    local: "qti-simple-associable-choice",
    played: false,
    wrap: (card, attributes) =>
      `<qti-match-interaction response-identifier="R" max-associations="1"${attributes}><qti-simple-match-set>${card}</qti-simple-match-set><qti-simple-match-set><qti-simple-associable-choice identifier="Z" match-max="1" data-qti-suppress-tts="all">Zebra</qti-simple-associable-choice></qti-simple-match-set></qti-match-interaction>`,
  },
  "a match's second set": {
    local: "qti-simple-associable-choice",
    played: true,
    wrap: (card, attributes) =>
      `<qti-match-interaction response-identifier="R" max-associations="1"${attributes}><qti-simple-match-set><qti-simple-associable-choice identifier="Z" match-max="1" data-qti-suppress-tts="all">Zebra</qti-simple-associable-choice></qti-simple-match-set><qti-simple-match-set>${card}</qti-simple-match-set></qti-match-interaction>`,
  },
  "an associate interaction": {
    local: "qti-simple-associable-choice",
    played: false,
    wrap: (card, attributes) =>
      `<qti-associate-interaction response-identifier="R" max-associations="1"${attributes}>${card}</qti-associate-interaction>`,
  },
  "an inline choice": {
    local: "qti-inline-choice",
    played: true,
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
  const { local, wrap } = places[place];
  const idref = recording === "no idref" ? "" : ' data-catalog-idref="audio-C"';
  const words = where === "inside the card" ? `<span${mark}>${saidAs[said]}</span>` : saidAs[said];
  const matched = local === "qti-gap-text" || local === "qti-simple-associable-choice";
  const card = `<${local} identifier="C"${matched ? ' match-max="1"' : ""}${idref}${where === "the card" ? mark : ""}>${words}</${local}>`;
  const catalog =
    recording === "no catalog" || recording === "no idref"
      ? ""
      : catalogOf("audio-C", referenceOf[recording]);
  return itemOf(
    "i",
    `${recordedStem}${wrap(card, where === "its interaction" ? mark : "")}`,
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
    : !places[place].played
      ? ["part-unplayable i C"]
      : plays(recording)
        ? []
        : ["part-unrecorded i C"];

/**
 * Every card case.
 */
const cardCases = pairs(pairs(pairs(placeNames, saidNames), silences), cardRecordings);

/**
 * A silencing in words.
 *
 * @param silence - The silencing.
 * @returns The words.
 */
const silenceWords = (silence: Silence): string =>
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
 * The places whose card a host may play, each with its card's kind.
 */
const playablePlaces: ReadonlyArray<readonly [PlaceName, PartKind]> = [
  ["a choice", "simple-choice"],
  ["an inline choice", "inline-choice"],
  ["a match's second set", "associable-choice"],
] as const;

/**
 * Every set of the parts kinds an item's stem and its card make: with or without each.
 */
const kindSets: ReadonlyArray<ReadonlySet<PartKind>> = (
  ["stem", "simple-choice", "inline-choice", "associable-choice"] as const
).reduce<ReadonlyArray<ReadonlySet<PartKind>>>(
  (sets, kind) => sets.concat(sets.map((set) => new Set([...set, kind]))),
  [new Set<PartKind>()],
);

describe("a said stem or card is unplayable exactly when the host's player does not play its kind", () => {
  for (const [[place, kind], kinds] of pairs(playablePlaces, kindSets)) {
    it(`${place}, the host playing ${[...kinds].join(", ") || "no kind"}`, () => {
      const { local, wrap } = places[place];
      const matched = local === "qti-simple-associable-choice" ? ' match-max="1"' : "";
      const card = `<${local} identifier="C"${matched} data-catalog-idref="audio-C">A kite</${local}>`;

      assert.deepStrictEqual(
        readAloudRefusals(
          oneItem(
            itemOf(
              "i",
              `${recordedStem}${wrap(card, "")}`,
              `${stemCatalog}${catalogOf("audio-C", referenceOf.https)}`,
              "",
            ),
          ),
          () => kinds,
        ).map(keyOf),
        [
          ...(kinds.has("stem") ? [] : ["part-unplayable i stem"]),
          ...(kinds.has(kind) ? [] : ["part-unplayable i C"]),
        ],
      );
    });
  }
});

/**
 * The passage parts a host may play for an item.
 */
const passageKindSets: ReadonlyArray<ReadonlySet<PartKind>> = (
  ["passage-title", "passage-content"] as const
).reduce<ReadonlyArray<ReadonlySet<PartKind>>>(
  (sets, kind) => sets.concat(sets.map((set) => new Set([...set, kind]))),
  [new Set<PartKind>()],
);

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
              catalogInfo: [
                { content: referenceOf.https, id: "tts-audio-title" },
                { content: referenceOf.https, id: "tts-audio-content" },
              ],
              xml: stimulusOf("S", "<h2>The Fox</h2><p>A fox ran home.</p>", "", ""),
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
          ? passagesInput([
              [
                "S",
                stimulusOf("S", "<p>A fox ran home.</p>", "", ""),
                [{ content: referenceOf.https, id: "tts-audio-content" }],
              ],
            ])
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
      const passage = stimulusOf(
        "S",
        '<p>Read the passage. Source: <a href="https://example.test/source.pdf">PDF</a></p>',
        "",
        "",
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
            stimuli: new Map([
              [
                "S",
                {
                  catalogInfo: [{ content: referenceOf.https, id: "tts-audio-content" }],
                  xml: passage,
                },
              ],
            ]),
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
 * The elements whose label the player shows and plays no recording for, each written with its
 * label and its own attributes.
 */
const labels: Readonly<Record<string, (label: string, attributes: string) => string>> = {
  "a hotspot's hotspot-label": (label, attributes) =>
    `<qti-hotspot-interaction response-identifier="R" max-choices="1"><img src="map.png" alt=""/><qti-hotspot-choice identifier="H" shape="circle" coords="1,1,1"${label === "" ? "" : ` hotspot-label="${label}"`}${attributes}/></qti-hotspot-interaction>`,
  "an End Attempt's title": (label, attributes) =>
    `<p>Done? <qti-end-attempt-interaction response-identifier="H"${label === "" ? "" : ` title="${label}"`}${attributes}/></p>`,
  "an associable hotspot's hotspot-label": (label, attributes) =>
    `<qti-graphic-associate-interaction response-identifier="R" max-associations="1"><img src="map.png" alt=""/><qti-associable-hotspot identifier="H" shape="circle" coords="1,1,1" match-max="1"${label === "" ? "" : ` hotspot-label="${label}"`}${attributes}/></qti-graphic-associate-interaction>`,
};

describe("a said label is unplayable", () => {
  for (const [[name, label], mark] of pairs(pairs(Object.keys(labels), ["", "  ", "the lake"]), [
    "",
    "all",
    "screen-reader",
  ])) {
    it(`${name} ${label === "" ? "absent" : label.trim() === "" ? "blank" : "written"}, marked ${mark === "" ? "nothing" : mark}`, () => {
      const attributes = mark === "" ? "" : ` data-qti-suppress-tts="${mark}"`;

      assert.deepStrictEqual(
        keysOf(
          oneItem(
            itemOf(
              "i",
              `${recordedStem}${(labels[name] ?? (() => ""))(label, attributes)}`,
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
          ? `<qti-resource identifier="tts-audio-title-0" href="${referenceOf.https}"/>`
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

describe("a rubric block for the candidate demands a recording, and one for another view refuses the item", () => {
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
        list.includes("candidate") ? ["stem-unrecorded i stem"] : ["form-ambiguous i"],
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
 * Where a passage's recordings are held.
 */
const passageSources = [
  "catalogInfo",
  "markup catalog",
  "markup resource",
  "markup resource -0",
] as const;

/**
 * How a passage part's recording is written, or absent.
 */
const passageForms = ["http", "relative", "javascript", "absent"] as const;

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
 * AlphaTest's catalog of a passage part, its URL in `qti-html-content`.
 *
 * @param part - The part.
 * @param reference - The URL as written.
 * @returns The catalog.
 */
const htmlCatalogOf = (part: string, reference: string): string =>
  `<qti-catalog id="tts-audio-${part}"><qti-card><qti-html-content>${reference}</qti-html-content></qti-card></qti-catalog>`;

/**
 * A test of one recorded item reaching the passages.
 *
 * @param passages - Each passage's identifier, markup and `catalogInfo`.
 * @returns The input.
 */
const passagesInput = (
  passages: ReadonlyArray<readonly [string, string, ReadonlyArray<CatalogInfoEntry>]>,
): ReadAloudInput<null> =>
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
    passages.map(([identifier, xml, catalogInfo]) => [identifier, { catalogInfo, xml }]),
  );

/**
 * A test of one recorded item reaching one passage, `S`.
 *
 * @param xml - The passage.
 * @param catalogInfo - Its record's `catalogInfo`.
 * @returns The input.
 */
const onePassage = (
  xml: string,
  catalogInfo: ReadonlyArray<CatalogInfoEntry>,
): ReadAloudInput<null> => passagesInput([["S", xml, catalogInfo]]);

/**
 * The passage of a case, `S`: its body, and each part's recording held where `source` says.
 *
 * @param identifier - Its identifier.
 * @param body - Its body's inside.
 * @param source - Where its recordings are held.
 * @param recordings - Each part's form.
 * @returns Its markup and `catalogInfo`.
 */
const passageOf = (
  identifier: string,
  body: string,
  source: (typeof passageSources)[number],
  recordings: Readonly<Record<"title" | "content", PassageForm>>,
): readonly [string, string, ReadonlyArray<CatalogInfoEntry>] => {
  const held = passageParts.flatMap((part) => {
    const form = recordings[part];
    return form === "absent" ? [] : [{ part, reference: referenceOf[form] }];
  });
  const resource = source === "markup resource -0" ? "-0" : "";
  return [
    identifier,
    stimulusOf(
      identifier,
      body,
      source.startsWith("markup resource")
        ? held
            .map(
              ({ part, reference }) =>
                `<qti-resource identifier="tts-audio-${part}${resource}" href="${reference}"/>`,
            )
            .join("")
        : "",
      source === "markup catalog"
        ? held.map(({ part, reference }) => htmlCatalogOf(part, reference)).join("")
        : "",
    ),
    source === "catalogInfo"
      ? held.map(({ part, reference }) => ({ content: reference, id: `tts-audio-${part}` }))
      : [],
  ];
};

describe("a test's read-aloud, each passage", () => {
  for (const [[[[heading, following], source], title], content] of pairs(
    pairs(pairs(pairs(headingStates, followingStates), passageSources), passageForms),
    passageForms,
  )) {
    it(`a heading ${heading}, then ${following}, recordings in ${source}, title ${title}, content ${content}`, () => {
      const said = passageBody(heading, following);

      assert.deepStrictEqual(
        keysOf(passagesInput([passageOf("S", said.body, source, { content, title })])),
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
            passageOf("S", said.body, "catalogInfo", { content, title: "absent" }),
            passageOf("S2", "<p>A hen sat.</p>", "catalogInfo", {
              content: "http",
              title: "absent",
            }),
          ]),
        ),
        (said.title || said.content) && !plays(content) ? ["content-unrecorded S content"] : [],
      );
    });
  }
});

describe("a passage's catalogInfo shadows its markup", () => {
  for (const part of passageParts.values()) {
    const other = part === "title" ? "content" : "title";
    it(`a ${part} in catalogInfo leaves the ${other} in the markup unread`, () => {
      assert.deepStrictEqual(
        keysOf(
          onePassage(
            stimulusOf(
              "S",
              "<h2>The Fox</h2><p>A fox ran home.</p>",
              "",
              htmlCatalogOf(other, referenceOf.https),
            ),
            [{ content: referenceOf.https, id: `tts-audio-${part}` }],
          ),
        ),
        [`${other}-unrecorded S ${other}`],
      );
    });
  }
});

/**
 * A passage title's carrier: the stimulus's resources and its title's catalog.
 */
interface TitleCarrier {
  /**
   * The resources, before the body.
   */
  readonly around: string;
  /**
   * The title's catalog.
   */
  readonly catalog: string;
}

/**
 * A passage title's carriers written as the deployed reader reads them apart from the plain form,
 * each as the stimulus's resources and catalogs, its content's catalog first and recorded: none
 * is a recording the player plays.
 */
const titleUnrecorded: Readonly<Record<string, TitleCarrier>> = {
  "a character reference in qti-html-content": {
    around: "",
    catalog: htmlCatalogOf("title", `&#104;${referenceOf.https.slice(1)}`),
  },
  "a qti-html-content holding CDATA": {
    around: "",
    catalog: `<qti-catalog id="tts-audio-title"><qti-card><qti-html-content><![CDATA[${referenceOf.https}]]></qti-html-content></qti-card></qti-catalog>`,
  },
  "a qti-html-content holding markup": {
    around: "",
    catalog: `<qti-catalog id="tts-audio-title"><qti-card><qti-html-content><span>${referenceOf.https}</span></qti-html-content></qti-card></qti-catalog>`,
  },
  "a qti-html-content past its catalog's end": {
    around: "",
    catalog: `<qti-catalog id="tts-audio-title"></qti-catalog><qti-catalog id="other"><qti-card><qti-html-content>${referenceOf.https}</qti-html-content></qti-card></qti-catalog>`,
  },
  "an & in a qti-html-content URL": {
    around: "",
    catalog: htmlCatalogOf("title", `${referenceOf.https}?a=1&amp;b=2`),
  },
};

/**
 * A passage title's carriers both readers read alike, as {@link titleUnrecorded} writes them: each
 * a recording the player plays.
 */
const titleRecorded: Readonly<Record<string, TitleCarrier>> = {
  "a blank qti-html-content before a resource": {
    around: `<qti-resource identifier="tts-audio-title" href="${referenceOf.https}"/>`,
    catalog: htmlCatalogOf("title", "  "),
  },
  "a comment inside its catalog": {
    around: "",
    catalog: `<qti-catalog id="tts-audio-title"><!-- take two --><qti-card><qti-html-content>${referenceOf.https}</qti-html-content></qti-card></qti-catalog>`,
  },
  "a plain qti-html-content": { around: "", catalog: htmlCatalogOf("title", referenceOf.https) },
  "a qti-resource with -0": {
    around: `<qti-resource identifier="tts-audio-title-0" href="${referenceOf.https}"/>`,
    catalog: "",
  },
  "a qti-resource with other attributes": {
    around: `<qti-resource identifier="tts-audio-title" type="audio/mpeg" href="${referenceOf.https}"/>`,
    catalog: "",
  },
  "an empty qti-html-content before a resource": {
    around: `<qti-resource identifier="tts-audio-title" href="${referenceOf.https}"/>`,
    catalog: `<qti-catalog id="tts-audio-title"><qti-card><qti-html-content></qti-html-content></qti-card></qti-catalog>`,
  },
};

/**
 * Every title carrier case, with whether the player plays it.
 */
const titleCarriers: ReadonlyArray<readonly [string, TitleCarrier, boolean]> = Object.entries(
  titleUnrecorded,
)
  .map(([name, carrier]): readonly [string, TitleCarrier, boolean] => [name, carrier, false])
  .concat(
    Object.entries(titleRecorded).map(
      ([name, carrier]): readonly [string, TitleCarrier, boolean] => [name, carrier, true],
    ),
  );

describe("a passage's markup recording counts only as the deployed reader reads it", () => {
  for (const [name, { around, catalog }, recorded] of titleCarriers) {
    it(`a title in ${name} is ${recorded ? "recorded" : "unrecorded"}`, () => {
      assert.deepStrictEqual(
        keysOf(
          onePassage(
            stimulusOf(
              "S",
              "<h2>The Fox</h2><p>A fox ran home.</p>",
              around,
              `${htmlCatalogOf("content", referenceOf.https)}${catalog}`,
            ),
            [],
          ),
        ),
        recorded ? [] : ["title-unrecorded S title"],
      );
    });
  }
});

describe("a passage's catalogInfo URL is played as written", () => {
  for (const [part, query] of pairs(passageParts, ["", "?a=1&b=2"])) {
    it(`a ${part} URL${query === "" ? "" : " holding &"} is recorded`, () => {
      assert.deepStrictEqual(
        keysOf(
          onePassage(stimulusOf("S", "<h2>The Fox</h2><p>A fox ran home.</p>", "", ""), [
            {
              content: `${referenceOf.https}${part === "title" ? query : ""}`,
              id: "tts-audio-title",
            },
            {
              content: `${referenceOf.https}${part === "content" ? query : ""}`,
              id: "tts-audio-content",
            },
          ]),
        ),
        [],
      );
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
 * Each such form, as a catalog of the id holding an `https:` recording written in it.
 */
const catalogForms: Readonly<Record<(typeof catalogFormNames)[number], (id: string) => string>> = {
  CDATA: (id) =>
    `<qti-catalog id="${id}"><qti-card support="spoken"><qti-card-entry><qti-file-href><![CDATA[${referenceOf.https}]]></qti-file-href></qti-card-entry></qti-card></qti-catalog>`,
  "a character reference": (id) =>
    `<qti-catalog id="${id}"><qti-card support="spoken"><qti-card-entry><qti-file-href>&#104;${referenceOf.https.slice(1)}</qti-file-href></qti-card-entry></qti-card></qti-catalog>`,
  "a comment": (id) =>
    `<qti-catalog id="${id}"><qti-card support="spoken"><qti-card-entry><qti-file-href>${referenceOf.https}<!-- take two --></qti-file-href></qti-card-entry></qti-card></qti-catalog>`,
  "a processing instruction or declaration": (id) =>
    `<qti-catalog id="${id}"><?take two?><qti-card support="spoken"><qti-card-entry><qti-file-href>${referenceOf.https}</qti-file-href></qti-card-entry></qti-card></qti-catalog>`,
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
  "a catalog id on two catalogs": catalogsAnd(catalogOf("audio-stem", referenceOf.relative)),
  "a catalog id written with a reference": catalogsAnd(
    catalogOf("audio-&amp;x", referenceOf.https),
  ),
  "a catalog of a prefixed card": catalogsAnd(
    `<qti-catalog id="audio-x"><x:qti-card xmlns:x="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" support="spoken"><qti-card-entry><qti-file-href>${referenceOf.https}</qti-file-href></qti-card-entry></x:qti-card></qti-catalog>`,
  ),
  "a catalog value holding an attribute name": catalogsAnd(
    `<qti-catalog data-note=" id=" id="audio-x"><qti-card support="spoken"><qti-card-entry><qti-file-href>${referenceOf.https}</qti-file-href></qti-card-entry></qti-card></qti-catalog>`,
  ),
  "a catalog with a single-quoted id": catalogsAnd(
    `<qti-catalog id='audio-x'><qti-card support="spoken"><qti-card-entry><qti-file-href>${referenceOf.https}</qti-file-href></qti-card-entry></qti-card></qti-catalog>`,
  ),
  "a catalog with its id spaced around =": catalogsAnd(
    `<qti-catalog id = "audio-x"><qti-card support="spoken"><qti-card-entry><qti-file-href>${referenceOf.https}</qti-file-href></qti-card-entry></qti-card></qti-catalog>`,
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
  "a drop-down placeholder the player shows": {
    after: "",
    around: "",
    body: '<p>Pick <qti-inline-choice-interaction response-identifier="R" data-prompt="Choose a bird"><qti-inline-choice identifier="I" data-catalog-idref="audio-K">kite</qti-inline-choice></qti-inline-choice-interaction></p>',
    bodyTag: "<qti-item-body>",
  },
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
  "a match column header the player shows": {
    after: "",
    around: "",
    body: matchOf("<qti-simple-match-set>", "").replace(
      'max-associations="1"',
      'max-associations="1" data-first-column-header="Outcome"',
    ),
    bodyTag: "<qti-item-body>",
  },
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
    catalogs: `<qti-catalog data-take="2" id="tts-audio-title"><qti-card><qti-html-content>${referenceOf.https}</qti-html-content></qti-card></qti-catalog>`,
  },
  "a catalog id on two catalogs": {
    around: "",
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: `${htmlCatalogOf("content", referenceOf.https)}${htmlCatalogOf("content", referenceOf.https)}`,
  },
  "a comment holding markup": {
    around: "",
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: `${htmlCatalogOf("content", referenceOf.https)}<!-- <qti-html-content>gone</qti-html-content> -->`,
  },
  "a feedback block in its body": {
    around: "",
    body: '<p>A fox ran home.</p><qti-feedback-block outcome-identifier="F" identifier="f" show-hide="show"><p>Key: B</p></qti-feedback-block>',
    bodyTag: "<qti-stimulus-body>",
    catalogs: "",
  },
  "a prefixed qti-resource": {
    around: `<x:qti-resource xmlns:x="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="tts-audio-content" href="${referenceOf.https}"/>`,
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: "",
  },
  "a qti-html-content with attributes": {
    around: "",
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: `<qti-catalog id="tts-audio-title"><qti-card><qti-html-content xml:lang="en">${referenceOf.https}</qti-html-content></qti-card></qti-catalog>`,
  },
  "a qti-resource href holding =": {
    around: `<qti-resource identifier="tts-audio-content" href="${referenceOf.https}?v=1"/>`,
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: "",
  },
  "a qti-resource named in another attribute first": {
    around: `<qti-resource data-identifier="tts-audio-title" href="${referenceOf.https}"/><qti-resource identifier="tts-audio-title" href="${referenceOf.https}"/>`,
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: "",
  },
  "a qti-resource naming its identifier twice": {
    around: `<qti-resource data-identifier="x" identifier="tts-audio-title" href="${referenceOf.https}"/>`,
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: "",
  },
  "a qti-resource with a > in a value": {
    around: `<qti-resource title="a>b" identifier="tts-audio-content" href="${referenceOf.https}"/>`,
    body: "<p>A fox ran home.</p>",
    bodyTag: "<qti-stimulus-body>",
    catalogs: "",
  },
  "a qti-resource with its href first": {
    around: `<qti-resource href="${referenceOf.https}" identifier="tts-audio-title"/>`,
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
    catalogs: `<qti-catalog id='tts-audio-content'><qti-card><qti-html-content>${referenceOf.https}</qti-html-content></qti-card></qti-catalog>`,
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
    around: `<qti-resource identifier="tts-audio-title" href="${referenceOf.https}?a=1&amp;b=2"/>`,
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
            [],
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
  "a passage's root and paragraph": passagesInput([
    [
      "S",
      stimulusOf("S", '<p\n  class="lede">A fox ran home.</p>', "", "").replace(
        '<qti-assessment-stimulus xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="S"',
        '<qti-assessment-stimulus\n  xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0"\n  identifier="S"',
      ),
      [{ content: referenceOf.https, id: "tts-audio-content" }],
    ],
  ]),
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
          catalogInfo: [{ content: referenceOf.https, id: "tts-audio-content" }],
          xml: stimulusOf("S", "<p>A fox ran home.</p>", "", ""),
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
    input: { ...onePassage("", []), stimuli: new Map() },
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
  stimulus: (ill) => onePassage(stimulusOf("S", ill, "", ""), []),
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
      [],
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
    onePassage(
      stimulusOf("S", `<h2>The Fox</h2>${body}<p>A fox ran home.</p>`, around, catalogs),
      [],
    );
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
      grown(size, (n) => `<qti-resource identifier="r${String(n)}" href="${referenceOf.https}"/>`),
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
      grown(size, (n) => htmlCatalogOf(`other-${String(n)}`, referenceOf.https)),
      "",
    );
  }
  if (kind === "cards on one long catalog") {
    const long = catalogOf("audio-C", referenceOf.https).replace(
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
        catalogOf(`audio-C${String(n)}`, referenceOf.https),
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
        catalogInfo: [{ content: referenceOf.https, id: "tts-audio-content" }],
        xml: stimulusOf(`S${id}`, "<p>A fox ran home.</p>", "", ""),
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
            box: "a test of 100,000 and of 400,000 characters of a resource tag naming its identifier again and again, resources, html contents after a part's catalog, catalogs, cards on one long catalog, cards with their own, nesting, comments, headings, match sets, or items and passages",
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
