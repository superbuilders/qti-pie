/**
 * The responses an attempt starts from (`startingOf`) against the page it starts on, and the post a
 * page makes of them: the record an attempt starts from shows and hides feedback, and the responses
 * its start holds, which its post carries, are those of the interactions that page shows, every End
 * Attempt `false` but the one whose press ends the attempt. The case is an
 * adaptive item whose End Attempt stands in feedback the first attempt shows and its second hides,
 * and whose checklist stands in feedback the second attempt shows: QTI 3.0.1 information model
 * §5.49, feedback block: an interaction inside hidden feedback "must also be hidden. The candidate
 * must not be able to set or update the value of the associated response variables", so one inside
 * shown feedback is the candidate's to set; §5.45, End Attempt: "If the candidate invokes response
 * processing using an endAttemptInteraction then the associated response variable is set to 'true'.
 * If response processing is invoked in any other way ... then the associated response variable is
 * set to 'false'."
 *
 * And what an item session shows (`showingOf`, `reviewShowsOf`, `reviewOf`, and its solution and
 * correct responses, `solutionOf` and `correctOf`), derived from its
 * control and its state: every state of a session of a box against QTI 3.0.1's rule (information
 * model Table 7.19.1: feedback "must be shown" while attempts remain, and once the last attempt is
 * made, or an adaptive item completed, "whether or not feedback is shown is controlled by the
 * show-feedback constraint"; Table 7.19.4, the solution once closed under show-solution; Table
 * 7.19.3, no review at all once closed under allow-review false, and the solution still under
 * show-solution; the marks where feedback shows or the session closed, edullm-bd 2026-11-23),
 * written apart from the code;
 * edullm's QTI app's own review before the cutover (`feedback = open || showFeedback`, marks where
 * feedback, the solution once closed) held equal to it over every control its `direct` policy can
 * state; and a test member under no control, metis's converted tests, its feedback hidden and its
 * marks shown after its one attempt.
 *
 * @module
 */
import { noRubrics } from "@qti-pie/processing";
import { exhaust } from "@bjornpagen/testing/explore";
import { requiredInSpace } from "@bjornpagen/testing/features";
import { boolean, int } from "@bjornpagen/testing/gen";
import type { Gen } from "@bjornpagen/testing/gen";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, it } from "@effect/vitest";
import { noSupports } from "@qti-pie/afa-pnp/supports.ts";
import { readXml } from "@qti-pie/crust/read.ts";
import { acceptedItem, configure, openAdmitted } from "@qti-pie/plate";
import { parseInstance } from "@qti-pie/plate/ui/props";
import { compileItem } from "@qti-pie/processing";
import { numbered } from "@qti-pie/processing/testing.ts";
import type { ItemRecord } from "@qti-pie/plate";
import { container, isText, nullOf, single } from "@qti-pie/processing/value.ts";
import type { Text } from "@qti-pie/processing/value.ts";
import { Duration, Effect, Formatter, Option, Result } from "effect";
import { digestOf } from "#ledger/grading/programs.ts";
import {
  correctOf,
  judgedOf,
  recordAfterOf,
  reviewOf,
  savedResponsesOf,
  showingOf,
  solutionOf,
  staffCorrectOf,
  staffSolutionOf,
} from "#ledger/served-item.ts";
import type {
  Judged,
  ReviewShows,
  ServedItem,
  SessionControl,
  SessionFacts,
} from "#ledger/served-item.ts";
import { previewSeed } from "@qti-pie/plate";

/**
 * A question drawn on paper, the chemistry import's `draw` (`@edullm/chemistry-import`'s
 * questions).
 */
const drawn = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="draw" title="Draw" adaptive="true" time-dependent="false" xml:lang="en">
  <qti-response-declaration identifier="DRAWN" cardinality="single" base-type="boolean"/>
  <qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="identifier">
    <qti-correct-response><qti-value>c1</qti-value><qti-value>c2</qti-value></qti-correct-response>
  </qti-response-declaration>
  <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration>
  <qti-outcome-declaration identifier="FEEDBACK" cardinality="multiple" base-type="identifier"/>
  <qti-item-body>
    <p>Draw it on paper.</p>
    <qti-feedback-block outcome-identifier="FEEDBACK" identifier="model" show-hide="hide"><qti-content-body>
      <p><qti-end-attempt-interaction response-identifier="DRAWN" title="I've drawn it on paper"/></p>
    </qti-content-body></qti-feedback-block>
    <qti-feedback-block outcome-identifier="FEEDBACK" identifier="model" show-hide="show"><qti-content-body>
      <qti-choice-interaction response-identifier="RESPONSE" max-choices="0" min-choices="0">
        <qti-simple-choice identifier="c1">point 1</qti-simple-choice>
        <qti-simple-choice identifier="c2">point 2</qti-simple-choice>
      </qti-choice-interaction>
    </qti-content-body></qti-feedback-block>
  </qti-item-body>
  <qti-response-processing>
    <qti-response-condition>
      <qti-response-if>
        <qti-member><qti-base-value base-type="identifier">model</qti-base-value><qti-variable identifier="FEEDBACK"/></qti-member>
        <qti-response-condition><qti-response-if>
          <qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match>
          <qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value>
        </qti-response-if></qti-response-condition>
        <qti-set-outcome-value identifier="completionStatus"><qti-base-value base-type="identifier">completed</qti-base-value></qti-set-outcome-value>
      </qti-response-if>
      <qti-response-else>
        <qti-set-outcome-value identifier="FEEDBACK"><qti-multiple><qti-variable identifier="FEEDBACK"/><qti-base-value base-type="identifier">model</qti-base-value></qti-multiple></qti-set-outcome-value>
        <qti-set-outcome-value identifier="completionStatus"><qti-base-value base-type="identifier">incomplete</qti-base-value></qti-set-outcome-value>
      </qti-response-else>
    </qti-response-condition>
  </qti-response-processing>
</qti-assessment-item>`;

const instance = Result.getOrThrow(parseInstance("served"));

/**
 * The item served as an application serves it.
 */
const opened = Effect.gen(function* opened() {
  const verdict = yield* openAdmitted("items/draw.xml", new TextEncoder().encode(drawn));
  const item = Option.getOrThrow(acceptedItem(verdict));
  const configuration = yield* configure({ seed: previewSeed("1") });

  return { configuration, instance, item, stimuli: [], supports: noSupports } satisfies ServedItem;
});

/**
 * The adaptive item's session while it is open, as the database reads it before its completing
 * attempt: no limit of attempts, its completion status limiting them.
 */
const openAdaptive: SessionFacts = {
  control: { allowReview: true, maxAttempts: 1n, showFeedback: false, showSolution: false },
  session: { attempts: 0n, closed: false, during: false, left: { kind: "unlimited" } },
};

/**
 * A text the case writes, of one character or more.
 *
 * @param text The text.
 * @returns It, as processing's `Text`.
 */
const textOf = (text: string): Text =>
  isText(text) ? text : assert.fail("a case's text is empty");

/**
 * A single identifier value.
 *
 * @param value The identifier.
 * @returns The value.
 */
const identifier = (value: string) => single("identifier", textOf(value));

/**
 * The record the database starts the first attempt from, as it returns it: no response yet, the
 * outcomes at their defaults, `FEEDBACK` NULL and the item not yet attempted.
 */
const begun: ItemRecord = {
  attempt: "none",
  correct: {},
  defaults: {},
  outcomes: {
    FEEDBACK: nullOf({ base: "identifier", cardinality: "multiple" }),
    SCORE: single("float", 0),
    completionStatus: identifier("not_attempted"),
  },
  responses: {},
  templates: {},
};

/**
 * The record the database returns after the first attempt: the model's feedback shown, the item
 * incomplete.
 */
const revealed: ItemRecord = {
  ...begun,
  attempt: "submitted",
  outcomes: {
    ...begun.outcomes,
    FEEDBACK: container("multiple", "identifier", [textOf("model")]),
    completionStatus: identifier("incomplete"),
  },
};

/**
 * What the database judged of the second attempt: partial credit, the one choice given marked
 * right.
 */
const judged: Judged = {
  credit: { credit: "partial", kind: "credited" },
  marks: {
    RESPONSE: [{ copies: 1n, mark: "right", place: 0, value: identifier("c1") }],
  },
};

/**
 * The record after the second attempt, its checklist answered with one choice.
 */
const answered: ItemRecord = {
  ...revealed,
  responses: { RESPONSE: container("multiple", "identifier", [textOf("c1")]) },
};

/**
 * An item session's state as the rule reads it, the facts the database derives `closed` and
 * `during` from: the attempts made, whether the item is adaptive, and, for an adaptive item,
 * whether one of them completed it; whether its part ended; and its stage: an item stage, which
 * has no part, or a member of an individual part, whose results wait for nothing, or a member of a
 * simultaneous part while its sitting is taken, or once its last part ended, which ended every
 * part.
 */
interface Attempted {
  readonly adaptive: boolean;
  readonly attempts: bigint;
  readonly completed: boolean;
  readonly ended: boolean;
  readonly stage: "individual" | "item" | "taken" | "taking";
}

/**
 * QTI 3.0.1's rule of whether an item session is closed, written from Table 7.19.1, not the code:
 * its part's end closes it; an adaptive item closes once completed, its max-attempts ignored; any
 * other once its attempts reach a max-attempts above 0, 0 being no limit.
 *
 * @param control The session's control.
 * @param state The session's state.
 * @returns Whether it takes no further attempt.
 */
const closedByRule = (control: SessionControl, state: Attempted): boolean =>
  state.ended ||
  (state.adaptive
    ? state.completed
    : control.maxAttempts > 0n && state.attempts >= control.maxAttempts);

/**
 * The facts the database reads of a session in that state, its `left` none under no limit and for
 * an adaptive item.
 *
 * @param control The session's control.
 * @param state The session's state.
 * @returns The session's facts.
 */
const factsOf = (control: SessionControl, state: Attempted): SessionFacts => ({
  control,
  session: {
    attempts: state.attempts,
    closed: closedByRule(control, state),
    during: state.stage === "taking",
    left:
      state.adaptive || control.maxAttempts === 0n
        ? { kind: "unlimited" }
        : { kind: "limited", left: control.maxAttempts - state.attempts },
  },
});

/**
 * An item session as the box draws it: its control and its state.
 */
interface Sitting {
  readonly control: SessionControl;
  readonly state: Attempted;
}

/**
 * Draw a session of the box: a control of max-attempts 0 to 3, each show-feedback, show-solution
 * and allow-review, and its stage: an item stage, whose session no part ends, or a member of an
 * individual part, its part ended or not, each after one attempt or more, up to four, within its
 * limit (an attempt beyond a limit is never taken), adaptive or not, completed or not where
 * adaptive (only an adaptive item completes); or a member of a simultaneous part, which is never
 * adaptive and takes its one attempt at its part's end ("the candidate can take one and only one
 * attempt at each item", Table 5.159.5): while its sitting is taken with its part open, no attempt,
 * or ended, one, or once its sitting's last part ended, one.
 */
const sittings: Gen<Sitting> = (source) => {
  const maxAttempts = BigInt(source.draw(int(0, 3)));
  const allowReview = source.draw(boolean);
  const showFeedback = source.draw(boolean);
  const showSolution = source.draw(boolean);
  const stage =
    (["item", "individual", "taking", "taken"] as const)[source.draw(int(0, 3))] ?? "item";
  const simultaneous = stage === "taking" || stage === "taken";
  const ended = stage === "taken" || (stage !== "item" && source.draw(boolean));
  const attempts = simultaneous
    ? ended
      ? 1n
      : 0n
    : BigInt(source.draw(int(1, maxAttempts === 0n ? 4 : Number(maxAttempts))));
  const adaptive = !simultaneous && source.draw(boolean);
  const completed = adaptive && source.draw(boolean);

  return {
    control: { allowReview, maxAttempts, showFeedback, showSolution },
    state: { adaptive, attempts, completed, ended, stage },
  };
};

/**
 * Whether a session's solution shows, written from QTI 3.0.1's rule, not the code: once it closed,
 * where its show-solution is true (Table 7.19.4), but not for a member of a simultaneous part while
 * its sitting is taken (Table 5.159.5). The solution state is no review, so allow-review does not
 * govern it.
 *
 * @param control The session's control.
 * @param state The session's state.
 * @returns Whether its solution shows.
 */
const solutionByRule = (control: SessionControl, state: Attempted): boolean =>
  state.stage !== "taking" && closedByRule(control, state) && control.showSolution;

/**
 * What a review of a session shows, written from QTI 3.0.1's rule, not the code: its feedback while
 * the session is open, attempts remaining, and once it closed where its show-feedback is true
 * (Table 7.19.1, Table 7.19.2); its marks and verdict where its feedback shows or the session
 * closed (edullm-bd 2026-11-23); its solution once it closed, where its show-solution is true
 * (Table 7.19.4); but a member of a simultaneous part shows no feedback, marks, verdict or
 * solution, open or closed, until its sitting's last part ends: "feedback cannot be seen during the
 * test" (Table 5.159.5). A member of an individual part, its processing "subject to the
 * item-session-control settings in force", is shown as an item stage is. And no review at all
 * once the session closed under allow-review false: "the candidate can not review the
 * qti-item-body or their responses once they have submitted their last attempt" (Table 7.19.3),
 * the constraint applying "only after the end of the last attempt".
 *
 * @param control The session's control.
 * @param state The session's state.
 * @returns What its review shows, none where it serves none.
 */
const showsByRule = (control: SessionControl, state: Attempted): Option.Option<ReviewShows> => {
  const closed = closedByRule(control, state);
  if (closed && !control.allowReview) {
    return Option.none();
  }

  const taking = state.stage === "taking";
  const feedback = !taking && (!closed || control.showFeedback);

  return Option.some({
    feedback,
    marks: !taking && (feedback || closed),
    solution: solutionByRule(control, state),
  });
};

/**
 * The reviews the box reaches, by whether each shows the item's feedback and its solution; every
 * one shows marks, since a session after an attempt either is open, its feedback shown, or closed,
 * but one withheld, a member of a test still being taken, which shows no marks.
 */
type Reached =
  | "no review"
  | "no review, solution"
  | "withheld"
  | "feedback and solution"
  | "feedback, no solution"
  | "no feedback, solution"
  | "neither feedback nor solution";

/**
 * Give the review a session reaches, by whether it shows the item's feedback and its solution.
 *
 * @param shows What the review shows.
 * @returns The review reached.
 */
const reachedOf = (shows: ReviewShows): Reached => {
  if (!shows.marks) {
    return "withheld";
  }

  if (shows.feedback) {
    return shows.solution ? "feedback and solution" : "feedback, no solution";
  }

  return shows.solution ? "no feedback, solution" : "neither feedback nor solution";
};

/**
 * Give what a review's marks reveal by the rule: the solution where it shows it, else the
 * candidate's own answers where it shows marks, else none.
 *
 * @param shows What the review shows.
 * @returns What its marks reveal.
 */
const revealsByRule = (shows: ReviewShows): "none" | "own" | "solution" => {
  if (shows.solution) {
    return "solution";
  }

  return shows.marks ? "own" : "none";
};

describe("what an item session shows is derived from its control and its state", () => {
  it.effect(
    "reviewOf shows of every session of the box what QTI's rule shows: the record its feedback selects, the verdict where it shows marks, and the solution or the candidate's own answers its marks reveal",
    (ctx) =>
      Effect.gen(function* everyReview() {
        const served = yield* opened;
        const records = { after: answered, begun: revealed };
        const opening = reviewOf(served, records, judged, openAdaptive);
        if (opening.kind === "withheld") {
          assert.fail("an open session serves its review");
        }

        const { values } = opening.review;

        yield* searched(
          ctx,
          exhaust(
            {
              box: "every control of max-attempts 0 to 3, each show-feedback, show-solution and allow-review, of an item stage or an individual part's member (its part ended or not) after 1 to 4 attempts within its limit, adaptive or not, completed or not where adaptive, and of a simultaneous part's member while its sitting is taken (its part open with no attempt, or ended with its one) or once its sitting ended",
              caseHang: Duration.seconds(10),
              coverage: requiredInSpace<Reached>([
                "no review",
                "no review, solution",
                "withheld",
                "feedback and solution",
                "feedback, no solution",
                "no feedback, solution",
                "neither feedback nor solution",
              ]),
              generator: sittings,
              literal: (sitting) => Formatter.format(sitting),
              oracle: {
                kind: "specification",
                name: "QTI 3.0.1 information model Tables 7.19.1 to 7.19.4, Table 5.159.5's nothing during the test, and edullm-bd 2026-11-23's marks, by hand (closedByRule, showsByRule)",
              },
              suite: "ledger/served-item/review",
            },
            ({ control, state }, c) =>
              Effect.sync(() => {
                const facts = factsOf(control, state);
                const named = Formatter.format({ control, state });
                const solution = solutionByRule(control, state);
                const session = { ...served, ...facts };
                assert.deepStrictEqual(
                  solutionOf(session, records.after),
                  solution
                    ? { kind: "shown", value: staffSolutionOf(session, records.after) }
                    : { kind: "hidden" },
                  `${named}: the candidate's solution mode is the staff one exactly where the rule shows the solution, and none otherwise`,
                );
                assert.deepStrictEqual(
                  correctOf(session, records.after),
                  solution
                    ? { kind: "shown", value: staffCorrectOf(session, records.after) }
                    : { kind: "hidden" },
                  `${named}: the candidate's correct responses are the staff ones exactly where the rule shows the solution, and none otherwise`,
                );

                const review = reviewOf(served, records, judged, facts);
                if (Option.isNone(showsByRule(control, state))) {
                  c.note(solution ? "no review, solution" : "no review");
                  assert.strictEqual(
                    review.kind,
                    "withheld",
                    `${named}: no review once the last attempt is submitted under allow-review false`,
                  );
                  return;
                }

                const shows = Option.getOrThrow(showsByRule(control, state));
                if (review.kind === "withheld") {
                  assert.fail(`${named}: the rule shows a review, and none was served`);
                }

                const props = review.review;

                c.note(reachedOf(shows));
                assert.strictEqual(props.mode, "review", named);
                assert.deepStrictEqual(props.shows, shows, named);
                assert.deepStrictEqual(props.session, facts.session, named);
                assert.strictEqual(props.showFeedback, shows.feedback, named);
                assert.deepStrictEqual(
                  props.record,
                  shows.feedback ? records.after : Option.some(records.begun),
                  `${named}: the attempt's record where it shows feedback, else the one it began with`,
                );
                assert.deepStrictEqual(
                  props.values,
                  values,
                  `${named}: the answers shown are the attempt's under every switch`,
                );
                assert.deepStrictEqual(
                  props.graded.credit,
                  shows.marks ? Option.some("partial") : Option.none(),
                  named,
                );

                assert.deepStrictEqual(
                  showingOf(facts, records.after),
                  shows.feedback
                    ? { record: records.after, showFeedback: true }
                    : { record: Option.some(records.after), showFeedback: false },
                  `${named}: the page answered and its solution shown by the record, its feedback where the rule shows it`,
                );

                const reveals = revealsByRule(shows);

                assert.deepStrictEqual(
                  props.graded.marks,
                  reveals === "none"
                    ? Option.none()
                    : Option.some({ parts: judged.marks, reveals }),
                  `${named}: the solution where it shows it, else the candidate's own answers where it shows marks`,
                );
              }),
          ),
        );
      }),
  );
});

/**
 * The item compiled from its text, each element numbered as pantry numbers a stored document's
 * nodes (`@qti-pie/processing/testing.ts` numbered): no row of it is stored here.
 */
const compiled = Effect.gen(function* compiled() {
  const bytes = new TextEncoder().encode(drawn);
  const document = yield* readXml(bytes);
  const checked = compileItem(numbered(document.root), digestOf(bytes), noRubrics);

  return checked.ok ? checked.value : assert.fail(`the item compiles: ${checked.refusal.detail}`);
});

describe("an attempt's and a save's rows are read as the item declares them", () => {
  it.effect("the record after an attempt, its marks and a save's responses", () =>
    Effect.gen(function* readBack() {
      const item = yield* compiled;
      const chose = {
        count: 1n,
        value: { tag: "identifier", value: "c1" } as const,
        variable: "RESPONSE",
      };
      const after = yield* recordAfterOf(revealed, item, {
        completionStatus: "completed",
        multiple: [
          chose,
          {
            count: 1n,
            value: { tag: "identifier", value: "model" } as const,
            variable: "FEEDBACK",
          },
        ],
        ordered: [],
        record: [],
        single: [{ value: { tag: "float", value: 1 }, variable: "SCORE" }],
      });

      assert.deepStrictEqual(
        after,
        {
          ...revealed,
          attempt: "submitted",
          outcomes: {
            FEEDBACK: container("multiple", "identifier", [textOf("model")]),
            SCORE: single("float", 1),
            completionStatus: identifier("completed"),
          },
          responses: {
            DRAWN: nullOf({ base: "boolean", cardinality: "single" }),
            RESPONSE: container("multiple", "identifier", [textOf("c1")]),
          },
        },
        "every declared response and outcome at its row's value, one with none NULL",
      );
      assert.deepStrictEqual(
        yield* judgedOf(item, {
          credit: [{ kind: "partial" }],
          marks: [{ ...chose, copies: 1n, mark: "right", place: 0n }],
        }),
        judged,
        "the credit and each mark at its response's declared base type",
      );
      assert.deepStrictEqual(
        yield* savedResponsesOf(item, { multiple: [chose], ordered: [], record: [], single: [] }),
        { RESPONSE: container("multiple", "identifier", [textOf("c1")]) },
        "a save's responses, a NULL one no entry",
      );
    }),
  );
});
