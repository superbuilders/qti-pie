/**
 * Plate's disclosure pair (`#plate/document/details.ts`), over every shape of a pair a converter
 * can write in a feedback block: each choice of the element that carries `plate-details`, what
 * stands before the summary, the summary's element and classes, what it holds, what the body
 * holds, an attribute on either element, and whether it stands in an interaction. A
 * document whose pairs are lawful, read, is the very tree the same item authored with a native
 * `details` and `summary` reads as, said alike and governed by the XSD's `details` declaration;
 * one holding any other use of the pair's classes is read as written, a stray found, which
 * `checkAdmitted` leaves unchecked, the pair's breach the first rule it breaks. The
 * elements a summary may hold are the XSD's `summary` content less its interactive elements.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { dictionary } from "@bjornpagen/testing/dictionary";
import { exhaust } from "@bjornpagen/testing/explore";
import { noCoverage } from "@bjornpagen/testing/features";
import { element } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { assertThat, setOf } from "@bjornpagen/testing/matcher";
import { searched } from "@bjornpagen/testing/vitest";
import { Duration, Effect, Formatter, Option } from "effect";
import { detailsBreachOf, isStrayDetails, summaryElements } from "#plate/document/details.ts";
import type { DetailsBreach } from "#plate/document/details.ts";
import { readSource } from "#plate/document/read.ts";
import { qtiNamespace, walk } from "#plate/document/source.ts";
import type { SourceDocument } from "#plate/document/source.ts";
import { saidOf } from "#plate/speech/said.ts";
import { boxHolds } from "#plate/test/box.ts";
import { governingTables } from "#plate/validate/governing.ts";
import { tables } from "#plate/validate/tables.ts";

/**
 * An item whose feedback block holds the content given, beside a choice interaction whose second
 * choice holds the content given there.
 *
 * @param feedback The feedback block's content, as XML.
 * @param choice The second choice's content, as XML.
 * @returns The item's bytes.
 */
const itemOf = (feedback: string, choice: string): Uint8Array =>
  new TextEncoder().encode(
    `<qti-assessment-item xmlns="${qtiNamespace}" identifier="fold" title="Fold" adaptive="false" time-dependent="false">` +
      `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>a</qti-value></qti-correct-response></qti-response-declaration>` +
      `<qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"/>` +
      `<qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-prompt>Pick one.</qti-prompt>` +
      `<qti-simple-choice identifier="a">Seven</qti-simple-choice><qti-simple-choice identifier="b">${choice}</qti-simple-choice></qti-choice-interaction>` +
      `<qti-feedback-block identifier="steps" outcome-identifier="FEEDBACK" show-hide="show"><qti-content-body>${feedback}</qti-content-body></qti-feedback-block>` +
      `</qti-item-body></qti-assessment-item>`,
  );

/**
 * Read an item whose feedback block holds the content given, or whose second choice does.
 *
 * @param content The content, as XML.
 * @param place Where it stands: the feedback block's content, or the choice.
 * @returns The item's source, as the reader adapter gives it.
 */
const read = (content: string, place: (typeof PLACES)[number]) =>
  readSource(
    "items/fold.xml",
    place === "feedback" ? itemOf(content, "Eight") : itemOf("<p>Well done.</p>", content),
  );

/**
 * Give each stray of the pair in a document, by its path.
 *
 * @param source The document.
 * @returns The paths of the elements {@link isStrayDetails} finds.
 */
const straysOf = (source: SourceDocument): readonly string[] =>
  [...walk(source)].flatMap((visit) => (isStrayDetails(visit.element) ? [visit.path] : []));

/**
 * Where a pair stands: a feedback block's content, or a choice of an interaction.
 */
const PLACES = ["feedback", "choice"] as const;

/**
 * The element that carries `plate-details`: the `div` the pair names, or a `p`.
 */
const HOSTS = ["div", "p"] as const;

/**
 * What stands before the summary: nothing, XML whitespace, words, or a paragraph.
 */
const LEADS = { block: "<p>First.</p>", none: "", space: "\n  ", text: "First: " } as const;

/**
 * The summary's element: the `div` the pair names, a `span`, or none at all.
 */
const SUMMARY_TAGS = ["div", "span", "absent"] as const;

/**
 * The summary's classes: `plate-summary` alone, or with `plate-details` too.
 */
const SUMMARY_CLASSES = { both: "plate-summary plate-details", summary: "plate-summary" } as const;

/**
 * What the summary holds: words, an emphasis, a picture, a paragraph, a link, or a span holding a
 * recording.
 */
const SUMMARY_CONTENT = {
  a: 'See <a href="https://example.org/">why</a>',
  em: "See <em>the</em> steps",
  img: 'See the steps <img src="arrow.png" alt="arrow"/>',
  p: "<p>See the steps</p>",
  "span-audio": 'See <span><audio src="steps.mp3"/></span>',
  text: "See the steps",
} as const;

/**
 * The steps a body lists.
 */
const STEPS = "<ol><li><p>Count the tens.</p></li><li><p>Count the ones.</p></li></ol>";

/**
 * What the body holds after the summary, as the converter writes it and in its native form: steps,
 * steps beside a lawful pair, a printed variable, an interaction inside a paragraph, or a
 * feedback inline inside one.
 */
const BODIES = {
  feedback: {
    native: "",
    pair: '<p>Well <qti-feedback-inline identifier="w" outcome-identifier="FEEDBACK" show-hide="show">done</qti-feedback-inline>.</p>',
  },
  interaction: {
    native: "",
    pair: '<p><qti-end-attempt-interaction response-identifier="HINT" title="Hint"/></p>',
  },
  nested: {
    native: `${STEPS}<details><summary>Inner</summary>${STEPS}</details>`,
    pair: `${STEPS}<div class="plate-details"><div class="plate-summary">Inner</div>${STEPS}</div>`,
  },
  "printed-variable": { native: "", pair: '<qti-printed-variable identifier="FEEDBACK"/>' },
  steps: { native: STEPS, pair: STEPS },
} as const;

/**
 * An attribute on one of the pair's elements, or none: one the XSD declares on `div` and on neither
 * `details` nor `summary` (`data-ssml`, `xml:base`), one that would override the native
 * disclosure's role or state (`role`, `aria-expanded`), or a language, which a native one keeps.
 */
const ATTRIBUTES = {
  "base-summary": { details: "", summary: ' xml:base="media/"' },
  "expanded-summary": { details: "", summary: ' aria-expanded="false"' },
  "lang-details": { details: ' lang="en"', summary: "" },
  none: { details: "", summary: "" },
  "role-summary": { details: "", summary: ' role="heading"' },
  "ssml-details": { details: ' data-ssml="{}"', summary: "" },
} as const;

/**
 * A pair of the box, one choice of each of its parts.
 */
interface PairCase {
  readonly attribute: keyof typeof ATTRIBUTES;
  readonly body: keyof typeof BODIES;
  readonly content: keyof typeof SUMMARY_CONTENT;
  readonly host: (typeof HOSTS)[number];
  readonly lead: keyof typeof LEADS;
  readonly place: (typeof PLACES)[number];
  readonly summaryClass: keyof typeof SUMMARY_CLASSES;
  readonly summaryTag: (typeof SUMMARY_TAGS)[number];
}

/**
 * Draw a pair of the box: each choice of each part.
 */
const pairCase: Gen<PairCase> = (source) => ({
  attribute: source.draw(
    element([
      "base-summary",
      "expanded-summary",
      "lang-details",
      "none",
      "role-summary",
      "ssml-details",
    ]),
  ),
  body: source.draw(element(["feedback", "interaction", "nested", "printed-variable", "steps"])),
  content: source.draw(element(["a", "em", "img", "p", "span-audio", "text"])),
  host: source.draw(element(HOSTS)),
  lead: source.draw(element(["block", "none", "space", "text"])),
  place: source.draw(element(PLACES)),
  summaryClass: source.draw(element(["both", "summary"])),
  summaryTag: source.draw(element(SUMMARY_TAGS)),
});

/**
 * How many pairs {@link pairCase} draws: 2 places, 2 hosts, 4 leads, 3 summary elements, 2 summary
 * classes, 6 summary contents, 5 bodies and 6 attributes.
 */
const PAIR_CASES = 2 * 2 * 4 * 3 * 2 * 6 * 5 * 6;

/**
 * Write a pair of the box as the converter writes it.
 *
 * @param drawn The pair.
 * @returns Its XML.
 */
const pairXml = (drawn: PairCase): string => {
  const attributes = ATTRIBUTES[drawn.attribute];
  const summary =
    drawn.summaryTag === "absent"
      ? ""
      : `<${drawn.summaryTag} class="${SUMMARY_CLASSES[drawn.summaryClass]}"${attributes.summary}>${SUMMARY_CONTENT[drawn.content]}</${drawn.summaryTag}>`;

  return `<${drawn.host} class="plate-details"${attributes.details}>${LEADS[drawn.lead]}${summary}${BODIES[drawn.body].pair}</${drawn.host}>`;
};

/**
 * Write a lawful pair of the box as HTML's own `details` and `summary`.
 *
 * @param drawn The pair.
 * @returns Its native XML.
 */
const nativeXml = (drawn: PairCase): string =>
  `<details${ATTRIBUTES[drawn.attribute].details}>${LEADS[drawn.lead]}<summary${ATTRIBUTES[drawn.attribute].summary}>${SUMMARY_CONTENT[drawn.content]}</summary>${BODIES[drawn.body].native}</details>`;

/**
 * Give the rule a pair of the box breaks first, as the pair's rules state them in order, each by
 * the choices of the parts it reads: the summary first, a `div` on a `div`, XML whitespace alone
 * before it, carrying `plate-summary` alone; its content phrasing content less interactive content
 * (HTML's `summary`, less what a summary's press contends with);
 * no interaction in it nor around it; no conditional content in it; the body's children those the
 * XSD admits in `details`; and no attribute but those that leave a native disclosure as it is, a
 * language among them.
 *
 * @param drawn The pair.
 * @returns The rule, none for a lawful pair.
 */
const expectedBreach = (drawn: PairCase): Option.Option<DetailsBreach> => {
  if (
    drawn.host !== "div" ||
    drawn.lead === "text" ||
    drawn.lead === "block" ||
    drawn.summaryTag !== "div" ||
    drawn.summaryClass === "both"
  ) {
    return Option.some("summary-first");
  }

  if (drawn.content === "p" || drawn.content === "a" || drawn.content === "span-audio") {
    return Option.some("summary-content");
  }

  if (drawn.body === "interaction" || drawn.place === "choice") {
    return Option.some("interaction");
  }

  if (drawn.body === "feedback") {
    return Option.some("conditional");
  }

  if (drawn.body === "printed-variable") {
    return Option.some("body-content");
  }

  return drawn.attribute === "none" || drawn.attribute === "lang-details"
    ? Option.none()
    : Option.some("attribute");
};

/**
 * Hold one pair of the box: its breach is the first rule it breaks; a malformed pair is left as
 * written, a stray; a lawful one reads, is said and is governed as its native form.
 *
 * @param drawn The pair.
 * @returns Nothing; fails the test where the pair is read otherwise.
 */
const pairHolds = Effect.fn("pairHolds")(function* pairHolds(drawn: PairCase) {
  const pair = pairXml(drawn);
  const source = yield* read(pair, drawn.place);
  const visits = [...walk(source)];
  const breach = expectedBreach(drawn);

  assert.deepStrictEqual(
    Option.firstSomeOf(
      visits.flatMap(({ element: each, path }) =>
        each.attributes.some(
          (attribute) => attribute.local === "class" && attribute.value.includes("plate-details"),
        )
          ? [detailsBreachOf(each, path.includes("-interaction/"))]
          : [],
      ),
    ),
    breach,
    pair,
  );

  if (Option.isSome(breach)) {
    assert.isFalse(
      visits.some(({ element: each }) => each.local === "details" || each.local === "summary"),
      pair,
    );
    assert.isNotEmpty(straysOf(source), pair);

    return;
  }

  const authored = yield* read(nativeXml(drawn), drawn.place);
  const governing = governingTables(source, tables);

  assert.deepStrictEqual(source.root, authored.root, pair);
  assert.deepStrictEqual(straysOf(source), [], pair);
  assert.deepStrictEqual(saidOf(source), saidOf(authored), pair);
  assert.deepStrictEqual(
    visits.flatMap(({ element: each, path }) =>
      path.includes("/details") && each.namespace === qtiNamespace && !governing.has(each)
        ? [path]
        : [],
    ),
    [],
    pair,
  );
});

/**
 * Where a class of the pair stands outside a lawful pair: a `div` carrying `plate-summary` alone,
 * after a paragraph, inside a list item, second in a pair after its summary, or inside a pair's
 * summary; `plate-details` on a native `details`; or a summary standing alone beside a lawful
 * pair, which leaves the lawful pair unread too.
 */
const strayPlaces = dictionary([
  "alone",
  "after-paragraph",
  "list-item",
  "second-in-pair",
  "in-summary",
  "on-native",
  "beside-pair",
]);

/**
 * Write a class of the pair where it stands outside a lawful pair.
 *
 * @param place Where it stands, one of {@link strayPlaces}.
 * @returns The feedback block's content.
 */
const strayXml = (place: string): string => {
  const stray = '<div class="plate-summary">See</div>';

  switch (place) {
    case "after-paragraph": {
      return `<p>First.</p>${stray}`;
    }
    case "beside-pair": {
      return `<div class="plate-details"><div class="plate-summary">Steps</div>${STEPS}</div>${stray}`;
    }
    case "in-summary": {
      return `<div class="plate-details"><div class="plate-summary">See <span class="plate-summary">it</span></div>${STEPS}</div>`;
    }
    case "list-item": {
      return `<ol><li>${stray}</li></ol>`;
    }
    case "on-native": {
      return `<details class="plate-details"><summary>See</summary>${STEPS}</details>`;
    }
    case "second-in-pair": {
      return `<div class="plate-details"><div class="plate-summary">Steps</div>${stray}${STEPS}</div>`;
    }
    default: {
      return stray;
    }
  }
};

describe("plate's disclosure pair", () => {
  it.effect(
    `reads a document whose pairs are lawful as its native details and summary, the classes gone, said and governed alike, and leaves one with any other as written, a stray, its breach the first rule it breaks: ${String(PAIR_CASES)} pairs`,
    (ctx) =>
      Effect.andThen(
        boxHolds(pairCase, PAIR_CASES),
        searched(
          ctx,
          exhaust(
            {
              box: "a pair in a feedback block's content or in a choice: div or p carrying plate-details; nothing, whitespace, words or a paragraph before the summary; a div, a span or no summary, carrying plate-summary alone or with plate-details; words, an emphasis, a picture, a paragraph, a link or a recording in it; steps, a nested pair, a printed variable, an interaction or a feedback inline after it; and data-ssml, xml:base, role, aria-expanded, lang or none",
              caseHang: Duration.seconds(30),
              coverage: noCoverage,
              generator: pairCase,
              literal: Formatter.format,
              oracle: {
                kind: "specification",
                name: "HTML's details and summary as the native form the pair stands for (the summary its first child, of phrasing content; the XSD's summary and details content models), and the pair's rules in their order",
              },
              suite: "plate/document/details",
            },
            pairHolds,
          ),
        ),
      ),
  );

  it.effect(
    "reads a document as written, a stray found, wherever a class of the pair stands outside a lawful pair",
    (ctx) =>
      searched(
        ctx,
        exhaust(
          {
            box: "plate-summary alone in a feedback block's content, after a paragraph, inside a list item, second in a pair, inside a pair's summary, or beside a lawful pair; plate-details on a native details",
            caseHang: Duration.seconds(30),
            coverage: noCoverage,
            generator: element(strayPlaces),
            literal: (place) => place,
            oracle: {
              kind: "specification",
              name: "HTML's summary: only the first child of a details is its summary",
            },
            suite: "plate/document/details-summary",
          },
          (place) =>
            Effect.gen(function* strayRead() {
              const source = yield* read(strayXml(place), "feedback");

              assert.isNotEmpty(straysOf(source), place);
              assert.isFalse(
                [...walk(source)].some(
                  ({ element: each }) =>
                    place !== "on-native" && (each.local === "details" || each.local === "summary"),
                ),
                place,
              );
            }),
        ),
      ),
  );

  it("lets a summary hold the XSD's summary content less its interactive elements, with picture's and ruby's parts", () => {
    const declared = Object.keys(tables.elements["summary"]?.children ?? {}).flatMap((name) =>
      name.startsWith(`{${qtiNamespace}}`) ? [name.slice(qtiNamespace.length + 2)] : [],
    );

    assertThat(
      [...summaryElements],
      setOf([
        ...declared.filter((name) => !["a", "audio", "label", "object", "video"].includes(name)),
        "rb",
        "rp",
        "rt",
        "rtc",
        "source",
      ]),
    );
  });
});
