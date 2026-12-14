/**
 * What an item write takes of its XML (`#qti-history/written.ts`) is beyond-qti-2 9d08345's,
 * against upstream's own recorded answers (`#qti-history/sent.recorded.fixtures.ts`): for every
 * sent document upstream read, the stimuli it refers to, the fields it stores, the slider's or
 * grading operator's refusal and a create's declarations refusal, each upstream's sentence.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Effect, Option, Record as Rec } from "effect";
import type { MetadataValue } from "#qti-history/metadata.ts";
import { readSentXml } from "#qti-history/sent.ts";
import { recordedItemXml } from "#qti-history/sent.recorded.fixtures.ts";
import { orderedOf, orderedOfText } from "#qti-history/test/ordered.ts";
import {
  contentRefusal,
  declarationsRefusal,
  outcomeDeclarationJsonOf,
  responseDeclarationJsonOf,
  stimulusRefsOf,
  type WrittenItem,
  writtenItemOf,
} from "#qti-history/written.ts";

/**
 * Give a written item as upstream's `readAssessmentItem` gave it, its members in upstream's order.
 *
 * @param written - The item's fields.
 * @returns Its JSON value.
 */
const writtenJsonOf = (written: WrittenItem): MetadataValue =>
  Rec.fromEntries([
    ["identifier", written.identifier],
    ["title", written.title],
    ["type", written.type],
    ...Option.match(written.customInteractionTypeIdentifier, {
      onNone: () => [],
      onSome: (custom) => [["customInteractionTypeIdentifier", custom] as const],
    }),
    ["responseDeclarations", Arr.map(written.responseDeclarations, responseDeclarationJsonOf)],
    ["outcomeDeclarations", Arr.map(written.outcomeDeclarations, outcomeDeclarationJsonOf)],
    ...Option.match(written.responseProcessing, {
      onNone: () => [],
      onSome: (processing) => [["responseProcessing", processing] as const],
    }),
  ] satisfies (readonly [string, MetadataValue])[]);

describe("writtenItemOf", () => {
  it.effect("takes every recorded item's fields and refusals as upstream took them", () =>
    Effect.gen(function* takesAsUpstream() {
      for (const recorded of recordedItemXml) {
        const answer = recorded.answer;
        if (answer.read === "refused") {
          continue;
        }
        const sent = yield* readSentXml(recorded.case);
        assert.deepStrictEqual(
          stimulusRefsOf(sent.root),
          answer.refs,
          `the stimuli named are upstream's: ${recorded.case}`,
        );
        const written = writtenItemOf(sent.root);
        assert.deepStrictEqual(
          orderedOf(writtenJsonOf(written)),
          orderedOfText(answer.written),
          `the stored fields are upstream's: ${recorded.case}`,
        );
        const refused = yield* contentRefusal(written, sent.root).pipe(Effect.flip, Effect.option);
        assert.strictEqual(
          Option.getOrNull(Option.map(refused, (each) => each.detail)),
          answer.contentRefusal,
          `the slider's or grading operator's refusal is upstream's: ${recorded.case}`,
        );
        const declarations = yield* declarationsRefusal(written).pipe(
          Effect.flip,
          Effect.map((failure) => ({
            detail: failure.detail,
            ...(failure.errors === undefined ? {} : { errors: failure.errors }),
            status: failure.status,
          })),
          Effect.orElseSucceed(() => null),
        );
        assert.deepStrictEqual(
          declarations,
          answer.declarations,
          `a create's declarations refusal is upstream's: ${recorded.case}`,
        );
      }
    }),
  );
});
