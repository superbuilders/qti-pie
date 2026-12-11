/**
 * The admission pool (`#pantry/import/pool.ts`): the oracle is the pairing itself, read off each
 * answer: a program is named by its document's content, so the name the same admission gives the
 * document's entries in the test's own thread must be the name of the program the pool hands back
 * for it, and a refusal must name the document that cannot be admitted, by its label. A refused
 * document is its own outcome and interrupts no other; a job interrupted mid-way leaves no reply
 * behind for a later job (Neon's witness of the mis-pairing, 2026-12-11: four persistent mismatches
 * after one refused batch).
 */
import { assert, describe, it } from "@effect/vitest";
import { Array as Arr, Effect, Option } from "effect";
import { admitEntries } from "#pantry/import/admit.ts";
import { packageNameOf } from "#pantry/import/extract.ts";
import { admissionPool } from "#pantry/import/pool.ts";
import type { Admission, AdmissionPool, Loaded } from "#pantry/import/pool.ts";
import { memoryMediaStore } from "#pantry/package/media.ts";
import { nameHexOf } from "#pantry/qti/limits.ts";
import { base, item, packageOf } from "#pantry/test/probe.ts";

/**
 * What a drawn document is: one admission admits at once, one it refuses (an unclosed paragraph),
 * or one it admits only after long work, which a cut interrupts mid-job.
 */
type Kind = "good" | "refused" | "slow";

/**
 * A slow document's body: enough markup that its admission is still running when a short cut
 * lands.
 */
const slowBody = Array.from(
  { length: 2000 },
  (_, at) => `<p>Paragraph ${at} <b>bold</b> <i>it</i></p>`,
).join("");

/**
 * A document of a kind under a label, its body naming it, so no two documents share a content.
 *
 * @param label - Its label.
 * @param kind - What admission makes of it.
 * @returns The document.
 */
const documentOf = (label: string, kind: Kind): Loaded => ({
  entries: packageOf({
    ...base,
    "item.xml": item.replace(
      `<p id="intro">Pick one.</p>`,
      kind === "refused"
        ? `<p>${label} unclosed`
        : `<p>${label}</p>${kind === "slow" ? slowBody : ""}`,
    ),
  }),
  label,
});

/**
 * The name the document's content gives it, by admission in the test's own thread, or none for a
 * document admission refuses.
 *
 * @param doc - The document.
 * @param kind - Its kind.
 * @returns Its name's hex, or none.
 */
const expectedNameOf = (doc: Loaded, kind: Kind): Effect.Effect<Option.Option<string>, unknown> =>
  kind === "refused"
    ? Effect.succeed(Option.none())
    : Effect.map(admitEntries(doc.entries), (pkg) =>
        Option.some(nameHexOf(packageNameOf(pkg))),
      ).pipe(Effect.provide(memoryMediaStore));

/**
 * Where an answer is not its document's: a program named otherwise than its document's content, a
 * refusal of a document admission admits or under another label, or an admission of one it refuses.
 *
 * @param admission - What the pool answered.
 * @param kind - The document's kind.
 * @param expected - The name its content gives it, none where admission refuses it.
 * @returns The mismatch, or none.
 */
const mismatchOf = (
  admission: Admission<Loaded>,
  kind: Kind,
  expected: Option.Option<string>,
): string | undefined => {
  if (admission._tag === "Refused") {
    return kind === "refused" && admission.refused.packages.join() === admission.source.label
      ? undefined
      : `${admission.source.label} (${kind}) refused as ${admission.refused.packages.join()}`;
  }

  const named = nameHexOf(admission.admitted.program.package);

  return kind !== "refused" && Option.contains(expected, named)
    ? undefined
    : `${admission.admitted.source.label} (${kind}) admitted as ${named}`;
};

/**
 * Admit a batch and check every answer against its document.
 *
 * @param pool - The pool.
 * @param batch - The documents with their kinds.
 * @returns Every mismatch, none where each answer is its document's.
 */
const admitChecked = (
  pool: AdmissionPool,
  batch: Arr.NonEmptyReadonlyArray<readonly [Loaded, Kind]>,
) =>
  Effect.gen(function* checkedAnswers() {
    const expected = yield* Effect.forEach(batch, ([doc, kind]) => expectedNameOf(doc, kind));
    const answers = yield* pool.admit(Arr.map(batch, ([doc]) => doc));

    return answers.flatMap((answer, at) => {
      const [doc, kind] = batch[at] ?? batch[0];
      const wrong = mismatchOf(answer, kind, expected[at] ?? Option.none());
      const source = answer._tag === "Refused" ? answer.source : answer.admitted.source;

      return [
        ...(wrong === undefined ? [] : [wrong]),
        ...(source === doc ? [] : [`answer ${at} is of ${source.label}, not ${doc.label}`]),
      ];
    });
  });

describe("import/pool.ts", () => {
  it.effect(
    "answers a refused document as its own refusal beside its batch's admission, and pairs every later answer with its own document",
    () =>
      Effect.scoped(
        Effect.gen(function* witness() {
          const pool = yield* admissionPool;
          assert.deepStrictEqual(
            yield* admitChecked(pool, [
              [documentOf("w1", "good"), "good"],
              [documentOf("w2", "good"), "good"],
            ]),
            [],
          );
          assert.deepStrictEqual(
            yield* admitChecked(pool, [
              [documentOf("bad", "refused"), "refused"],
              [documentOf("slow", "slow"), "slow"],
            ]),
            [],
            "a refusal is the document's own answer; its sibling is admitted",
          );
          for (let round = 0; round < 4; round += 1) {
            assert.deepStrictEqual(
              yield* admitChecked(pool, [
                [documentOf(`a${round}`, "good"), "good"],
                [documentOf(`b${round}`, "good"), "good"],
              ]),
              [],
              `round ${round}`,
            );
          }
        }),
      ),
  );

  it.live(
    "returns the workers of a batch a race interrupts mid-way only once each has delivered the reply it owed, so no later job receives it",
    () =>
      Effect.scoped(
        Effect.gen(function* interrupted() {
          const pool = yield* admissionPool;
          yield* Effect.raceFirst(
            pool.admit([documentOf("s1", "slow"), documentOf("s2", "slow")]),
            pool.admit([documentOf("q1", "good")]),
          );
          for (let round = 0; round < 4; round += 1) {
            assert.deepStrictEqual(
              yield* admitChecked(pool, [
                [documentOf(`a${round}`, "good"), "good"],
                [documentOf(`b${round}`, "good"), "good"],
              ]),
              [],
              `round ${round}`,
            );
          }
        }),
      ),
  );
});
