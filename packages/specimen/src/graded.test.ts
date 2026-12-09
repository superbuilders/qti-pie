/**
 * Processing grades every case as its kind states, and admits what the case posts. Each case's
 * item is compiled by `@qti-pie/processing` and its response, laid over the attempt's start as a
 * host lays it (`Answered`, `#specimen/answer.ts`), graded twice:
 *
 * - Delivered alone, where nothing validates: the answer is done and earns the `SCORE` its kind
 *   states, which the kind computes from its settings with no grader.
 * - As the member of a test whose item session control validates responses (QTI 3.0.1 §7.19.7: "An
 *   invalid response is defined to be a response which does not satisfy the constraints imposed by
 *   the interaction with which it is associated"): a right response is admitted, the key being a
 *   valid response; and so is every order an Order or a Graphic Order posts, since plate's sequence
 *   board posts no order short of the positions its interaction requires (`responseOf` in
 *   `#plate/ui/placement/sequence.ts`), every choice where no `min-choices` is written.
 *
 * Every case of the floor (`#specimen/floor.ts`) is graded, and a rotating stream of
 * `everyCase` beside them.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { Effect } from "effect";
import { drawn, exhaust, explore } from "@bjornpagen/testing/explore";
import type { Case as SearchCase } from "@bjornpagen/testing/explore";
import { noCoverage, requiredInSpace } from "@bjornpagen/testing/features";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { readXml } from "@qti-pie/crust/read.ts";
import {
  compileItem,
  compileTest,
  gradeAnswer,
  processingSeed,
  takeItem,
} from "@qti-pie/processing";
import type { AnswerInput, CompiledItem, Take } from "@qti-pie/processing";
import { numbered } from "@qti-pie/processing/testing.ts";
import { single } from "@qti-pie/processing/value.ts";
import type { Value } from "@qti-pie/processing/value.ts";
import { floorCase } from "#specimen/floor.ts";
import { everyCase } from "#specimen/specimen.ts";
import type { Case } from "#specimen/specimen.ts";
import { boxHolds } from "#specimen/test/box.ts";

/**
 * What a case reaches that the floor's search requires: a right response, and an order posted.
 */
type Feature = "ordered" | "right";

/**
 * The work one case may do before the search reports it hung: compiling an item and grading it
 * twice takes milliseconds, so ten seconds catches only a case that stopped.
 */
const caseHang = "10 seconds";

/**
 * The oracle both searches state.
 */
const oracle = {
  kind: "second-implementation",
  name: "@qti-pie/processing's grade, alone and under validate-responses (QTI 3.0.1 §7.19.7), against the SCORE each kind computes from its settings",
} as const;

/**
 * A document's tree, numbered as processing compiles it.
 *
 * @param xml The document.
 * @returns Its root.
 */
const rootOf = (xml: string) =>
  numbered(Effect.runSync(readXml(new TextEncoder().encode(xml))).root);

/**
 * A test of one individual part whose item session control validates responses, holding the item
 * as `q`.
 */
const validatingTest = rootOf(
  `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="validating" title="Validating"><qti-test-part identifier="part" navigation-mode="linear" submission-mode="individual"><qti-item-session-control validate-responses="true"/><qti-assessment-section identifier="section" title="Section" visible="true"><qti-assessment-item-ref href="q.xml" identifier="q"/></qti-assessment-section></qti-test-part></qti-assessment-test>`,
);

/**
 * The responses a host submits for a case: each response the item declares at the value the case
 * posts, and one it leaves untouched at the attempt's start, as plate's `startingResponses` holds
 * it: an End Attempt's `false`, else the take's default, else the declared one.
 *
 * @param item The compiled item.
 * @param take Its take.
 * @param held The case.
 * @returns The responses, by identifier.
 */
const submittedOf = (item: CompiledItem, take: Take, held: Case): ReadonlyMap<string, Value> => {
  const ends = new Set(
    item.interactions
      .filter((interaction) => interaction.kind === "end-attempt")
      .map((interaction) => interaction.response),
  );

  return new Map(
    [...item.declarations.values()]
      .filter((declaration) => declaration.role === "response")
      .map((declaration) => [
        declaration.identifier,
        held.response.posted[declaration.identifier] ??
          (ends.has(declaration.identifier)
            ? single("boolean", false)
            : (take.defaults.get(declaration.identifier) ?? declaration.default)),
      ]),
  );
};

/**
 * Whether a case posts an order: an Order's or a Graphic Order's, any response at all.
 *
 * @param held The case.
 * @returns Whether it does.
 */
const postsOrder = (held: Case): boolean =>
  (held.description.interaction.kind === "order" ||
    held.description.interaction.kind === "graphic-order") &&
  Object.keys(held.response.posted).length > 0;

/**
 * Grade a case alone and under validate-responses, and hold each grade to what the case states.
 *
 * @param held The case.
 * @param c The search's handle on it.
 * @returns Nothing; fails the case where a grade differs.
 */
const gradedAsStated = (held: Case, c: SearchCase<Feature>): Effect.Effect<void> =>
  Effect.sync(() => {
    const compiled = compileItem(rootOf(held.item.xml), { sha256: "2".repeat(64) });
    const item = compiled.ok ? compiled.value : assert.fail(compiled.refusal.detail);
    const seed = processingSeed("specimen", "specimen", item.identifier);
    const taken = takeItem(item, seed, new Map(), new Map());
    const take = "failure" in taken ? assert.fail(taken.failure.kind) : taken;
    const answer = (answered: AnswerInput["answered"]) => {
      const grade = gradeAnswer({
        answered,
        context: new Map(),
        evaluations: new Map(),
        readAt: { microseconds: 2n },
        responses: { kind: "posted", values: submittedOf(item, take, held) },
        session: { duration: 1, numAttempts: 0n, prior: { kind: "none" }, seed, take },
      });

      return "result" in grade ? grade.result : assert.fail(grade.failure.kind);
    };

    const alone = answer({ item, kind: "item" });
    assert.strictEqual(alone.kind, "done", "an answer delivered alone is graded");
    if (alone.kind === "done") {
      assert.deepStrictEqual(
        alone.outcomes.get("SCORE"),
        single("float", held.response.score),
        "the answer earns the SCORE its kind states",
      );
    }

    const right = held.description.answer === "right";
    const ordered = postsOrder(held);
    if (right) {
      c.note("right");
    }
    if (ordered) {
      c.note("ordered");
    }
    if (right || ordered) {
      const test = compileTest(validatingTest, { sha256: "3".repeat(64) }, new Map([["q", item]]));
      const validated = answer({
        kind: "member",
        ref: "q",
        test: test.ok ? test.value : assert.fail(test.refusal.detail),
      });
      assert.deepStrictEqual(
        validated.kind === "refused" ? validated.admission.reasons.map(({ code }) => code) : [],
        [],
        "validate-responses admits a right response and a posted order",
      );
    }
  });

describe("processing's grade of specimen's cases", () => {
  it.effect(
    "grades every case of the floor as its kind states, and admits its right responses and posted orders under validate-responses",
    (ctx) =>
      Effect.gen(function* floorGraded() {
        yield* boxHolds(floorCase, 200);

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "every case of specimen's floor, its 200",
              caseHang,
              coverage: requiredInSpace<Feature>(["right", "ordered"]),
              generator: floorCase,
              literal: (held) => JSON.stringify(held.description),
              oracle,
              suite: "specimen/graded-floor",
            },
            gradedAsStated,
          ),
        );
      }),
  );

  it.effect(
    "grades a rotating stream of every case as its kind states, and admits its right responses and posted orders under validate-responses",
    (ctx) =>
      searched(
        ctx,
        explore(
          {
            caseHang,
            coverage: noCoverage,
            draw: drawn(everyCase),
            floor: 0,
            kept: [],
            literal: (held) => JSON.stringify(held.description),
            oracle,
            shrink: completeShrink,
            steerEvery: 16,
            suite: "specimen/graded",
          },
          gradedAsStated,
        ),
      ),
  );
});
