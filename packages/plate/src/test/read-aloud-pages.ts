/**
 * The oracle read-aloud's placement is held to, apart from the placement: for a page of an item,
 * the said parts it shows (`saidOf` in `#plate/speech/said.ts`), decided by QTI's rules over the
 * source and by what plate does not render, and the controls its plan places for them
 * (`planOf` in `#plate/read-aloud/placement.ts`). A page holds exactly one control for each said
 * part it shows, and no other; `placement.test.ts` and `seats.test.ts` beside the placement hold
 * it over every fixture item and every generated one.
 *
 * What a page shows: no template block or template inline, whose template value only a record's
 * templates hold, and the record here holds none (5.145, 5.155), and no choice whose
 * `template-identifier` shows it only where that value names it (`show-hide` `show`, the default:
 * 5.132, 5.64); with its feedback hidden no feedback block, feedback inline or modal feedback
 * (information model 7.19.2, `show-feedback`); with its feedback shown, each feedback where its
 * outcome's value is its identifier, under `show-hide` `show`, and where it is not, under `hide`
 * (5.49.3, 5.52.3, 5.93.2), the record giving each outcome a feedback names the identifier of the
 * first feedback that names it; and no part plate does not render, which the redacted body holds
 * as an `unsupported` node at the part's path. The placement reads a sentence's host alone, never
 * its script, so each said part stands as a sentence with the script `read` makes of its text: a
 * part `read` refuses has no script and no control, and is left out.
 *
 * @module
 */
import { Option, Result } from "effect";
import { qtiNamespace, walk } from "#plate/document/source.ts";
import type { SourceDocument, SourceElement } from "#plate/document/source.ts";
import { isInteraction } from "#plate/model/interactions.ts";
import type { RedactedNode } from "#plate/model/item.ts";
import type { Showing } from "#plate/model/record.ts";
import { singlesIn } from "#plate/model/values.ts";
import { planOf } from "#plate/read-aloud/placement.ts";
import { modalReferences, referencesIn } from "#plate/read-aloud/references.ts";
import { redact } from "#plate/redact.ts";
import { saidOf } from "#plate/speech/said.ts";
import type { RecordedPart } from "#plate/speech/said.ts";
import { identifier } from "#plate/test/fixtures.ts";
import type { Value } from "@qti-pie/processing/value.ts";
import { feedbackHidden, shownToCandidate } from "#plate/test/page.ts";
import { recordOf } from "#plate/test/records.ts";
import { contentBodyOf, contentOf } from "#plate/ui/item/reach.ts";
import type { Accepted } from "#plate/validate/verdict.ts";

/**
 * The elements whose content shows only as a record's template values say, and the record here
 * holds none: every template block and inline.
 */
const templateElements: ReadonlySet<string> = new Set([
  "qti-template-block",
  "qti-template-inline",
]);

/**
 * The feedback elements: every feedback block, feedback inline and modal feedback.
 */
const feedbackElements: ReadonlySet<string> = new Set([
  "qti-feedback-block",
  "qti-feedback-inline",
  "qti-modal-feedback",
]);

/**
 * Give an element's attribute of no namespace, its outer whitespace removed.
 *
 * @param element The element.
 * @param local The attribute's name.
 * @returns Its value, none where it writes none.
 */
export const attributeOf = (element: SourceElement, local: string): string | undefined =>
  element.attributes
    .find((written) => written.namespace === "" && written.local === local)
    ?.value.trim();

/**
 * The QTI feedback elements of a source, in document order, with their paths.
 *
 * @param source The document.
 * @returns Each feedback element and its path.
 */
export const feedbackIn = (
  source: SourceDocument,
): readonly { readonly element: SourceElement; readonly path: string }[] =>
  [...walk(source)].filter(
    ({ element }) => element.namespace === qtiNamespace && feedbackElements.has(element.local),
  );

/**
 * The outcome values a page shows feedback by: each outcome a feedback names valued the identifier
 * of the first feedback in document order that names it.
 *
 * @param source The document.
 * @returns The outcome values, by outcome.
 */
const feedbackOutcomes = (source: SourceDocument): ReadonlyMap<string, Value> => {
  const outcomes = new Map<string, Value>();

  for (const { element } of feedbackIn(source)) {
    const outcome = attributeOf(element, "outcome-identifier");
    const named = attributeOf(element, "identifier");

    if (outcome !== undefined && named !== undefined && !outcomes.has(outcome)) {
      outcomes.set(outcome, identifier(named));
    }
  }

  return outcomes;
};

/**
 * Tell whether QTI shows a feedback element under outcome values: `show` where its outcome's
 * value is its identifier, `hide` where it is not (5.49.3, 5.52.3, 5.93.2).
 *
 * @param element The feedback element.
 * @param outcomes The outcome values.
 * @returns Whether it shows.
 */
const feedbackShows = (element: SourceElement, outcomes: ReadonlyMap<string, Value>): boolean => {
  const outcome = attributeOf(element, "outcome-identifier");
  const value = outcome === undefined ? undefined : outcomes.get(outcome);
  const named = attributeOf(element, "identifier");
  const matches =
    value !== undefined &&
    singlesIn(value).some((single) => single.base === "identifier" && single.value === named);

  return attributeOf(element, "show-hide") === "hide" ? !matches : matches;
};

/**
 * The paths of the elements of a source whose content a page with no template values does not
 * show: every template block and inline, every element whose `template-identifier` shows it only
 * where the template value names it, and every feedback the page does not show, all of them where
 * it shows none.
 *
 * @param source The document.
 * @param feedback The outcome values the page shows feedback by, none where it shows none.
 * @returns The paths.
 */
const unshownIn = (
  source: SourceDocument,
  feedback: Option.Option<ReadonlyMap<string, Value>>,
): readonly string[] =>
  [...walk(source)].flatMap(({ element, path: at }) => {
    const templated =
      attributeOf(element, "template-identifier") !== undefined &&
      attributeOf(element, "show-hide") !== "hide";
    const qti = element.namespace === qtiNamespace;
    const hiddenFeedback =
      qti &&
      feedbackElements.has(element.local) &&
      !Option.exists(feedback, (outcomes) => feedbackShows(element, outcomes));

    return (qti && templateElements.has(element.local)) || templated || hiddenFeedback ? [at] : [];
  });

/**
 * The paths of every part of redacted nodes, a body's or a modal feedback's content, plate shows as
 * its notice, at any depth.
 *
 * @param nodes The nodes.
 * @returns The paths.
 */
const noticedIn = (nodes: readonly RedactedNode[]): readonly string[] =>
  nodes.flatMap((node): readonly string[] => {
    if (isInteraction(node)) {
      return noticedIn(contentOf(node));
    }

    if (node.kind === "unsupported") {
      return [node.path];
    }

    if (node.kind === "content") {
      return noticedIn(contentBodyOf(node));
    }

    return node.kind === "text" ? [] : noticedIn(node.children);
  });

/**
 * Tell whether a path is an element's or below it.
 *
 * @param at The path.
 * @param element The element's path.
 * @returns Whether `at` is `element` or a descendant's.
 */
export const within = (at: string, element: string): boolean =>
  at === element || at.startsWith(`${element}/`);

/**
 * A said part's locator, which no other part of its document shares.
 *
 * @param sentence The part.
 * @returns Its path and its run.
 */
export const locator = (sentence: Pick<RecordedPart, "path" | "run">): string =>
  `${sentence.path} ${String(sentence.run)}`;

/**
 * A recording the oracle gives every said part, so the plan places each part the page shows,
 * whatever its reading: where a control stands is the part's place alone, never its audio.
 */
const placed: RecordedPart["recording"] = {
  catalog: "placed",
  file: {
    href: "media/0000000000000000000000000000000000000000000000000000000000000000.webm",
    mimeType: "audio/webm",
  },
};

/**
 * The said parts of a source as sentences: each part with its own recording where it is recorded,
 * else with the oracle's ({@link placed}), so the oracle holds the plan's places over every part a
 * page shows.
 *
 * @param source The document.
 * @returns The sentences, in document order.
 */
export const sentencesOf = (source: SourceDocument): readonly RecordedPart[] =>
  saidOf(source).parts.map((part): RecordedPart =>
    part.reading === "recorded"
      ? part
      : {
          end: part.end,
          host: part.host,
          identifier: part.identifier,
          lang: part.lang,
          path: part.path,
          reading: "recorded",
          recording: placed,
          run: part.run,
          text: part.text,
        },
  );

/**
 * One page of an item as the oracle reads it: its name, the locator of each control its plan
 * places, in the plan's order, one for each control, and the locators of the said parts it shows.
 */
export interface Page {
  readonly name: "feedback hidden" | "feedback shown";
  readonly placed: readonly string[];
  readonly shown: ReadonlySet<string>;
}

/**
 * Give the two pages of an item: the page the candidate answers with feedback hidden, and the
 * page that shows feedback under a submitted attempt's record.
 *
 * @param source The item's source.
 * @param accepted The item, accepted.
 * @param sentences Its said parts as sentences ({@link sentencesOf}).
 * @returns The two pages.
 */
export const pagesOf = (
  source: SourceDocument,
  accepted: Accepted,
  sentences: readonly RecordedPart[],
): readonly Page[] => {
  const outcomes = feedbackOutcomes(source);

  return [false, true].map((shows): Page => {
    const showing: Showing = shows
      ? {
          record: recordOf({ attempt: "submitted", outcomes: Object.fromEntries(outcomes) }),
          showFeedback: true,
        }
      : feedbackHidden;
    const redacted = Result.getOrThrow(redact(accepted, shownToCandidate, showing));
    const unshown = [
      ...unshownIn(source, shows ? Option.some(outcomes) : Option.none()),
      ...noticedIn(redacted.body),
      ...redacted.modalFeedback.flatMap((feedback) => noticedIn(feedback.content)),
    ];
    const plan = planOf(
      [...referencesIn(redacted.body), ...redacted.modalFeedback.flatMap(modalReferences)],
      sentences,
      redacted.shownInPlace,
    );

    return {
      name: shows ? "feedback shown" : "feedback hidden",
      placed: [...plan.values()].flatMap((spoken) => spoken.sentences.map(locator)),
      shown: new Set(
        sentences
          .filter((sentence) => !unshown.some((element) => within(sentence.path, element)))
          .map(locator),
      ),
    };
  });
};

/**
 * Give what a page breaks of the invariant: each part it shows that holds no control or more than
 * one, and each control of a part it does not show.
 *
 * @param page The page.
 * @returns Each failure, in words.
 */
export const pageFailures = (page: Page): readonly string[] => [
  ...[...page.shown].flatMap((at) => {
    const controls = page.placed.filter((each) => each === at).length;

    return controls === 1 ? [] : [`${page.name}: ${String(controls)} controls for ${at}`];
  }),
  ...page.placed.flatMap((at) => (page.shown.has(at) ? [] : [`${page.name}: unshown ${at}`])),
];
