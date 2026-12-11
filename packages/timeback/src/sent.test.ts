/**
 * A sent document is read as beyond-qti-2 9d08345 read it (`readSentXml` of `#timeback/sent.ts`),
 * against upstream's own recorded answers (`#timeback/sent.recorded.fixtures.ts`): the text a
 * version stores and its JSON `content` byte for byte; a document upstream refused is refused, with
 * upstream's sentence where it was upstream's own and with its status and prefix where it was
 * Bun.XML's or its namespace check's, which crust words otherwise (QTI-service's gap X1).
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Effect, String as Str } from "effect";
import { readSentXml } from "#timeback/sent.ts";
import { recordedItemXml } from "#timeback/sent.recorded.fixtures.ts";
import { orderedOf, orderedOfText } from "#timeback/test/ordered.ts";

/**
 * The sentences of upstream's parse that are Bun.XML's own or its namespace check's, which crust
 * words otherwise: a refusal of these classes is held to its status and its prefix.
 */
const parserWorded = [
  "Malformed XML: XML Parse error:",
  "Malformed XML: The prefix '",
  "Malformed XML: The default namespace",
  "Malformed XML: The element name '",
  "Malformed XML: The attribute name '",
  "Malformed XML: The attributes '",
] as const;

describe("readSentXml", () => {
  it.effect("reads every recorded sent document as upstream read it", () =>
    Effect.gen(function* readsAsUpstream() {
      for (const recorded of recordedItemXml) {
        const answer = recorded.answer;
        const read = yield* readSentXml(recorded.case).pipe(Effect.result);
        if (answer.read === "refused") {
          assert.strictEqual(read._tag, "Failure", `upstream refused ${recorded.case}`);
          if (read._tag === "Failure") {
            assert.strictEqual(read.failure.status, answer.refusal.status, recorded.case);
            if (Arr.some(parserWorded, (prefix) => Str.startsWith(prefix)(answer.refusal.detail))) {
              assert.isTrue(Str.startsWith("Malformed XML: ")(read.failure.detail), recorded.case);
            } else {
              assert.strictEqual(read.failure.detail, answer.refusal.detail, recorded.case);
            }
          }
          continue;
        }
        assert.strictEqual(
          read._tag,
          "Success",
          `upstream read ${recorded.case}: ${read._tag === "Failure" ? read.failure.detail : ""}`,
        );
        if (read._tag === "Success") {
          assert.strictEqual(read.success.text, answer.text, "the stored text is upstream's");
          assert.deepStrictEqual(
            orderedOf(read.success.content),
            orderedOfText(answer.content),
            "the stored content is upstream's, member for member in its order",
          );
        }
      }
    }),
  );
});
