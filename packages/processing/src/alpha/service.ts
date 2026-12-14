/**
 * `@qti-pie/processing/alpha/service.ts`: what a grading service of TimeBack's content needs beside
 * the core, none of it a reading of the content. TimeBack's items are graded by the core's own
 * `compileItem`, as every item is: their read-time fallbacks are repairs a converter writes into
 * the content (`@qti-pie/processing/alpha/timeback-repairs.ts`), and no other compile of an item
 * exists, so what QTI 3.0.1 refuses is refused.
 *
 * - {@link handoffRefusal}: the grader hosts an item's AsyncScore may hand an attempt off to, the
 *   service's own policy, checked before it compiles the item.
 * - {@link timeBackSummary}: the reply summary, the core's `summaryOf` with the outside graders'
 *   feedback where the item's FEEDBACK holds none (kept until QTI-service rules on the outside
 *   graders' replies).
 * - `timeBackResponses`: the binding of TimeBack's posted texts to an item's responses, graded with
 *   the core's `gradeAnswer` answering `{ item, kind: "item" }`, as the old service graded it. A
 *   recorded posting is first read as the converted item reads it (`convertedAnswers`,
 *   `@qti-pie/processing/alpha/timeback-repairs.ts`), over the record plate's `convertTimeBackItem`
 *   keeps. An answer admission refuses (a choice or gap the interaction does not offer, alone in a
 *   response) is never graded: {@link timeBackSummary} replies it 0 and incorrect, out of the
 *   item's full marks, as the old service did (reading `service-posting`).
 * - The outside graders' classes and reply decoders, and AlgebraicEquivalence's.
 *
 * @module
 */
import { regex } from "arkregex";
import { asyncScoreClass } from "#processing/alpha/operators/outside-graders.ts";
import { replyFeedback } from "#processing/alpha/operators/grader-replies.ts";
import type { GraderReply } from "#processing/alpha/operators/grader-replies.ts";
import type { Refused } from "#processing/grade.ts";
import type { Refusal } from "#processing/operators/operator.ts";
import type { CompiledItem } from "#processing/program.ts";
import type { Failed, ItemResult } from "#processing/session.ts";
import { summaryOf } from "#processing/summary.ts";
import type { Summary } from "#processing/summary.ts";
import { attributeOf, qtiNamespace } from "#processing/xml.ts";
import type { XmlElement } from "#processing/xml.ts";

export {
  algebraicallyEquivalent,
  algebraicEquivalenceClass,
} from "#processing/alpha/operators/algebraic-equivalence.ts";

export type { GraderReply } from "#processing/alpha/operators/grader-replies.ts";

export {
  externalApiReply,
  frqGraderReply,
  replyFeedback,
} from "#processing/alpha/operators/grader-replies.ts";

export {
  asyncScoreClass,
  externalApiScoreClass,
  frqGraderScoreClass,
} from "#processing/alpha/operators/outside-graders.ts";

export { timeBackResponses } from "#processing/alpha/timeback-responses.ts";

export type { RefusedResponse, TimeBackResponses } from "#processing/alpha/timeback-responses.ts";

/**
 * Which grader hosts a service hands attempts off to: a test of a host name, lower case, that the
 * host supplies (beyond-qti-2's `ALLOWED_GRADER_HOSTS`, grader-urls.ts), so this repository names
 * no endpoint.
 */
export type GraderHosts = (host: string) => boolean;

/**
 * A grader's URL: `https://`, a host name of two or more labels (the first group), an optional
 * port (the second), an optional path, query and fragment without white space or backslashes.
 */
const graderUrl = regex(
  "^[hH][tT][tT][pP][sS]://([A-Za-z0-9-]+(?:\\.[A-Za-z0-9-]+)+)(?::(\\d{1,5}))?(?:[/?#][^\\s\\\\]*)?$",
);

/**
 * A host label an IP address spells: decimal or hexadecimal digits.
 */
const numericLabel = regex("^(?:0[xX][0-9A-Fa-f]*|\\d+)$");

/**
 * Every AsyncScore of a tree, in document order.
 *
 * @param element - The tree's root.
 * @returns The operators.
 */
const asyncScores = (element: XmlElement): readonly XmlElement[] => [
  ...(element.namespace === qtiNamespace &&
  element.local === "qti-custom-operator" &&
  attributeOf(element, "class") === asyncScoreClass
    ? [element]
    : []),
  ...element.children.flatMap((child) => (child.kind === "element" ? asyncScores(child) : [])),
];

/**
 * Why an item's hand-off is refused, where it is: the first AsyncScore, in document order, that
 * writes no `definition`, or one that is not `https://` and a host name (letters, digits and
 * hyphens in two or more dot-separated labels, not every label a number, so no IP address in any
 * spelling, not `localhost`), with an optional port from 1 to 65535 and path, or whose host the
 * service does not hand off to. Every AsyncScore of the item is checked, so a second one cannot
 * name a host the first's check passed over. That refuses every URL the old service refused before
 * it handed off (async-score.ts `asyncGraderUrl`, grader-urls.ts `graderUrlRefusal`: none, no URL,
 * not https, an IP literal, localhost, a host off its list; 422), and the odd forms it took that no
 * grader writes (credentials, white space, a trailing dot, an underscore, a host in brackets or
 * unicode, one label). The service checks it before it compiles the item with the core's
 * `compileItem`, and caches the compiled item by its document's identifier, version and digest
 * together with its grader hosts.
 *
 * @param root - The item's `qti-assessment-item`.
 * @param graderHosts - The hosts the service hands off to.
 * @returns The refusal, where there is one.
 */
export const handoffRefusal = (root: XmlElement, graderHosts: GraderHosts): Refusal | undefined =>
  asyncScores(root).flatMap((operator): readonly Refusal[] => {
    const definition = attributeOf(operator, "definition") ?? "";
    const written = graderUrl.exec(definition);
    const host = written?.[1]?.toLowerCase();
    const port = written?.[2] === undefined ? 0 : Number(written[2]);
    const named =
      host !== undefined &&
      port <= 65_535 &&
      (written?.[2] === undefined || port >= 1) &&
      host !== "localhost" &&
      !host.split(".").every((label) => numericLabel.test(label)) &&
      graderHosts(host);

    return named
      ? []
      : [
          {
            code: "attribute",
            detail: `write the AsyncScore's definition as the https URL of a grader host the service hands off to, not ${JSON.stringify(definition)}`,
            place: operator.start,
          },
        ];
  })[0];

/**
 * The feedback text of the outside graders that answered: the last, by place, that wrote one, as
 * the last grader the old service's walk reached wrote the reply's feedback (`context.ts`,
 * `scoredBy`).
 *
 * @param replies - Each outside grader's reply, by the place of the operator it answered.
 * @returns Its text, where any grader wrote one.
 */
const graderFeedback = (replies: ReadonlyMap<number, GraderReply>): string | undefined =>
  [...replies]
    .flatMap(([place, reply]) => {
      const text = replyFeedback(reply);

      return text === undefined ? [] : [{ place, text }];
    })
    .toSorted((left, right) => left.place - right.place)
    .at(-1)?.text;

/**
 * The reply summary of an answer TimeBack's service grades: the core's `summaryOf`, one rule for
 * every item (main's binding ruling, 2026-11-29): the score the item's SCORE in points, its full
 * marks the item's own in the same unit, correct at SCORE's `mastery-value` where it declares one,
 * else at full credit; and where FEEDBACK holds no text, the feedback text the last outside grader
 * wrote. An outside grader's score reaches the reply only through the SCORE the item's rules set
 * from it (an item that scores a grader's verdict out of N points says so in its rules: content
 * rule `grader-points`).
 *
 * An answer admission refused is summarised as the old service replied it (beyond-qti-2 9d08345
 * `process.ts` `refusedReply`): 0, incorrect, out of the item's full marks, its feedback
 * `incorrect`; its outcomes are SCORE 0 and MAXSCORE the full marks, where the item has them.
 *
 * @param item - The item.
 * @param result - Its result, or the failure grading it gave.
 * @param replies - Each outside grader's reply, by the place of the operator it answered.
 * @returns The summary.
 */
export const timeBackSummary = (
  item: CompiledItem,
  result: Failed | ItemResult | Refused,
  replies: ReadonlyMap<number, GraderReply>,
): Summary =>
  !("failure" in result) && result.kind === "refused"
    ? {
        correct: false,
        feedback: { identifier: "incorrect", value: "Incorrect" },
        fullMarks: item.maximum,
        kind: "graded",
        score: 0,
      }
    : summaryOf(item, result, graderFeedback(replies));
