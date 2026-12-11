/**
 * Items written as XML text, for processing's tests: read by crust, numbered as pantry numbers a
 * document, compiled against the registry, and graded once as a stateless service grades an answer
 * (a fresh session, its take run, no prior attempt).
 *
 * @module
 */
import { Effect } from "effect";
import { readXml } from "@qti-pie/crust/read.ts";
import { compileItemWith } from "#processing/compile/document.ts";
import { gradeAnswerWith } from "#processing/grade.ts";
import type { Answered, AnswerGrade, Graded } from "#processing/grade.ts";
import type { Checked } from "#processing/operators/operator.ts";
import { operatorTable } from "#processing/operators/table.ts";
import type { CompiledItem } from "#processing/program.ts";
import type { Evaluation } from "#processing/run.ts";
import { takeWith } from "#processing/session.ts";
import type { Failed } from "#processing/session.ts";
import { noRubrics } from "#processing/rubric.ts";
import type { Rubrics } from "#processing/rubric.ts";
import { processingSeed } from "#processing/stream.ts";
import { numbered } from "#processing/test/numbered.ts";
import type { Value } from "#processing/value.ts";
import type { XmlElement } from "#processing/xml.ts";

/**
 * A document's root, read from its text and numbered.
 *
 * @param xml - The document's text.
 * @returns Its root.
 */
export const rootOf = (xml: string): XmlElement =>
  numbered(Effect.runSync(readXml(new TextEncoder().encode(xml))).root);

/**
 * An item's text compiled against the registry.
 *
 * @param xml - The item's text.
 * @returns The compiled item, or its refusal.
 */
export const compiledFrom = (xml: string): Checked<CompiledItem> => compiledAgainst(xml, noRubrics);

/**
 * An item's text compiled against the registry and the rubric versions given.
 *
 * @param xml - The item's text.
 * @param rubrics - The rubric versions its rubric-score calls may name.
 * @returns The compiled item, or its refusal.
 */
export const compiledAgainst = (xml: string, rubrics: Rubrics): Checked<CompiledItem> =>
  compileItemWith(rootOf(xml), { sha256: "2".repeat(64) }, operatorTable, rubrics);

/**
 * Grade one answer to an item, answered as given: a fresh session, its take run.
 *
 * @param answered - The item, delivered alone or posted to a service.
 * @param responses - Each response's value; every declared response must be named.
 * @param evaluations - What is in for its recorded operators and outside graders.
 * @returns The grade, or the failure.
 */
const gradedAs = (
  answered: Extract<Answered, { readonly kind: "item" | "posted" }>,
  responses: ReadonlyMap<string, Value>,
  evaluations: ReadonlyMap<number, Evaluation>,
): Failed | Graded<AnswerGrade> => {
  const { item } = answered;
  const seed = processingSeed("service", "item", item.identifier);
  const take = takeWith(operatorTable, item, seed, new Map(), new Map());
  if ("failure" in take) {
    return take;
  }

  return gradeAnswerWith(operatorTable, {
    answered,
    context: new Map(),
    evaluations,
    readAt: { microseconds: 1n },
    responses: { kind: "posted", values: responses },
    session: { duration: 0, numAttempts: 0n, prior: { kind: "none" }, seed, take },
  });
};

/**
 * Grade one answer to an item as a stateless service does: a fresh session, its take run, the
 * responses posted.
 *
 * @param item - The item.
 * @param responses - Each response's value; every declared response must be named.
 * @param evaluations - What is in for its recorded operators and outside graders.
 * @returns The grade, or the failure.
 */
export const gradedOnce = (
  item: CompiledItem,
  responses: ReadonlyMap<string, Value>,
  evaluations: ReadonlyMap<number, Evaluation>,
): Failed | Graded<AnswerGrade> => gradedAs({ item, kind: "item" }, responses, evaluations);

/**
 * Grade one answer to an item as a grading service takes a player's posting (`posted`): a fresh
 * session, its take run, the responses processed as posted, nothing judged.
 *
 * @param item - The item.
 * @param responses - Each response's value; every declared response must be named.
 * @param evaluations - What is in for its recorded operators and outside graders.
 * @returns The grade, or the failure.
 */
export const postedOnce = (
  item: CompiledItem,
  responses: ReadonlyMap<string, Value>,
  evaluations: ReadonlyMap<number, Evaluation>,
): Failed | Graded<AnswerGrade> => gradedAs({ item, kind: "posted" }, responses, evaluations);
