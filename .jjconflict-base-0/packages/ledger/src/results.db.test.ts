/**
 * The result relations of an AI-graded essay on a migrated database, held to a decision table
 * written apart from the code, under a composition that registers rubric-score's grader
 * (`#ledger/test/result-level.ts`): what an attempt's response processing waits for
 * (`PendingApplication`, `AwaitingHumanEvaluation`), the operands its request is made of
 * (`ApplicationOperands`, `ApplicationMaximum`, `ApplicationDraw`), its Results Reporting status
 * (`ItemSessionStatus`), its values in force and its credit (`OutcomeInForceSingle`,
 * `AttemptCredit`), and the laws that hold a machine's reply and a person's value to the
 * application's maximum ("Reply within maximum", "Human within maximum"). An application's own
 * suite proves the rest of the result seam on its own installation (edullm's `results.db.test.ts`,
 * whose composition registers no grader, so its essays are never evaluated). It runs wherever a
 * lane names its lease (pantry's `QTI_PIE_PG_*`), on the lease's result database, where the
 * ledger's global setup generates and installs the composition (`#ledger/test/result-install.ts`),
 * and is skipped elsewhere, as every database suite is.
 *
 * Every fact is written through a program, as an application writes it: the item session with its
 * seed and the attempt's snapshot with its response, as host rows through the suite's login
 * (`facts`, every instant the insert's), history's with the grading its import carries, then
 * graded as the write that records an attempt grades it (`grade`, P4's `gradeAttemptOf` over the
 * session's sitting); each draw's evaluation through the ledger's own evaluator write
 * (`evaluationProgramsOf`'s `recordEvaluations`, a reply or a decline per call) and a person's
 * value through its own person's-value write (`evaluate`, `personValueOf`'s `recordValue` over the
 * suite's scorer), each grading and settling the attempt's sitting in the strata after it: the
 * attempt is graded in the transaction of the write after which nothing of it waits, and by no
 * earlier one, since grading's guard negates the same relations the table reads
 * (`PendingApplication`, `AwaitingHumanEvaluation`).
 *
 * The table ({@link expectedOf}) states, for each case, what QTI 3.0.1 and the owner's rules make
 * of its facts:
 *
 * - **Status** (Results Reporting, Table 2.7.7): `pendingResponseProcessing` until response
 *   processing ran, else `final`: the essay declares nothing external-scored.
 * - **Waiting** (ASI Table 5.37; review M6, route 1): an answered essay's unevaluated draws wait for
 *   their evaluation until response processing has run; its rubric group whose every draw declined
 *   waits for a person's value; a NULL response asks nothing; a processed attempt, history among
 *   them, waits for nothing.
 * - **Operands** (`rubric-score`'s contract): each draw of an answered essay the grader's run
 *   demands, with its response, its rubric group, the grader version in force and MAXSCORE's
 *   default (ASI Table 5.42); its literal draw. A history attempt carries none: nothing grades it,
 *   and history is never regraded.
 * - **Grading**: by the write after which nothing of the attempt waits, in its own transaction.
 * - **Values in force and credit**: response processing's SCORE and MAXSCORE, and the owner's credit
 *   of SCORE over MAXSCORE (proposal 2026-11-18, Decision 3).
 * - **Bounds**: a reply or a person's value past the application's maximum is refused at its write,
 *   never clamped.
 *
 * And a templated item's take (`begin`, `takeValuesOf`), held to its own table
 * ({@link takeExpectedOf}): a fresh child's session of the item under seeds drawn from the whole
 * domain of a session's seed, taken as every take takes one, records exactly what template
 * processing set (QTI 3.0.1 §2.2.1; ASI `qti-set-template-value`, `qti-set-correct-response`,
 * `qti-set-default-value`), each value by the rule that set it, and nothing declared: T at the
 * machine's own run of the session's template processing (`templateProcessingOf` over
 * `takeArgumentsOf`, as the take ran it), RESPONSE's correct response T, RESPONSE's default T where
 * T is past 5, and FEEDBACK's default NULL where T is even, a header with no value row.
 *
 * And an item session's attempts, each graded as the write that records it grades it, held to a
 * table of QTI 3.0.1's outcome rule ({@link drawExpectedOf}; info §2.2.2.3): "For Adaptive Items
 * the outcome variables retain the values that were assigned to them during the previous invocation
 * of response processing", and a non-adaptive item's start again at their defaults. The item is a
 * drawing the child makes on paper and checks against a model the item reveals once its end-attempt
 * button says it is drawn (CONTENT-FRESH's "draw" items), in the package twice, adaptive and not.
 *
 * And a sitting as a review reads it (`reviewOf`, `#ledger/attempt-rows.ts` attemptRowsOf), held to
 * its table ({@link reviewExpectedOf}): each item session of the sitting that has an attempt, at
 * its latest attempt (the Delivery level's `LatestAttempt`), with its values as they stand, the
 * completion status its response processing left, its credit and its marks; an essay waiting for
 * a person holds its response alone, a session never answered has no row, and another sitting's
 * attempt is not read.
 *
 * And a test's responses (`startTest`, `saveTestItem`, `suspendTest`, `endPart`, the test runtime's
 * own programs, over a sitting written as host rows), held to their table
 * ({@link responseExpectedOf}): a save lies inside a candidate session, so one before the sitting's
 * first, after its suspension or after its end is refused by "Inside a candidate session" (QTI
 * 3.0.1 §2.2.1); and a save in a timed one arrives, by the database's stamp, within its time and
 * the in-flight grace past it, so one arriving past the grace is refused by "Response in time",
 * unless the test allows late submission (Table 7.40.3, `allow-late-submission`), whatever the
 * browser's reading of when it was given says, a reading a day ahead of the stamp included, which
 * no law holds to it (`BrowserReading`). Every program reads back its sitting's standing,
 * which the table holds after each move. And the latest save admitted is what the end submits: a
 * save superseding an in-time one before the deadline or up to the in-flight grace past it, its
 * last microsecond included, is submitted, and one past it is refused, so the in-time one is
 * ({@link supersedeExpectedOf}). And a candidate session is charged
 * up to its last sign of presence (its start, a beacon, a presentation, a response), never a closed
 * tab's time: a pause, which carries a beacon, to the pause, a session suspended after a closed tab
 * to its last beacon, even across its deadline, and one whose last sign is past its deadline is
 * refused its suspension ({@link presenceExpectedOf}).
 *
 * And a sitting's presence windows (`beaconTest`, served on the database's clock), held to their
 * table ({@link windowExpectedOf}): a beacon within 3 s of the sitting's latest window grows it,
 * one past the grace opens a window of its own, a window overlapping another is refused by
 * Presence's key and one from its end admitted, half-open, and a question visit is credited from
 * the first beacon to the last, cut at a suspension and never charged a closed tab's tail
 * (`PresentTime`, `LastPresence`). And any run of up to twelve beacons, in order or not, across a
 * UTC midnight or not, leaves the windows, the visit's present time by day and the last beacon a
 * serial reference gives ({@link windowsOfReadings}, {@link creditByDayOf}).
 *
 * Each family whose verdict turns on time (the responses, the supersedes, the presences, the
 * windows and the beacon runs) runs over a moved clock (`#ledger/test/result-clock.ts`): its case
 * states the instant of every call, each stamp and each reading of the database's clock, so no
 * real time between its statements, however loaded the machine, moves a verdict, and no case
 * sleeps. Every other family runs the statements `grizzle generate` compiled, the ones an
 * application runs.
 *
 * And a test's item-session controls (`presentItem`, `saveTestItem`, `answerTestItem`, and
 * `finishTest`, the end with its finish), held to their rule ({@link controlsExpectedOf}) over
 * each member's own run of moves, the runs interleaved: validate-responses and max-attempts 0 are
 * delivered on an individual part's item ref alone ("only applicable when the item is in a
 * qti-test-part with individual submission mode", Table 7.19.7), never on a simultaneous part's ref
 * or a part's own control; a validated member refuses its candidate's invalid answer, and nothing
 * else is held to it (no other member's answer, no save, no presentation, not the end, §2.2.4); an
 * unlimited member takes an attempt after each (Table 7.19.1); and the end submits, unvalidated,
 * every presented member whose attempt is in progress, and none never presented (Tables 7.19.6,
 * 5.115).
 *
 * And a simultaneous part's shown members (`presentItem`, `saveTestItem`, `finishTest`), held to
 * their rule ({@link shownExpectedOf}) over every run of up to three moves: a save of a member
 * never presented is refused by "Shown before saved" and stores nothing (§2.2.1, §2.3), the end
 * submits every presented member from its latest save or at its defaults and none never presented,
 * and an attempt of a human-scored essay waits for its score (`pendingExternalScoring`, Results
 * Reporting Table 2.7.7), so its sitting is final only where the essay was never presented.
 *
 * And a shuffling section's sittings (`takeSitting`, `startFirstTest`, `resumeLastTest`,
 * `presentItem`, `suspendTest`),
 * held to the order plate's keyed digest gives ({@link shuffledOrderOf}): a section whose
 * qti-ordering shuffles presents its members in ascending HMAC-SHA-256 under its sitting's
 * decision seed over "ordering", the package and the item ref (§5.98.1, "causes the order of the
 * child elements to be randomized"), its start at the first of them, a member ahead of its turn
 * refused by "Linear in order" and one behind it by "Linear never back", a resumption at the
 * member its candidate left, and two sittings of the test under two seeds in two orders; the same
 * order among other members (a member before, two shuffling sections, one inside an unshuffled
 * section, a member after), in a nonlinear part, an individual part, and an ordering written with
 * whitespace and a comment over refs fixed false; and a shuffling section that holds a section, a
 * fixed item ref, or an ordering's extension element of any namespace is no test this runtime
 * delivers.
 *
 * And a sitting's entries (`startTest` and `resumeTest` at a named member, `startFirstTest` at its
 * first, `resumeLastTest` where its candidate left it, `suspendTest`, `saveTestItem`), every walk
 * of up to three entries of each entry test held to their rule ({@link entryExpectedOf}): an entry
 * presents the member it names, the last presented or else the first for a resumed one, any in a
 * nonlinear part, and in a linear part only one whose every member before it was presented
 * ("Linear in order"), and in an individual one the one the candidate is on at a resumption ("In
 * turn", moving on submitting only there); a name of no member enters nothing; and a save of the
 * member entered at is accepted.
 */
import * as g from "@bjornpagen/grizzle";
import * as gCompile from "@bjornpagen/grizzle/compile";
import { compareCodePoints } from "@bjornpagen/grizzle-text/text";
import type { BrokenLaws } from "@bjornpagen/grizzle";
import { Db } from "@bjornpagen/grizzle/runtime";
import { aimed, drawn as drawnBy, exhaust, explore } from "@bjornpagen/testing/explore";
import { required, requiredInSpace } from "@bjornpagen/testing/features";
import type { Gen } from "@bjornpagen/testing/gen";
import {
  array,
  boolean,
  bytes,
  constant,
  element,
  int,
  map,
  oneOf,
  option,
  shuffled,
  weighted,
} from "@bjornpagen/testing/gen";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, layer } from "@effect/vitest";
import { createHmac } from "node:crypto";
import { importRowsOf } from "@qti-pie/pantry/import/program.ts";
import { readPackage } from "@qti-pie/pantry/import/read.ts";
import {
  Array as Arr,
  Duration,
  Effect,
  FileSystem,
  Formatter,
  Layer,
  Match,
  Option,
  Order,
  Ref,
  Result,
} from "effect";
import { DeclineReason, toReplyScore } from "#ledger/evaluations.ts";
import type { SittingKey } from "#ledger/keys.ts";
import { toSittingKey } from "#ledger/keys.ts";
import { operatorTagPrefix } from "#ledger/registry/operators.ts";
import { openServedItem, reviewShowsOf, sessionFactsOf } from "#ledger/served-item.ts";
import type { ReviewShows, SessionControl } from "#ledger/served-item.ts";
import { judgedOfRows, responseParamsOf, responsesOfRows } from "#ledger/served-values.ts";
import type { AttemptRows } from "#ledger/served-values.ts";
import type { QtiSingle } from "#ledger/scalars.ts";
import { toBrowserReading } from "#ledger/sittings.ts";
import { inFlightGraceMicros, presenceGraceMicros } from "#ledger/delivery.ts";
import type { LedgerLawName } from "#ledger/laws.ts";
import { MovedSuite, movedSuiteLayer, onMovedClock } from "#ledger/test/result-clock.ts";
import { lease, SuiteLogin, suiteLayerOf } from "#ledger/test/result-suite.ts";
import { grader, ResultLevel, rubricUse } from "#ledger/test/result-level.ts";
import { framePage } from "@qti-pie/plate/ui/pci-frame";
import { Digest as DigestService } from "effect/crypto";

/**
 * How long one case of any search here may run before it is stopped and reported, the suite's one
 * guard on time: a write or a read that runs past it is hung, whatever the machine's load.
 */
const caseHang = Duration.minutes(2);

/**
 * The most cases any search of the suite runs: the beacon stream's coverage bound, above every
 * exhaustive space's size.
 */
const mostCases = 128;

const asi = "http://www.imsglobal.org/xsd/imsqtiasi_v3p0";

const rubricScore = "tag:superbuilders.school,2026:qti/custom-operator/rubric-score";

const PACKAGE = "ledger-result-proof";

const ESSAY = "items/essay.xml";

const WAVE = "items/wave.xml";

const TAKE = "items/take.xml";

const OPERATORS = "items/operators.xml";

const PATTERNS = "items/patterns.xml";

const PATTERNS_LOCATED = "items/patterns-located.xml";

const PATTERNS_TEMPLATE = "items/rptemplates/patterns.xml";

const SHORT = "items/short.xml";

const OTHER = "items/other.xml";

const UNTIMED_TEST = "untimed.xml";

const TIMED_TEST = "timed.xml";

const LATE_TEST = "late.xml";

/**
 * The extended-text items under a word minimum, each its own document: the validated, unlimited
 * member's, the unvalidated member's and the validated member's of one attempt.
 */
const ESSAY_MIN = "items/essay-min.xml";

const MEMBER_MIN = "items/member-min.xml";

const DRAFT_MIN = "items/draft-min.xml";

/**
 * The test of item-session controls: one individual, nonlinear part, its members
 * {@link MEMBER_REF}, {@link ESSAY_REF}, {@link DRAFT_REF} and {@link SAVED}.
 */
const CONTROLS_TEST = "controls.xml";

/**
 * Tests whose item-session controls this runtime does not deliver: validate-responses and
 * max-attempts 0 on a simultaneous part's item ref, and validate-responses on an individual part's
 * own control.
 */
const SIMULTANEOUS_VALIDATED_TEST = "simultaneous-validated.xml";

const SIMULTANEOUS_UNLIMITED_TEST = "simultaneous-unlimited.xml";

const PART_VALIDATED_TEST = "part-validated.xml";

/**
 * The test of inherited item-session controls ({@link showingTestXml}), its members' settings
 * stated at its part, its sections and its item refs.
 */
const SHOWING_TEST = "showing.xml";

/**
 * The test of shown members ({@link shownTestXml}): one simultaneous, nonlinear part.
 */
const SHOWN_TEST = "shown.xml";

/**
 * The tests of linear navigation ({@link linearTestXmlOf}): one linear part, individual or
 * simultaneous.
 */
const LINEAR_TEST = "linear.xml";

const LINEAR_TOGETHER_TEST = "linear-together.xml";

/**
 * The test of a shuffling section ({@link shuffledTestXml}): one linear, simultaneous part whose
 * one section's qti-ordering shuffles its six item refs ({@link shuffledMembers}).
 */
const SHUFFLED_TEST = "shuffled.xml";

/**
 * The shuffled test's members as one individual part takes them ({@link shuffledTestXml},
 * FastMath's shape): one linear, individual part whose one section shuffles the same six item
 * refs.
 */
const SHUFFLED_INDIVIDUAL_TEST = "shuffled-individual.xml";

/**
 * The tests of shuffling sections among other members ({@link mixedTestXmlOf}): one linear and one
 * nonlinear simultaneous part over {@link mixedMembers}.
 */
const SHUFFLED_MIXED_TEST = "shuffled-mixed.xml";

const SHUFFLED_FREE_TEST = "shuffled-free.xml";

/**
 * The test of a shuffle written loosely ({@link shuffledLooseTestXml}): whitespace and a comment
 * inside its ordering, and each item ref writing `fixed="false"`, QTI's default (§5.6.3).
 */
const SHUFFLED_LOOSE_TEST = "shuffled-loose.xml";

/**
 * Tests of a shuffling section this runtime does not deliver: one that holds a section, one whose
 * item ref is fixed, one whose ordering holds an extension element of another namespace, and one
 * whose ordering holds QTI's own HTML `span`, which pantry reads as its declaration, no foreign
 * element (§5.98.1, §5.98.3, docs/spec-readings.md reading `ordering-extension-slot`).
 */
const SHUFFLED_NESTED_TEST = "shuffled-nested.xml";

const SHUFFLED_FIXED_TEST = "shuffled-fixed.xml";

const SHUFFLED_EXTENDED_TEST = "shuffled-extended.xml";

const SHUFFLED_MARKUP_TEST = "shuffled-markup.xml";

/**
 * The human-scored essay's document ({@link humanXml}).
 */
const HUMAN = "items/human.xml";

/**
 * The item ref of an outcome bounds case's member at its place, and its bounded item's own
 * identifier ({@link boundedXml}).
 *
 * @param at - The member's place in its test.
 */
const boundedRefOf = (at: number) => `bounded-${String(at)}`;

/**
 * The document of an outcome bounds case's member at its place, in the case's own package.
 *
 * @param at - The member's place in its test.
 */
const boundedPathOf = (at: number) => `items/${boundedRefOf(at)}.xml`;

/**
 * One member of an outcome bounds case's test: its bounded item's SCORE `normal-minimum` and
 * `normal-maximum`, its BONUS `normal-maximum` where the item declares one, and the weight W its
 * item ref states, where it states one.
 */
type BoundedMember = Readonly<{
  minimum: number;
  maximum: number;
  bonusMaximum: Option.Option<number>;
  weight: Option.Option<number>;
}>;

/**
 * The outcome bounds test's document in each outcome bounds case's package
 * ({@link outcomeBoundsTestXmlOf}): its outcome processing reads its members' declared bounds
 * through qti-outcome-maximum and qti-outcome-minimum.
 */
const OUTCOME_BOUNDS_TEST = "outcome-bounds.xml";

/**
 * The item ref the shown test names its human-scored essay by, and that item's own identifier.
 */
const HUMAN_REF = "human";

/**
 * The item ref a test names its first member by, the one its start presents, and that item's own
 * identifier: QTI holds a ref's identifier to its item's (information model §4.1.1, pantry's "Item
 * ref identifier").
 */
const MEMBER = "member";

/**
 * The item ref a test names its second member by, and that item's own identifier, which a response
 * case enters at and then saves: a save of it after its part's end, which closed it ("Closed with
 * its part"), finds no open item session and writes nothing; and a save before the first candidate
 * session is
 * of a member never presented, which "Shown before saved" refuses too.
 */
const SAVED = "saved";

/**
 * The item ref of the controls test's first member, the one its start presents, under no control of
 * its own, and that item's own identifier.
 */
const MEMBER_REF = "member-min";

/**
 * The item ref of the controls test's essay, `max-attempts` 0 and `validate-responses` true on its
 * own item-session control, and that item's own identifier.
 */
const ESSAY_REF = "essay-min";

/**
 * The item ref of the controls test's draft, `validate-responses` true on its own item-session
 * control under QTI's default `max-attempts`, 1, and that item's own identifier.
 */
const DRAFT_REF = "draft-min";

/**
 * The draw item's document, by whether it is adaptive.
 *
 * @param adaptive - Whether the item is adaptive.
 * @returns Its path in the package.
 */
const drawPathOf = (adaptive: boolean) => (adaptive ? "items/draw-adaptive.xml" : "items/draw.xml");

/**
 * The application's draws of the essay, each its own `rubric-score` operator.
 */
const essayDraws = 2;

/**
 * The essay's MAXSCORE default, its draws' `maximum` operand.
 */
const essayMaximum = 2;

/**
 * The essay's rubric group: the `id` of its scorer rubric block, which both draws name.
 */
const RUBRIC = "RUBRIC";

const draw = (n: number) =>
  `<qti-set-outcome-value identifier="DRAW_${String(n)}"><qti-custom-operator class="rubric-score" definition="${rubricScore}"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="identifier">${RUBRIC}</qti-base-value><qti-default identifier="MAXSCORE"/><qti-base-value base-type="integer">${String(n)}</qti-base-value></qti-custom-operator></qti-set-outcome-value>`;

/**
 * The essay: an extended-text response its own rule finds empty, NULL or nothing but whitespace and
 * markup (`is-null(normalize-space(markup-text(RESPONSE)))`, the converter's), scoring SCORE 0 and
 * reaching no draw, else scored by two draws of `rubric-score`, SCORE the better reply.
 */
const essayXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="essay" title="essay" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>${String(essayMaximum)}</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="DRAW_1" cardinality="record" view="author"/><qti-outcome-declaration identifier="DRAW_2" cardinality="record" view="author"/><qti-item-body><qti-rubric-block use="${rubricUse}" view="scorer" id="${RUBRIC}"><qti-content-body><p>Award 2 for a force named with its direction.</p></qti-content-body></qti-rubric-block><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-is-null><qti-custom-operator class="normalize-space" definition="${operatorTagPrefix}normalize-space"><qti-custom-operator class="markup-text" definition="${operatorTagPrefix}markup-text"><qti-variable identifier="RESPONSE"/></qti-custom-operator></qti-custom-operator></qti-is-null><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else>${draw(1)}${draw(2)}<qti-set-outcome-value identifier="SCORE"><qti-max><qti-multiple><qti-field-value field-identifier="score"><qti-variable identifier="DRAW_1"/></qti-field-value><qti-field-value field-identifier="score"><qti-variable identifier="DRAW_2"/></qti-field-value></qti-multiple></qti-max></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing>
</qti-assessment-item>`;

/**
 * The wave: an essay whose second draw only its first draw's reply lets the processing reach, at a
 * score of 1 or more, SCORE then the second draw's score; under 1, SCORE 0 and the second draw
 * never reached. The first run demands the first draw alone; the run after its reply demands the
 * second, a later wave.
 */
const waveXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="wave" title="wave" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>${String(essayMaximum)}</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="DRAW_1" cardinality="record" view="author"/><qti-outcome-declaration identifier="DRAW_2" cardinality="record" view="author"/><qti-item-body><qti-rubric-block use="${rubricUse}" view="scorer" id="${RUBRIC}"><qti-content-body><p>Award 2 for a force named with its direction.</p></qti-content-body></qti-rubric-block><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body><qti-response-processing>${draw(1)}<qti-response-condition><qti-response-if><qti-gte><qti-field-value field-identifier="score"><qti-variable identifier="DRAW_1"/></qti-field-value><qti-base-value base-type="float">1</qti-base-value></qti-gte>${draw(2)}<qti-set-outcome-value identifier="SCORE"><qti-field-value field-identifier="score"><qti-variable identifier="DRAW_2"/></qti-field-value></qti-set-outcome-value></qti-response-if><qti-response-else><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing>
</qti-assessment-item>`;

/**
 * The templated item: a template variable T drawn from 2 to 9, which its template processing makes
 * RESPONSE's correct response, and RESPONSE's default where T is past 5; where T is even it sets
 * FEEDBACK's default to NULL. RESPONSE's declared default (5) and correct response (1), and
 * FEEDBACK's declared default, are what a take never records.
 */
const takeXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="take" title="take" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="integer"><qti-default-value><qti-value>5</qti-value></qti-default-value><qti-correct-response><qti-value>1</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"><qti-default-value><qti-value>none</qti-value></qti-default-value></qti-outcome-declaration><qti-template-declaration identifier="T" cardinality="single" base-type="integer"><qti-default-value><qti-value>1</qti-value></qti-default-value></qti-template-declaration><qti-template-processing><qti-set-template-value identifier="T"><qti-random-integer min="2" max="9"/></qti-set-template-value><qti-set-correct-response identifier="RESPONSE"><qti-variable identifier="T"/></qti-set-correct-response><qti-template-condition><qti-template-if><qti-gt><qti-variable identifier="T"/><qti-base-value base-type="integer">5</qti-base-value></qti-gt><qti-set-default-value identifier="RESPONSE"><qti-variable identifier="T"/></qti-set-default-value></qti-template-if></qti-template-condition><qti-template-condition><qti-template-if><qti-match><qti-integer-modulus><qti-variable identifier="T"/><qti-base-value base-type="integer">2</qti-base-value></qti-integer-modulus><qti-base-value base-type="integer">0</qti-base-value></qti-match><qti-set-default-value identifier="FEEDBACK"><qti-null/></qti-set-default-value></qti-template-if></qti-template-condition></qti-template-processing><qti-item-body><p><qti-printed-variable identifier="T"/></p><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body>
</qti-assessment-item>`;

/**
 * The keys the operators item scores against: an expression math-canonical reads, and a phrase
 * phrase-distance measures from.
 */
const MATH_KEY = "2x+3";

const PHRASE_KEY = "mouse";

/**
 * A `qti-custom-operator` of a registered general-purpose class (`#ledger/registry/operators.ts`)
 * over its operands' markup.
 *
 * @param operatorClass - The class.
 * @param operands - The operands' markup.
 * @returns The operator's markup.
 */
const customOperator = (operatorClass: string, operands: string) =>
  `<qti-custom-operator class="${operatorClass}" definition="${operatorTagPrefix}${operatorClass}">${operands}</qti-custom-operator>`;

/**
 * Response processing's rule that adds one point to SCORE where a condition holds.
 *
 * @param condition - The condition's markup.
 * @returns The rule's markup.
 */
const pointWhen = (condition: string) =>
  `<qti-response-condition><qti-response-if>${condition}<qti-set-outcome-value identifier="SCORE"><qti-sum><qti-variable identifier="SCORE"/><qti-base-value base-type="float">1</qti-base-value></qti-sum></qti-set-outcome-value></qti-response-if></qti-response-condition>`;

/**
 * The operators item: two text entries, each scored by a registered operator inline in its
 * response processing, a point each, of MAXSCORE 2. MATH scores where its math-canonical form
 * matches the key's; PHRASE where phrase-distance puts it at 0 from the key, which reads the
 * registry's tables in each of its roles (`RegistryBinding`), so an irregular plural counts only
 * where the table bound in its `plurals` role, the seed's `irregular-plurals`, maps it to the key's
 * word.
 */
const operatorsXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="operators" title="operators" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="MATH" cardinality="single" base-type="string"/><qti-response-declaration identifier="PHRASE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>2</qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><p><qti-text-entry-interaction response-identifier="MATH"/></p><p><qti-text-entry-interaction response-identifier="PHRASE"/></p></qti-item-body><qti-response-processing>${pointWhen(`<qti-match>${customOperator("math-canonical", '<qti-variable identifier="MATH"/><qti-base-value base-type="boolean">false</qti-base-value>')}${customOperator("math-canonical", `<qti-base-value base-type="string">${MATH_KEY}</qti-base-value><qti-base-value base-type="boolean">false</qti-base-value>`)}</qti-match>`)}${pointWhen(`<qti-lte>${customOperator("phrase-distance", `<qti-variable identifier="PHRASE"/><qti-multiple><qti-base-value base-type="string">${PHRASE_KEY}</qti-base-value></qti-multiple><qti-multiple><qti-base-value base-type="string">the</qti-base-value></qti-multiple>`)}<qti-base-value base-type="integer">0</qti-base-value></qti-lte>`)}</qti-response-processing>
</qti-assessment-item>`;

/**
 * A point to OUTCOME where RESPONSE matches a qti-pattern-match's `pattern` (QTI 3.0.1 §5.104.1:
 * "The syntax for the regular expression language is as defined in Appendix F of [XSCHEMA, 01]").
 *
 * @param outcome - The outcome the point sets.
 * @param pattern - The pattern as written.
 * @returns The rule's markup.
 */
const patternPoint = (outcome: string, pattern: string) =>
  `<qti-response-condition><qti-response-if><qti-pattern-match pattern="${pattern}"><qti-variable identifier="RESPONSE"/></qti-pattern-match><qti-set-outcome-value identifier="${outcome}"><qti-base-value base-type="float">1</qti-base-value></qti-set-outcome-value></qti-response-if></qti-response-condition>`;

/**
 * A pattern is a StringOrVariableRef (QTI 3.0.1 §9.3.4: "The type used for attributes of string
 * type that may be replaced with the value of a template or outcome variable of base type string
 * and single cardinality. If a string appears to be a reference to a template or outcome variable
 * but there is no variable with the given name it should be treated simply as string value"). The
 * patterns item: DECLARED's point by `{PAT}`, PAT a declared outcome holding `[0-9]+`, so a run
 * matches RESPONSE against PAT's value; UNDECLARED's by `{NOPE}`, which names no variable, so it
 * is the string `{NOPE}`, no Appendix F expression (a `{` opens no count), which matches nothing:
 * the condition is NULL and no point is set.
 */
const patternsXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="patterns" title="patterns" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="PAT" cardinality="single" base-type="string"><qti-default-value><qti-value>[0-9]+</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="DECLARED" cardinality="single" base-type="float"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="UNDECLARED" cardinality="single" base-type="float"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body><qti-response-processing>${patternPoint("DECLARED", "{PAT}")}${patternPoint("UNDECLARED", "{NOPE}")}</qti-response-processing>
</qti-assessment-item>`;

/**
 * The located template the located patterns item runs (QTI 3.0.1 §4.6.2, template-location): its
 * `{PAT}` names a variable of the item that runs it, which declares PAT, so a run matches RESPONSE
 * against the item's PAT (§4.6.1: the rules obtained from the template are used instead of the
 * item's own).
 */
const patternsTemplateXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-response-processing xmlns="${asi}">${patternPoint("SCORE", "{PAT}")}</qti-response-processing>`;

/**
 * The located patterns item: PAT `[a-z]+`, its response processing the located template's.
 */
const patternsLocatedXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="patterns-located" title="patterns-located" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="PAT" cardinality="single" base-type="string"><qti-default-value><qti-value>[a-z]+</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>0</qti-value></qti-default-value></qti-outcome-declaration><qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body><qti-response-processing template-location="rptemplates/patterns.xml"/>
</qti-assessment-item>`;

/**
 * The model's points, which the checklist names: the correct response, every one ticked.
 */
const drawPoints = ["c1", "c2", "c3", "c4"] as const;

/**
 * The choice the checklist offers that the model lacks.
 */
const drawOutside = "d1";

/**
 * Every choice the checklist offers, in its order: the model's points, then the one it lacks.
 */
const drawChoices = [...drawPoints, drawOutside] as const;

/**
 * The draw item's MAXSCORE default.
 */
const drawMaximum = 1;

/**
 * A `qti-set-outcome-value` of an outcome to an expression.
 */
const setOutcome = (identifier: string, expression: string) =>
  `<qti-set-outcome-value identifier="${identifier}">${expression}</qti-set-outcome-value>`;

/**
 * A `qti-base-value` of a base type.
 */
const baseValue = (base: string, value: string) =>
  `<qti-base-value base-type="${base}">${value}</qti-base-value>`;

/**
 * A `qti-variable` reading a variable.
 */
const variableOf = (identifier: string) => `<qti-variable identifier="${identifier}"/>`;

/**
 * The draw item: DRAWN, an end-attempt button the child presses once the drawing is on paper, and
 * RESPONSE, the checklist of the model's points (and one point the model lacks). Response
 * processing reveals the model (FEEDBACK gains `model`, HINT goes NULL, `incomplete`) until it is
 * revealed; once it is, SCORE is 1 iff RESPONSE matches its correct response, every point of the
 * model and no other, HINT_NULL says whether HINT is NULL, and the item is `completed`. HINT's
 * default is `start`, so a run that started HINT at its default would see it non-NULL.
 *
 * @param adaptive - Whether the item is adaptive.
 * @returns Its document.
 */
const drawXmlOf = (adaptive: boolean) => {
  const score = `<qti-response-condition><qti-response-if><qti-match>${variableOf("RESPONSE")}<qti-correct identifier="RESPONSE"/></qti-match>${setOutcome("SCORE", baseValue("float", "1"))}</qti-response-if><qti-response-else>${setOutcome("SCORE", baseValue("float", "0"))}</qti-response-else></qti-response-condition>`;
  const revealed = `<qti-member>${baseValue("identifier", "model")}${variableOf("FEEDBACK")}</qti-member>${score}${setOutcome("HINT_NULL", `<qti-is-null>${variableOf("HINT")}</qti-is-null>`)}${setOutcome("completionStatus", baseValue("identifier", "completed"))}`;
  const reveal = `${setOutcome("FEEDBACK", `<qti-multiple>${variableOf("FEEDBACK")}${baseValue("identifier", "model")}</qti-multiple>`)}${setOutcome("HINT", "<qti-null/>")}${setOutcome("completionStatus", baseValue("identifier", "incomplete"))}`;
  const choices = drawChoices
    .map((point) => `<qti-simple-choice identifier="${point}">${point}</qti-simple-choice>`)
    .join("");

  return `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${adaptive ? "draw-adaptive" : "draw"}" title="draw" adaptive="${String(adaptive)}" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="multiple" base-type="identifier"><qti-correct-response>${drawPoints.map((point) => `<qti-value>${point}</qti-value>`).join("")}</qti-correct-response></qti-response-declaration><qti-response-declaration identifier="DRAWN" cardinality="single" base-type="boolean"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>${String(drawMaximum)}</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="FEEDBACK" cardinality="multiple" base-type="identifier"/><qti-outcome-declaration identifier="HINT" cardinality="single" base-type="identifier"><qti-default-value><qti-value>start</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="HINT_NULL" cardinality="single" base-type="boolean"/><qti-item-body><p>Draw the particles on paper. <qti-end-attempt-interaction response-identifier="DRAWN" title="I have drawn it"/></p><qti-choice-interaction response-identifier="RESPONSE" max-choices="0">${choices}</qti-choice-interaction></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if>${revealed}</qti-response-if><qti-response-else>${reveal}</qti-response-else></qti-response-condition></qti-response-processing>
</qti-assessment-item>`;
};

/**
 * A text entry, which a save records and nothing here grades: each test's members.
 *
 * @param identifier - The item's identifier.
 */
const textEntryXml = (identifier: string) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body>
</qti-assessment-item>`;

/**
 * The word minimum every extended-text item of the controls test states as its `pattern-mask`, an
 * XML Schema regular expression, which matches the whole string: three words or more.
 */
const wordMinimum = String.raw`\s*\S+(\s+\S+){2,}\s*`;

/**
 * An extended-text item under {@link wordMinimum}, which nothing processes.
 *
 * @param identifier - The item's identifier.
 */
const minimumXml = (identifier: string) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-item-body><qti-extended-text-interaction response-identifier="RESPONSE" pattern-mask="${wordMinimum}"/></qti-item-body>
</qti-assessment-item>`;

/**
 * The human-scored essay: an extended-text response whose SCORE a person gives, declared
 * `external-scored` `human` ("a human must score the Item", Table 8.21), which no response
 * processing of its own sets.
 */
const humanXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${HUMAN_REF}" title="${HUMAN_REF}" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" external-scored="human"/><qti-item-body><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body>
</qti-assessment-item>`;

/**
 * A test of one part, its item refs' markup `refs`, under the part's own item-session control
 * `control`, none where it is empty.
 *
 * @param identifier - The test's identifier.
 * @param submission - The part's submission mode.
 * @param control - The part's own `qti-item-session-control`, or nothing.
 * @param refs - The section's item refs.
 */
const controlledTestXml = (
  identifier: string,
  submission: "individual" | "simultaneous",
  control: string,
  refs: string,
) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}"><qti-test-part identifier="part" navigation-mode="nonlinear" submission-mode="${submission}">${control}<qti-assessment-section identifier="section" title="section" visible="true">${refs}</qti-assessment-section></qti-test-part>
</qti-assessment-test>`;

/**
 * An item ref, under its own item-session control `control`, none where it is empty.
 *
 * @param identifier - The ref's identifier.
 * @param href - The item's document.
 * @param control - Its own `qti-item-session-control`, or nothing.
 */
const refXml = (identifier: string, href: string, control: string) =>
  control === ""
    ? `<qti-assessment-item-ref identifier="${identifier}" href="${href}"/>`
    : `<qti-assessment-item-ref identifier="${identifier}" href="${href}">${control}</qti-assessment-item-ref>`;

/**
 * The controls test's members, in order, each with its document and its own control.
 */
const controlsMembers = [
  { control: "", path: MEMBER_MIN, ref: MEMBER_REF },
  {
    control: '<qti-item-session-control max-attempts="0" validate-responses="true"/>',
    path: ESSAY_MIN,
    ref: ESSAY_REF,
  },
  {
    control: '<qti-item-session-control validate-responses="true"/>',
    path: DRAFT_MIN,
    ref: DRAFT_REF,
  },
  { control: "", path: OTHER, ref: SAVED },
] as const;

/**
 * The tests of item-session controls, each with its documents: the controls test, which this
 * runtime delivers, and three it does not.
 */
const controlTests = [
  [
    CONTROLS_TEST,
    controlledTestXml(
      "controls",
      "individual",
      "",
      controlsMembers.map(({ control, path, ref }) => refXml(ref, path, control)).join(""),
    ),
  ],
  [
    SIMULTANEOUS_VALIDATED_TEST,
    controlledTestXml(
      "simultaneous-validated",
      "simultaneous",
      "",
      refXml(ESSAY_REF, ESSAY_MIN, '<qti-item-session-control validate-responses="true"/>'),
    ),
  ],
  [
    SIMULTANEOUS_UNLIMITED_TEST,
    controlledTestXml(
      "simultaneous-unlimited",
      "simultaneous",
      "",
      refXml(ESSAY_REF, ESSAY_MIN, '<qti-item-session-control max-attempts="0"/>'),
    ),
  ],
  [
    PART_VALIDATED_TEST,
    controlledTestXml(
      "part-validated",
      "individual",
      '<qti-item-session-control validate-responses="true"/>',
      refXml(ESSAY_REF, ESSAY_MIN, ""),
    ),
  ],
] as const;

/**
 * The test of inherited item-session controls: one individual, nonlinear part, whose own control
 * states max-attempts 1 and show-solution true; in it an outer section, whose control states
 * show-feedback true, holding {@link MEMBER}, whose own control states show-feedback and
 * show-solution false, then {@link SAVED}, under no control of its own, then an inner section,
 * whose control states show-feedback false, holding {@link MEMBER_REF}, under none, and
 * {@link DRAFT_REF}, whose own states max-attempts 0. Each setting in force is the nearest scope's
 * that writes it (§7.19), so MEMBER is shown by its own, SAVED by the outer section's feedback and
 * the part's solution, MEMBER_REF by the inner section's feedback over the outer's, and DRAFT_REF
 * takes an attempt after each.
 */
const showingTestXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="showing" title="showing"><qti-test-part identifier="part" navigation-mode="nonlinear" submission-mode="individual"><qti-item-session-control max-attempts="1" show-solution="true"/><qti-assessment-section identifier="outer" title="outer" visible="true"><qti-item-session-control show-feedback="true"/>${refXml(MEMBER, SHORT, '<qti-item-session-control show-feedback="false" show-solution="false"/>')}${refXml(SAVED, OTHER, "")}<qti-assessment-section identifier="inner" title="inner" visible="true"><qti-item-session-control show-feedback="false"/>${refXml(MEMBER_REF, MEMBER_MIN, "")}${refXml(DRAFT_REF, DRAFT_MIN, '<qti-item-session-control max-attempts="0"/>')}</qti-assessment-section></qti-assessment-section></qti-test-part>
</qti-assessment-test>`;

/**
 * A test of linear navigation: one linear part of two text entries, {@link MEMBER} first, then
 * {@link SAVED}.
 *
 * @param identifier - The test's identifier.
 * @param submission - The part's submission mode.
 */
const linearTestXmlOf = (identifier: string, submission: "individual" | "simultaneous") =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}"><qti-test-part identifier="part" navigation-mode="linear" submission-mode="${submission}"><qti-assessment-section identifier="section" title="section" visible="true">${refXml(MEMBER, SHORT, "")}${refXml(SAVED, OTHER, "")}</qti-assessment-section></qti-test-part>
</qti-assessment-test>`;

/**
 * The shuffled test's members in document order, each its item ref and its item's document: every
 * item of the package that is neither adaptive nor templated, each once.
 */
const shuffledMembers = [
  { path: SHORT, ref: MEMBER },
  { path: OTHER, ref: SAVED },
  { path: MEMBER_MIN, ref: MEMBER_REF },
  { path: DRAFT_MIN, ref: DRAFT_REF },
  { path: ESSAY_MIN, ref: ESSAY_REF },
  { path: HUMAN, ref: HUMAN_REF },
] as const;

/**
 * The item resources every test over the six members depends on.
 */
const sixMembers = ["short", "other", "member-min", "draft-min", "essay-min", HUMAN_REF] as const;

/**
 * A test of one linear part of one section, holding `content`.
 *
 * @param identifier - The test's identifier.
 * @param content - The section's content.
 * @param submission - The part's submission mode.
 */
const shuffledSectionXmlOf = (
  identifier: string,
  content: string,
  submission: "individual" | "simultaneous",
) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}"><qti-test-part identifier="part" navigation-mode="linear" submission-mode="${submission}"><qti-assessment-section identifier="section" title="section" visible="true">${content}</qti-assessment-section></qti-test-part>
</qti-assessment-test>`;

const shuffledContent = `<qti-ordering shuffle="true"/>${shuffledMembers.map(({ path, ref }) => refXml(ref, path, "")).join("")}`;

const shuffledTestXml = shuffledSectionXmlOf("shuffled", shuffledContent, "simultaneous");

const shuffledIndividualTestXml = shuffledSectionXmlOf(
  "shuffled-individual",
  shuffledContent,
  "individual",
);

/**
 * The mixed tests' members in document order, each its item ref, its item's document, and `block`,
 * the shuffling section that holds it, if one does: {@link MEMBER} alone, then the section `first`
 * shuffling {@link SAVED} and {@link MEMBER_REF}, then an unshuffled section `middle` holding the
 * section `second`, which shuffles {@link DRAFT_REF} and {@link ESSAY_REF}, and then
 * {@link HUMAN_REF}.
 */
const mixedMembers = [
  { block: undefined, path: SHORT, ref: MEMBER },
  { block: "first", path: OTHER, ref: SAVED },
  { block: "first", path: MEMBER_MIN, ref: MEMBER_REF },
  { block: "second", path: DRAFT_MIN, ref: DRAFT_REF },
  { block: "second", path: ESSAY_MIN, ref: ESSAY_REF },
  { block: undefined, path: HUMAN, ref: HUMAN_REF },
] as const;

/**
 * A test of one simultaneous part over {@link mixedMembers}: a shuffling section after a member, two
 * shuffling sections one after the other, the second inside an unshuffled section, and a member
 * after them.
 *
 * @param identifier - The test's identifier.
 * @param navigation - The part's navigation mode.
 */
const mixedTestXmlOf = (identifier: string, navigation: "linear" | "nonlinear") =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}"><qti-test-part identifier="part" navigation-mode="${navigation}" submission-mode="simultaneous"><qti-assessment-section identifier="top" title="top" visible="true">${refXml(MEMBER, SHORT, "")}<qti-assessment-section identifier="first" title="first" visible="true"><qti-ordering shuffle="true"/>${refXml(SAVED, OTHER, "")}${refXml(MEMBER_REF, MEMBER_MIN, "")}</qti-assessment-section><qti-assessment-section identifier="middle" title="middle" visible="true"><qti-assessment-section identifier="second" title="second" visible="true"><qti-ordering shuffle="true"/>${refXml(DRAFT_REF, DRAFT_MIN, "")}${refXml(ESSAY_REF, ESSAY_MIN, "")}</qti-assessment-section>${refXml(HUMAN_REF, HUMAN, "")}</qti-assessment-section></qti-assessment-section></qti-test-part>
</qti-assessment-test>`;

/**
 * The loose test's members in document order.
 */
const looseMembers = [
  { block: "section", path: SHORT, ref: MEMBER },
  { block: "section", path: OTHER, ref: SAVED },
] as const;

const shuffledLooseTestXml = shuffledSectionXmlOf(
  "shuffled-loose",
  `<qti-ordering shuffle="true">
  <!-- each sitting draws its own order -->
</qti-ordering>${looseMembers.map(({ path, ref }) => `<qti-assessment-item-ref identifier="${ref}" href="${path}" fixed="false"/>`).join("")}`,
  "simultaneous",
);

const shuffledNestedTestXml = shuffledSectionXmlOf(
  "shuffled-nested",
  `<qti-ordering shuffle="true"/>${refXml(MEMBER, SHORT, "")}<qti-assessment-section identifier="inner" title="inner" visible="true">${refXml(SAVED, OTHER, "")}</qti-assessment-section>`,
  "simultaneous",
);

const shuffledFixedTestXml = shuffledSectionXmlOf(
  "shuffled-fixed",
  `<qti-ordering shuffle="true"/><qti-assessment-item-ref identifier="${MEMBER}" href="${SHORT}" fixed="true"/>${refXml(SAVED, OTHER, "")}`,
  "simultaneous",
);

const shuffledExtendedTestXml = shuffledSectionXmlOf(
  "shuffled-extended",
  `<qti-ordering shuffle="true"><by:rank xmlns:by="urn:example:ordering"/></qti-ordering>${refXml(MEMBER, SHORT, "")}${refXml(SAVED, OTHER, "")}`,
  "simultaneous",
);

const shuffledMarkupTestXml = shuffledSectionXmlOf(
  "shuffled-markup",
  `<qti-ordering shuffle="true"><span>by rank</span></qti-ordering>${refXml(MEMBER, SHORT, "")}${refXml(SAVED, OTHER, "")}`,
  "simultaneous",
);

/**
 * The test of shown members: one simultaneous, nonlinear part, {@link MEMBER} first, the one its
 * start presents, then the human-scored essay {@link HUMAN_REF}.
 */
const shownTestXml = controlledTestXml(
  "shown",
  "simultaneous",
  "",
  `${refXml(MEMBER, SHORT, "")}${refXml(HUMAN_REF, HUMAN, "")}`,
);

/**
 * A test of one individual, nonlinear part of two text entries, {@link MEMBER} and {@link SAVED},
 * under the time limits `limits` states, none where it is empty.
 *
 * @param identifier - The test's identifier.
 * @param limits - Its `qti-time-limits`, or nothing.
 */
const testXml = (identifier: string, limits: string) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}">${limits}<qti-test-part identifier="part" navigation-mode="nonlinear" submission-mode="individual"><qti-assessment-section identifier="section" title="section" visible="true"><qti-assessment-item-ref identifier="${MEMBER}" href="${SHORT}"/><qti-assessment-item-ref identifier="${SAVED}" href="${OTHER}"/></qti-assessment-section></qti-test-part>
</qti-assessment-test>`;

/**
 * A bounded item: a text entry whose SCORE declares `normal-minimum` and `normal-maximum`, and
 * whose BONUS declares `normal-maximum` where `bonusMaximum` gives one; nothing processes its
 * response.
 *
 * @param identifier - The item's identifier.
 * @param minimum - SCORE's normal-minimum.
 * @param maximum - SCORE's normal-maximum.
 * @param bonusMaximum - BONUS's normal-maximum, or none.
 */
const boundedXml = (
  identifier: string,
  minimum: number,
  maximum: number,
  bonusMaximum: Option.Option<number>,
) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-minimum="${String(minimum)}" normal-maximum="${String(maximum)}"/><qti-outcome-declaration identifier="BONUS" cardinality="single" base-type="float"${Option.match(bonusMaximum, { onNone: () => "", onSome: (bonus) => ` normal-maximum="${String(bonus)}"` })}/><qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body>
</qti-assessment-item>`;

/**
 * An outcome bounds test: one individual, nonlinear part of `members`, each the item ref
 * {@link boundedRefOf} names at its place, stating the weight W where its member states one; its
 * outcome processing sets, from its members' declared bounds, MAX_WEIGHTED the sum of SCORE's
 * maxima weighted by W, MIN_WEIGHTED the sum of SCORE's minima weighted by W, MAX the sum of
 * SCORE's maxima, and BONUS_MAX_NULL whether BONUS's maxima are NULL.
 *
 * @param members - The test's members, in order.
 */
const outcomeBoundsTestXmlOf = (members: Arr.NonEmptyReadonlyArray<BoundedMember>) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="outcome-bounds" title="outcome-bounds"><qti-outcome-declaration identifier="MAX_WEIGHTED" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MIN_WEIGHTED" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MAX" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="BONUS_MAX_NULL" cardinality="single" base-type="boolean"/><qti-test-part identifier="part" navigation-mode="nonlinear" submission-mode="individual"><qti-assessment-section identifier="section" title="section" visible="true">${members
    .map(
      (member, at) =>
        `<qti-assessment-item-ref identifier="${boundedRefOf(at)}" href="${boundedPathOf(at)}">${Option.match(
          member.weight,
          {
            onNone: () => "",
            onSome: (weight) => `<qti-weight identifier="W" value="${String(weight)}"/>`,
          },
        )}</qti-assessment-item-ref>`,
    )
    .join(
      "",
    )}</qti-assessment-section></qti-test-part><qti-outcome-processing><qti-set-outcome-value identifier="MAX_WEIGHTED"><qti-sum><qti-outcome-maximum outcome-identifier="SCORE" weight-identifier="W"/></qti-sum></qti-set-outcome-value><qti-set-outcome-value identifier="MIN_WEIGHTED"><qti-sum><qti-outcome-minimum outcome-identifier="SCORE" weight-identifier="W"/></qti-sum></qti-set-outcome-value><qti-set-outcome-value identifier="MAX"><qti-sum><qti-outcome-maximum outcome-identifier="SCORE"/></qti-sum></qti-set-outcome-value><qti-set-outcome-value identifier="BONUS_MAX_NULL"><qti-is-null><qti-outcome-maximum outcome-identifier="BONUS"/></qti-is-null></qti-set-outcome-value></qti-outcome-processing>
</qti-assessment-test>`;

/**
 * The items of the two-part tests, each a text entry its ref names it by, in document order: the
 * first part's three, the second's two. The first part's first lists an empty
 * `qti-companion-materials-info`, which names no material (reading `companion-materials-empty`),
 * and the second part's each a scientific calculator, which a host shows exactly while the served
 * item lists it (the item alone carries companion materials, `AssessmentItemDType`); the first
 * part's second, `part-u`, takes any number of attempts (its item ref's `max-attempts` 0, Table
 * 7.19.1).
 */
const partMembers = [
  {
    materials: "<qti-companion-materials-info/>",
    part: "first",
    path: "items/part-a.xml",
    ref: "part-a",
  },
  { materials: "", part: "first", path: "items/part-u.xml", ref: "part-u" },
  { materials: "", part: "first", path: "items/part-b.xml", ref: "part-b" },
  {
    materials:
      "<qti-companion-materials-info><qti-calculator><qti-calculator-type>scientific</qti-calculator-type><qti-description>A scientific calculator.</qti-description></qti-calculator></qti-companion-materials-info>",
    part: "second",
    path: "items/part-c.xml",
    ref: "part-c",
  },
  {
    materials:
      "<qti-companion-materials-info><qti-calculator><qti-calculator-type>scientific</qti-calculator-type><qti-description>A scientific calculator.</qti-description></qti-calculator></qti-companion-materials-info>",
    part: "second",
    path: "items/part-d.xml",
    ref: "part-d",
  },
] as const;

/**
 * A two-part test's member's item: a text entry, its companion materials before its body.
 *
 * @param identifier - The item's identifier, its ref's.
 * @param materials - Its `qti-companion-materials-info`, or nothing.
 */
const partItemXml = (
  identifier: string,
  materials: string,
) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/>${materials}<qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body>
</qti-assessment-item>`;

/**
 * The two-part test whose parts are both linear and individual: a Grades 6-8 gate form's shape.
 */
const PARTS_TEST = "parts.xml";

/**
 * The two-part test whose first part is nonlinear and simultaneous, its second linear and
 * individual.
 */
const PARTS_FREE_TEST = "parts-free.xml";

/**
 * The session control a gate form writes on each part: one attempt, no review, no feedback, no
 * solution, no comment, may skip, no validation.
 */
const gatePartControl =
  '<qti-item-session-control max-attempts="1" show-feedback="false" allow-review="false" show-solution="false" allow-comment="false" allow-skipping="true" validate-responses="false"/>';

/**
 * A two-part test over {@link partMembers}: each part under {@link gatePartControl}, its members in
 * one invisible section, `part-u`'s ref under `max-attempts` 0 where its part is individual.
 *
 * @param identifier - The test's identifier.
 * @param first - The first part's navigation and submission modes.
 */
const partsTestXmlOf = (
  identifier: string,
  first: readonly ["linear" | "nonlinear", "individual" | "simultaneous"],
) => {
  const partXml = (
    part: "first" | "second",
    [navigation, submission]: readonly [string, "individual" | "simultaneous"],
  ) =>
    `<qti-test-part identifier="${part}" navigation-mode="${navigation}" submission-mode="${submission}">${gatePartControl}<qti-assessment-section identifier="${part}-items" title="${identifier}" visible="false">${partMembers
      .filter((member) => member.part === part)
      .map(({ path, ref }) =>
        refXml(
          ref,
          path,
          ref === "part-u" && submission === "individual"
            ? '<qti-item-session-control max-attempts="0"/>'
            : "",
        ),
      )
      .join("")}</qti-assessment-section></qti-test-part>`;

  return `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}">${partXml("first", first)}${partXml("second", ["linear", "individual"])}</qti-assessment-test>`;
};

/**
 * The tests: untimed; timed, an hour, allowing no late submission (Table 7.40.3: "Default =
 * false"); and timed, allowing it.
 */
const tests = [
  [UNTIMED_TEST, testXml("untimed", "")],
  [TIMED_TEST, testXml("timed", '<qti-time-limits max-time="3600"/>')],
  [LATE_TEST, testXml("late", '<qti-time-limits max-time="3600" allow-late-submission="true"/>')],
] as const;

const testResource = (path: string, dependencies: readonly string[]) =>
  `<resource identifier="${path.replace(".xml", "")}" type="imsqti_test_xmlv3p0" href="${path}"><file href="${path}"/>${dependencies.map((dependency) => `<dependency identifierref="${dependency}"/>`).join("")}</resource>`;

/**
 * An item's resource, its identifier its document's name.
 *
 * @param path - The item's document.
 */
const itemResource = (path: string) =>
  `<resource identifier="${path.replace("items/", "").replace(".xml", "")}" type="imsqti_item_xmlv3p0" href="${path}"><file href="${path}"/></resource>`;

const manifest = `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${PACKAGE}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="essay" type="imsqti_item_xmlv3p0" href="${ESSAY}"><file href="${ESSAY}"/></resource><resource identifier="wave" type="imsqti_item_xmlv3p0" href="${WAVE}"><file href="${WAVE}"/></resource><resource identifier="take" type="imsqti_item_xmlv3p0" href="${TAKE}"><file href="${TAKE}"/></resource><resource identifier="operators" type="imsqti_item_xmlv3p0" href="${OPERATORS}"><file href="${OPERATORS}"/></resource><resource identifier="patterns" type="imsqti_item_xmlv3p0" href="${PATTERNS}"><file href="${PATTERNS}"/></resource><resource identifier="patterns-located" type="imsqti_item_xmlv3p0" href="${PATTERNS_LOCATED}"><file href="${PATTERNS_LOCATED}"/><dependency identifierref="patterns-template"/></resource><resource identifier="patterns-template" type="imsqti_rptemplate_xmlv3p0" href="${PATTERNS_TEMPLATE}"><file href="${PATTERNS_TEMPLATE}"/></resource><resource identifier="draw-adaptive" type="imsqti_item_xmlv3p0" href="${drawPathOf(true)}"><file href="${drawPathOf(true)}"/></resource><resource identifier="draw" type="imsqti_item_xmlv3p0" href="${drawPathOf(false)}"><file href="${drawPathOf(false)}"/></resource><resource identifier="short" type="imsqti_item_xmlv3p0" href="${SHORT}"><file href="${SHORT}"/></resource><resource identifier="other" type="imsqti_item_xmlv3p0" href="${OTHER}"><file href="${OTHER}"/></resource>${[ESSAY_MIN, MEMBER_MIN, DRAFT_MIN, HUMAN].map(itemResource).join("")}${tests.map(([path]) => testResource(path, ["short", "other"])).join("")}${controlTests.map(([path]) => testResource(path, ["essay-min", "member-min", "draft-min", "other"])).join("")}${testResource(SHOWING_TEST, ["short", "other", "member-min", "draft-min"])}${testResource(SHOWN_TEST, ["short", HUMAN_REF])}${testResource(LINEAR_TEST, ["short", "other"])}${testResource(LINEAR_TOGETHER_TEST, ["short", "other"])}${[SHUFFLED_TEST, SHUFFLED_INDIVIDUAL_TEST, SHUFFLED_MIXED_TEST, SHUFFLED_FREE_TEST].map((path) => testResource(path, sixMembers)).join("")}${[SHUFFLED_LOOSE_TEST, SHUFFLED_NESTED_TEST, SHUFFLED_FIXED_TEST, SHUFFLED_EXTENDED_TEST, SHUFFLED_MARKUP_TEST].map((path) => testResource(path, ["short", "other"])).join("")}${partMembers.map(({ path }) => itemResource(path)).join("")}${[
  PARTS_TEST,
  PARTS_FREE_TEST,
]
  .map((path) =>
    testResource(
      path,
      partMembers.map(({ ref }) => ref),
    ),
  )
  .join("")}</resources></manifest>`;

/**
 * The response every answered case gives.
 */
const RESPONSE = "A push.";

/**
 * An application's evaluation as a case gives it, the ledger's two arms: a reply of a score, or a
 * decline.
 */
type Evaluation =
  | Readonly<{ result: "replied"; score: number }>
  | Readonly<{ result: "declined"; reason: (typeof DeclineReason.handles)[number] }>;

/**
 * The score a replied draw gives within the maximum, and the value a person gives once every draw
 * declined.
 */
const replyScore = 1;

const personScore = 1.5;

/**
 * A case: a fresh child's attempt of the essay, its response or NULL, its draws' evaluations in the
 * item's order, a person's value, and whether it was imported processed (history), with no
 * evaluation.
 */
type Case = Readonly<{
  name: string;
  family: Family;
  answered: boolean;
  response: string;
  evaluations: readonly Option.Option<Evaluation>[];
  person: Option.Option<number>;
  history: boolean;
}>;

type Family = "essay" | "history" | "bounds" | "empty";

/**
 * The empty essays: whitespace alone, and markup alone, which the item's own empty-essay rule finds
 * empty, so its response processing scores them 0 and reaches no draw.
 */
const emptyResponses = ["  \n\t ", "<p> </p>"] as const;

/**
 * A reply within the maximum, or a decline for each reason.
 */
const evaluation: Gen<Evaluation> = oneOf([
  (): Evaluation => ({ result: "replied", score: replyScore }),
  map(element(DeclineReason.handles), (reason): Evaluation => ({ reason, result: "declined" })),
]);

/**
 * The essay family: a response or NULL, each draw unevaluated or evaluated (replied, or declined
 * for each reason), and a person's value or none.
 */
const essaySpace: Gen<Case> = (source) => {
  const answered = source.draw(boolean);
  const evaluations = answered
    ? Array.from({ length: essayDraws }, () => source.draw(option(evaluation)))
    : [];
  const person = answered && source.draw(boolean) ? Option.some(personScore) : Option.none();

  return {
    answered,
    evaluations,
    family: "essay",
    history: false,
    name: `essay ${String(answered)} ${Formatter.format(evaluations)} ${Formatter.format(person)}`,
    person,
    response: RESPONSE,
  };
};

/**
 * The history family: an essay imported processed, with its outcomes and no evaluation, its
 * response given or not.
 */
const historySpace: Gen<Case> = (source) => {
  const answered = source.draw(boolean);

  return {
    answered,
    evaluations: [],
    family: "history",
    history: true,
    name: `history ${String(answered)}`,
    person: Option.none(),
    response: RESPONSE,
  };
};

/**
 * The bounds family: an answered essay whose first draw replies, or whose draws both decline and a
 * person gives a value, of the maximum or half a point past it.
 */
const boundsSpace: Gen<Case> = (source) => {
  const score = essayMaximum + source.draw(int(0, 1)) / 2;
  const byPerson = source.draw(boolean);
  const declined: Option.Option<Evaluation> = Option.some({
    reason: "refused",
    result: "declined",
  });

  return {
    answered: true,
    evaluations: byPerson
      ? [declined, declined]
      : [Option.some({ result: "replied", score }), declined],
    family: "bounds",
    history: false,
    name: `bounds ${byPerson ? "person" : "reply"} ${String(score)}`,
    person: byPerson ? Option.some(score) : Option.none(),
    response: RESPONSE,
  };
};

/**
 * The empty family: an essay of whitespace or markup alone, which its response processing scores 0
 * at its submission, the run reaching no draw, so nothing is requested and nothing waits; and a
 * person's value or none, of a group that does not wait.
 */
const emptySpace: Gen<Case> = (source) => {
  const response = source.draw(element(emptyResponses));
  const person = source.draw(boolean) ? Option.some(personScore) : Option.none();

  return {
    answered: true,
    evaluations: [],
    family: "empty",
    history: false,
    name: `empty ${JSON.stringify(response)} ${Formatter.format(person)}`,
    person,
    response,
  };
};

/**
 * Every family's cases.
 */
const space: Gen<Case> = oneOf([essaySpace, historySpace, boundsSpace, emptySpace]);

/**
 * One write of a case after its attempt is recorded: a draw's evaluation, by the draw's place in
 * the item's order, or a person's value of the essay's rubric group.
 */
type Step =
  | Readonly<{ kind: "evaluation"; draw: number; evaluation: Evaluation }>
  | Readonly<{ kind: "person"; score: number }>;

/**
 * A case's writes after its attempt, in order: each evaluated draw's evaluation, then the person's
 * value.
 */
const stepsOf = (c: Case): readonly Step[] => [
  ...c.evaluations.flatMap((e, place) =>
    Option.toArray(e).map((evaluated): Step => ({
      draw: place,
      evaluation: evaluated,
      kind: "evaluation",
    })),
  ),
  ...Option.toArray(c.person).map((score): Step => ({ kind: "person", score })),
];

/**
 * What the ledger holds of an attempt after some of its case's writes: each draw's evaluation so
 * far, and the person's value, where one landed.
 */
type Held = Readonly<{
  case: Case;
  evaluated: readonly Option.Option<Evaluation>[];
  person: Option.Option<number>;
}>;

/**
 * Whether the attempt's rubric group is a person's to score: every draw evaluated and declined.
 * Such a group waits (`AwaitingHumanEvaluation`) until a person gives a value.
 */
const allDeclined = (held: Held) =>
  held.evaluated.every((e) => Option.exists(e, ({ result }) => result === "declined"));

/**
 * Whether the item's own rule finds the case's essay empty: NULL, or nothing but whitespace and
 * markup once its markup is read as text (`is-null(normalize-space(markup-text(RESPONSE)))`). Its
 * response processing then scores it 0 and reaches no draw.
 *
 * @param c - The case.
 */
const blankOf = (c: Case) => !c.answered || emptyResponses.some((empty) => empty === c.response);

/**
 * Whether the attempt's response processing waits: an essay its rule does not find empty, a draw
 * the run demanded and unevaluated, or every draw declined and no person's value; a processed
 * attempt, history's among them, waits for nothing, and an empty essay is graded at its
 * submission.
 */
const waitsOf = (held: Held) =>
  !held.case.history &&
  !blankOf(held.case) &&
  (held.evaluated.some(Option.isNone) || (allDeclined(held) && Option.isNone(held.person)));

/**
 * The rubric groups of the attempt waiting for a person's value.
 */
const awaitingOf = (held: Held): readonly string[] =>
  waitsOf(held) && allDeclined(held) && Option.isNone(held.person) ? [RUBRIC] : [];

/**
 * SCORE as grading sets it once nothing waits: 0 for an essay its rule finds empty; else `qti-max`
 * over `qti-multiple` of the draws' scores, NULL members ignored: the better reply, else the
 * person's value every declined draw of the group takes; history's 2, as imported.
 */
const scoreOf = (held: Held): Option.Option<number> => {
  if (held.case.history) {
    return Option.some(essayMaximum);
  }

  if (blankOf(held.case)) {
    return Option.some(0);
  }

  const replies = held.evaluated.flatMap((e) =>
    Option.toArray(e).flatMap((evaluated) =>
      evaluated.result === "replied" ? [evaluated.score] : [],
    ),
  );

  return Arr.isArrayNonEmpty(replies) ? Option.some(Arr.max(replies, Order.Number)) : held.person;
};

/**
 * The owner's credit kind of a SCORE over the essay's maximum: none at 0, full at the maximum,
 * partial between.
 *
 * @param score The SCORE.
 * @returns Its credit's kind.
 */
const creditKindOf = (score: number): "full" | "none" | "partial" => {
  if (score <= 0) {
    return "none";
  }

  return score >= essayMaximum ? "full" : "partial";
};

/**
 * What the oracle expects of one write: refused by a bound law, or held, `accepted` or, for a
 * person's value of a group that does not wait, `unchanged`, with the attempt's status after it and
 * its read-back of what still waits for a person.
 */
type StepExpected =
  | Readonly<{ kind: "refused"; law: "Reply within maximum" | "Human within maximum" }>
  | Readonly<{
      kind: "held";
      outcome: "accepted" | "unchanged";
      status: "pendingResponseProcessing" | "final";
      awaiting: readonly string[];
    }>;

/**
 * What the oracle expects of a case's attempt once every write held: its status, what it waits for,
 * its operands, its values in force and its credit.
 */
type FinalExpected = Readonly<{
  status: "pendingResponseProcessing" | "final";
  applications: number;
  awaiting: readonly string[];
  operands: readonly (readonly [
    response: string,
    rubric: string,
    grader: string,
    maximum: number,
  ])[];
  floats: readonly (readonly [string, number])[];
  credit: readonly (readonly [
    earned: number,
    maximum: number,
    kind: "none" | "partial" | "full",
  ])[];
}>;

/**
 * What the oracle expects of a case: each write's, up to the first one a law refuses, and the
 * attempt's once every write held.
 */
type Expected = Readonly<{
  steps: readonly StepExpected[];
  final: Option.Option<FinalExpected>;
}>;

/**
 * The status of an attempt after some of its writes.
 */
const statusOf = (held: Held) => (waitsOf(held) ? "pendingResponseProcessing" : "final");

/**
 * The oracle: what QTI 3.0.1 and the owner's rules make of a case's facts, the rule table written
 * apart from the relations it checks.
 *
 * - **Bounds** (`rubric-score`: "`score` is in [0, maximum]. A reply outside that range is a decline,
 *   never clamped"): a reply or a person's value past MAXSCORE's default is refused at its write,
 *   its law named, and nothing after it is written.
 * - **Waiting** (ASI Table 5.37; review M6, route 1): an unprocessed essay its rule does not find
 *   empty waits on each draw its run demanded and no evaluation answered, and on its rubric group
 *   when every draw declined and no person's value stands. An empty one waits for nothing: its run
 *   reaches no draw. A person's value answers only a group that waits: of any other it records
 *   nothing.
 * - **Grading** (Bjorn, 2026-11-18: "grading MUST be done in the same database transaction"): an
 *   attempt is processed by the write after which nothing of it waits, in that write's own
 *   transaction, and by no earlier one.
 * - **Operands**: each draw of an essay its rule does not find empty and the grader's run demands,
 *   its response, rubric group, grader in force and maximum; none of an empty one, never requested,
 *   and none of a history attempt, which nothing grades.
 * - **Values and credit**: grading's SCORE and MAXSCORE, SCORE 0 for an essay its rule finds empty;
 *   the credit none at 0, full at the maximum, partial between.
 */
const expectedOf = (c: Case): Expected => {
  const steps: StepExpected[] = [];
  const evaluated: Option.Option<Evaluation>[] = Array.from({ length: essayDraws }, () =>
    Option.none(),
  );
  let person = Option.none<number>();
  const heldNow = (): Held => ({ case: c, evaluated, person });

  for (const step of stepsOf(c)) {
    if (step.kind === "evaluation") {
      if (step.evaluation.result === "replied" && step.evaluation.score > essayMaximum) {
        steps.push({ kind: "refused", law: "Reply within maximum" });

        return { final: Option.none(), steps };
      }

      evaluated[step.draw] = Option.some(step.evaluation);
      steps.push({
        awaiting: awaitingOf(heldNow()),
        kind: "held",
        outcome: "accepted",
        status: statusOf(heldNow()),
      });
    } else if (awaitingOf(heldNow()).length > 0) {
      if (step.score > essayMaximum) {
        steps.push({ kind: "refused", law: "Human within maximum" });

        return { final: Option.none(), steps };
      }

      person = Option.some(step.score);
      steps.push({ awaiting: [], kind: "held", outcome: "accepted", status: statusOf(heldNow()) });
    } else {
      steps.push({
        awaiting: awaitingOf(heldNow()),
        kind: "held",
        outcome: "unchanged",
        status: statusOf(heldNow()),
      });
    }
  }

  const held = heldNow();
  const unprocessed = waitsOf(held);
  const score = scoreOf(held);

  return {
    final: Option.some({
      applications: unprocessed ? evaluated.filter(Option.isNone).length : 0,
      awaiting: awaitingOf(held),
      credit: unprocessed
        ? []
        : Option.toArray(score).map((value) => [value, essayMaximum, creditKindOf(value)] as const),
      floats: unprocessed
        ? []
        : [
            ["MAXSCORE", essayMaximum],
            ...Option.toArray(score).map((value) => ["SCORE", value] as const),
          ],
      operands:
        blankOf(c) || c.history
          ? []
          : Array.from(
              { length: essayDraws },
              () => [c.response, RUBRIC, grader.version, essayMaximum] as const,
            ),
      status: unprocessed ? "pendingResponseProcessing" : "final",
    }),
    steps,
  };
};

/**
 * The situations the space must reach, each a branch of the rule the oracle states.
 */
const situations = [
  "family:essay",
  "family:history",
  "family:bounds",
  "family:empty",
  "status:pendingResponseProcessing",
  "status:final",
  "waiting for an evaluation",
  "waiting for a person",
  "pending after an evaluation",
  "graded by its last evaluation",
  "graded by a person's value",
  "a value of a group that does not wait",
  "credit:none",
  "credit:partial",
  "credit:full",
  "refused:Reply within maximum",
  "refused:Human within maximum",
  "held at the maximum",
  "an empty essay scored 0 at its submission, never requested",
] as const;

type Situation = (typeof situations)[number];

/**
 * The situations a case reaches, read off what the oracle expects of it.
 */
const situationsOf = (c: Case, expected: Expected): readonly Situation[] => {
  const steps = stepsOf(c);
  const reached = expected.steps.flatMap((want, k): readonly Situation[] => {
    if (want.kind === "refused") {
      return [`refused:${want.law}`];
    }

    const step = steps[k];
    const graded = want.status === "final";
    if (step?.kind === "person") {
      if (want.outcome === "unchanged") {
        return ["a value of a group that does not wait"];
      }

      return graded ? ["graded by a person's value"] : [];
    }

    return [graded ? "graded by its last evaluation" : "pending after an evaluation"];
  });

  return [
    `family:${c.family}`,
    ...reached,
    ...Option.toArray(expected.final).flatMap((want): readonly Situation[] => [
      `status:${want.status}`,
      ...(want.applications > 0 ? ["waiting for an evaluation" as const] : []),
      ...(want.awaiting.length > 0 ? ["waiting for a person" as const] : []),
      ...want.credit.map((credit): Situation => `credit:${credit[2]}`),
      ...(c.family === "bounds" ? ["held at the maximum" as const] : []),
      ...(c.family === "empty" &&
      want.status === "final" &&
      want.operands.length === 0 &&
      want.applications === 0
        ? ["an empty essay scored 0 at its submission, never requested" as const]
        : []),
    ]),
  ];
};

/**
 * How an attempt of the draw item ends: by DRAWN, the end-attempt button the child presses once the
 * drawing is on paper, or by a submission of the checklist, with the choices it ticked either way,
 * each of the checklist's choices ticked or not, in the checklist's order. Response processing
 * reads RESPONSE alone; DRAWN is recorded and decides nothing.
 */
type DrawEnding = Readonly<{ drawn: boolean; ticked: readonly string[] }>;

/**
 * True five draws in six, shrinking toward true.
 */
const likely: Gen<boolean> = weighted([
  [5, constant(true)],
  [1, constant(false)],
]);

/**
 * An attempt's ending: DRAWN pressed or not, and each choice of the checklist ticked or not, a
 * point of the model five draws in six and the choice it lacks one draw in six, so every subset of
 * the checklist is drawn, and the model's points exactly about two draws in five.
 */
const drawEndingOf: Gen<DrawEnding> = (source) => ({
  drawn: source.draw(boolean),
  ticked: drawChoices.filter((choice) =>
    choice === drawOutside ? !source.draw(likely) : source.draw(likely),
  ),
});

/**
 * An ending's name: how the attempt ended, and the choices it ticked.
 *
 * @param ending - The ending.
 */
const drawEndingName = (ending: DrawEnding) =>
  `${ending.drawn ? "drawn" : "submitted"} {${ending.ticked.join(", ")}}`;

/**
 * The attempts of one draw case's item session.
 */
const drawAttempts = 3;

/**
 * A draw case: a fresh child's item session of the draw item, adaptive or not, and how each of its
 * attempts ends, each graded before the next is recorded.
 */
type DrawCase = Readonly<{ name: string; adaptive: boolean; endings: readonly DrawEnding[] }>;

/**
 * The adaptive family: either item, and any ending of each of its attempts.
 */
const drawSpace: Gen<DrawCase> = (source) => {
  const adaptive = source.draw(boolean);
  const ended = Array.from({ length: drawAttempts }, () => source.draw(drawEndingOf));

  return {
    adaptive,
    endings: ended,
    name: `draw ${adaptive ? "adaptive" : "non-adaptive"}: ${ended.map(drawEndingName).join(", then ")}`,
  };
};

/**
 * The draw item's outcomes after an attempt, each the list of its values (NULL none), and the
 * completion status its response processing left.
 */
type DrawOutcomes = Readonly<{
  feedback: readonly string[];
  hint: readonly string[];
  hintNull: readonly boolean[];
  maxScore: readonly number[];
  score: readonly number[];
  status: "completed" | "incomplete";
}>;

/**
 * The outcomes an attempt's response processing starts from where it starts at their defaults (ASI
 * Table 4.5): SCORE 0, a numeric outcome with no default; MAXSCORE and HINT their defaults;
 * FEEDBACK and HINT_NULL NULL.
 */
const drawDefaults = {
  feedback: [],
  hint: ["start"],
  hintNull: [],
  maxScore: [drawMaximum],
  score: [0],
} as const satisfies Omit<DrawOutcomes, "status">;

/**
 * Whether the choices an attempt ticked match RESPONSE's correct response, the model's points, as
 * `qti-match` compares two multiple containers (the information model's Table 6.9.21): as
 * multisets, the same values each as often, in any order. No choice is ticked twice, so the ticked
 * choices match exactly where they are the model's points, every one and no other; a response with
 * nothing ticked is NULL, whose match is NULL, so its condition does not hold.
 *
 * @param ticked - The choices ticked.
 */
const matchesModel = (ticked: readonly string[]) =>
  ticked.length === drawPoints.length && drawPoints.every((point) => ticked.includes(point));

/**
 * The oracle of the adaptive family: each attempt's outcomes after its response processing. An
 * attempt starts from its outcomes' defaults where it is the session's first or its item is not
 * adaptive, and from the outcomes the previous attempt left, a NULL one NULL, where the item is
 * adaptive (info §2.2.2.3). Then until FEEDBACK holds `model`, the model is revealed: FEEDBACK
 * gains it, HINT goes NULL, `incomplete`; once it does, SCORE is 1 where RESPONSE matches its
 * correct response ({@link matchesModel}) and 0 where it does not, HINT_NULL says whether HINT is
 * NULL, `completed`. DRAWN, which no rule reads, changes nothing.
 */
const drawExpectedOf = (c: DrawCase): readonly DrawOutcomes[] => {
  const after: DrawOutcomes[] = [];
  for (const ending of c.endings) {
    const start: Omit<DrawOutcomes, "status"> = c.adaptive
      ? Option.getOrElse(Arr.last(after), () => drawDefaults)
      : drawDefaults;
    after.push(
      start.feedback.includes("model")
        ? {
            ...start,
            hintNull: [start.hint.length === 0],
            score: [matchesModel(ending.ticked) ? 1 : 0],
            status: "completed",
          }
        : { ...start, feedback: [...start.feedback, "model"], hint: [], status: "incomplete" },
    );
  }

  return after;
};

/**
 * The situations the adaptive family must reach, each a branch of the rule its oracle states.
 */
const drawSituations = [
  "adaptive",
  "non-adaptive",
  "revealed on the first attempt",
  "completed after the reveal",
  "full credit after the reveal",
  "no credit after the reveal",
  "no credit for the model's points ticked with the choice it lacks",
  "a NULL outcome with a default kept NULL",
  "kept after a completed attempt",
  "a non-adaptive item starts over",
] as const;

type DrawSituation = (typeof drawSituations)[number];

/**
 * The situations a draw case reaches, read off the case and what its oracle expects.
 */
const drawSituationsOf = (
  c: DrawCase,
  expected: readonly DrawOutcomes[],
): readonly DrawSituation[] => [
  c.adaptive ? "adaptive" : "non-adaptive",
  ...expected.flatMap((want, k): readonly DrawSituation[] => {
    const previous = expected[k - 1];
    if (previous === undefined) {
      return ["revealed on the first attempt"];
    }

    if (want.status === "incomplete") {
      return ["a non-adaptive item starts over"];
    }

    const { ticked } = Option.getOrThrow(Arr.get(c.endings, k));

    return [
      "completed after the reveal",
      want.score[0] === 1 ? "full credit after the reveal" : "no credit after the reveal",
      ...(ticked.includes(drawOutside) && drawPoints.every((point) => ticked.includes(point))
        ? ["no credit for the model's points ticked with the choice it lacks" as const]
        : []),
      ...(want.hintNull[0] === true ? ["a NULL outcome with a default kept NULL" as const] : []),
      ...(previous.status === "completed" ? ["kept after a completed attempt" as const] : []),
    ];
  }),
];

/**
 * Every file of the one package beside its folders, by path, with its text: its manifest, the
 * essay, the wave's and the templated item, the operators item, the patterns items and their
 * template, the draw item adaptive and not, the text entries and the controls test's members, the
 * human-scored essay, and every test.
 */
const packageFiles: readonly (readonly [string, string])[] = [
  ["imsmanifest.xml", manifest],
  [ESSAY, essayXml],
  [WAVE, waveXml],
  [TAKE, takeXml],
  [OPERATORS, operatorsXml],
  [PATTERNS, patternsXml],
  [PATTERNS_LOCATED, patternsLocatedXml],
  [PATTERNS_TEMPLATE, patternsTemplateXml],
  [drawPathOf(true), drawXmlOf(true)],
  [drawPathOf(false), drawXmlOf(false)],
  [SHORT, textEntryXml(MEMBER)],
  [OTHER, textEntryXml(SAVED)],
  ...controlsMembers
    .filter((member) => member.path !== OTHER)
    .map(({ path, ref }) => [path, minimumXml(ref)] as const),
  [HUMAN, humanXml],
  ...tests,
  ...controlTests,
  [SHOWING_TEST, showingTestXml],
  [SHOWN_TEST, shownTestXml],
  [LINEAR_TEST, linearTestXmlOf("linear", "individual")],
  [LINEAR_TOGETHER_TEST, linearTestXmlOf("linear-together", "simultaneous")],
  [SHUFFLED_TEST, shuffledTestXml],
  [SHUFFLED_INDIVIDUAL_TEST, shuffledIndividualTestXml],
  [SHUFFLED_MIXED_TEST, mixedTestXmlOf("shuffled-mixed", "linear")],
  [SHUFFLED_FREE_TEST, mixedTestXmlOf("shuffled-free", "nonlinear")],
  [SHUFFLED_LOOSE_TEST, shuffledLooseTestXml],
  [SHUFFLED_NESTED_TEST, shuffledNestedTestXml],
  [SHUFFLED_FIXED_TEST, shuffledFixedTestXml],
  [SHUFFLED_EXTENDED_TEST, shuffledExtendedTestXml],
  [SHUFFLED_MARKUP_TEST, shuffledMarkupTestXml],
  ...partMembers.map(({ materials, path, ref }) => [path, partItemXml(ref, materials)] as const),
  [PARTS_TEST, partsTestXmlOf("parts", ["linear", "individual"])],
  [PARTS_FREE_TEST, partsTestXmlOf("parts-free", ["nonlinear", "simultaneous"])],
];

/**
 * Write a package's files into its folder, whose subfolders exist.
 *
 * @param dir - The package's folder.
 * @param files - Its files, by path, with their texts.
 */
const writeFiles = Effect.fn("results.package.write")(function* writeFiles(
  dir: string,
  files: readonly (readonly [string, string])[],
) {
  const fs = yield* FileSystem.FileSystem;
  for (const [file, text] of files) {
    yield* fs.writeFileString(`${dir}/${file}`, text);
  }
});

/**
 * The one package, the essay, the templated item, the operators item, the draw item adaptive and
 * not, the tests of the text entries, the tests of item-session controls with their items, and the
 * test of shown members with its human-scored essay, published through the suite's login.
 */
const published = Effect.gen(function* publish() {
  const { suite } = yield* SuiteLogin;
  const fs = yield* FileSystem.FileSystem;
  const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${PACKAGE}-` });
  yield* fs.makeDirectory(`${dir}/items/rptemplates`, { recursive: true });
  yield* writeFiles(dir, packageFiles);

  const read = yield* readPackage(dir, PACKAGE);
  const rows = yield* importRowsOf(read);
  const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
  const outcome = yield* db.workload.publish.once({
    facts: { insert: rows.insert },
    params: { package: rows.package },
  });
  assert.include(["accepted", "unchanged"], outcome._tag, `${PACKAGE}: published`);
});

/**
 * Grizzle's decoder of a write's facts, the one admission of the host rows a case writes: a row it
 * refuses is the suite's defect.
 */
const decoder = Result.getOrThrow(gCompile.factsDecoder(ResultLevel));

/**
 * A relation's host rows as the write takes them, as grizzle's decoder admits them.
 */
const rowsOf = <K extends Parameters<typeof decoder.decode>[0]>(
  relation: K,
  rows: readonly unknown[],
) => Result.getOrThrow(decoder.decode(relation, rows));

/**
 * A seed an item session draws under (`SessionSeed`), named by a text: a seed is a SHA-256, 32 raw
 * bytes, as the take computes one, so the suite's seeds are the digests of their names' UTF-8
 * bytes.
 *
 * @param name - The seed's name.
 */
const seedOf = (name: string) => g.Sha256.ofBytes(new TextEncoder().encode(name));

/**
 * The seed every case's item session draws under, which nothing the table reads depends on.
 */
const SEED = seedOf("result-suite");

/**
 * The control an item stage of the suite is delivered under where its case states none: edullm's
 * `direct` policy's, one attempt, its feedback once closed, no solution and no validation.
 */
const directControl = {
  maxAttempts: 1n,
  showFeedback: true,
  showSolution: false,
  validateResponses: false,
} as const;

/**
 * The decision seed of every sitting the suite takes through the test runtime's take, from which
 * its members' processing seeds derive (the machine's `processing_seed`).
 */
const DECISION = "7d3c2a4e-58b1-4f6a-9c0d-2b8e5f1a6c34";

/**
 * The scorer of a person's value, the suite's own.
 */
const SCORER = "user_ledgerscorer";

/**
 * A request's SHA-256, one per evaluation of a case: the digest of the operator's place, 32 raw
 * bytes.
 */
const requestOf = (operator: bigint) =>
  g.Sha256.ofBytes(new TextEncoder().encode(String(operator)));

/**
 * The laws a refusal names. The suite's login is over the composition's top level, so every law its
 * writes can break is of its own levels, named in `laws` (`every`, `first` or `some`), a key's or a
 * check's over a stored relation at COMMIT among them (grizzle 380c1a7d6); a refusal by a level
 * above it cannot arise, and fails the case.
 *
 * @param refused The refusal.
 * @returns The laws it names.
 */
const refusedLawsOf = (refused: g.BrokenLaws) =>
  refused.kind === "above"
    ? assert.fail(`a refusal by a level above the suite's: ${Formatter.format(refused)}`)
    : refused.laws;

/**
 * Whether a refusal names one of the ledger's laws, each by the name its catalog gives it
 * (`#ledger/laws.ts`).
 *
 * @param refused The refusal.
 * @param names The laws' names.
 * @returns Whether the refusal names one of them.
 */
const refusedBy = (refused: BrokenLaws, names: readonly LedgerLawName[]) =>
  refusedLawsOf(refused).some(({ law }) => names.some((name) => law.entry.name === name));

/**
 * The order of a read of values in force whose key grizzle proves is its whole heading, `(value,
 * variable)` under its session: by value in its type's order, then by variable in code point
 * order, a text's order in the database (grizzle's canonical order, ORDERKEY). Each value in
 * force is a union of two rules (a snapshot's value, an assertion's), so no narrower key is proved.
 *
 * @param value - The values' order.
 * @param valueOf - A row's value.
 * @returns The rows' order.
 */
const valueThenVariable = <R extends readonly [string, ...(readonly unknown[])], V>(
  value: Order.Order<V>,
  valueOf: (row: R) => V,
): Order.Order<R> =>
  Order.combine(
    Order.mapInput(value, valueOf),
    Order.mapInput(Order.make(compareCodePoints), (row: R) => row[0]),
  );

/**
 * A table's float outcomes, `[variable, value]`, restated in the order floatsOf delivers them, by
 * value and then variable ({@link valueThenVariable}).
 *
 * @param floats - Each outcome's variable and value.
 * @returns Them in the read's order.
 */
const inFloatsOrder = (floats: readonly (readonly [string, number])[]) =>
  Arr.sort(
    floats,
    valueThenVariable(Order.Number, ([, value]: readonly [string, number]) => value),
  );

/**
 * A read's float singles, each `[variable, value]`: its rows whose cell is a float's, the outcomes
 * the tables state as numbers.
 *
 * @param rows - The read's rows, each a variable and its cell.
 * @returns Each float's variable and value.
 */
const floatsOf = (rows: Iterable<Readonly<{ value: QtiSingle; variable: string }>>) =>
  Arr.fromIterable(rows).flatMap((row) =>
    row.value.tag === "float" ? [[row.variable, row.value.value] as const] : [],
  );

/**
 * A read's string singles, each row with its text for its cell: its rows whose cell is a string's.
 *
 * @param rows - The read's rows.
 * @returns The string rows, each holding its text.
 */
const stringsOf = <R extends Readonly<{ value: QtiSingle }>>(rows: Iterable<R>) =>
  Arr.fromIterable(rows).flatMap((row) =>
    row.value.tag === "string" ? [{ ...row, value: row.value.value }] : [],
  );

/**
 * A cell's value as the tables state it: an arm of one `value` field its value, any other arm the
 * cell itself.
 *
 * @param cell - The cell.
 * @returns Its value.
 */
const plainOf = (cell: QtiSingle): QtiSingle | Extract<QtiSingle, { value: unknown }>["value"] =>
  "value" in cell ? cell.value : cell;

/**
 * A cell's value as text, the tables' spelling of it: an arm of one `value` field its value's
 * text, a pair or a directed pair its two identifiers, a point its two coordinates and a file its
 * name, each apart by a space.
 *
 * @param cell - The cell.
 * @returns Its text.
 */
const cellTextOf = (cell: QtiSingle): string =>
  Match.value(cell).pipe(
    Match.discriminatorsExhaustive("tag")({
      boolean: ({ value }) => String(value),
      directedPair: ({ source, target }) => `${source} ${target}`,
      duration: ({ value }) => String(value),
      float: ({ value }) => String(value),
      identifier: ({ value }) => value,
      integer: ({ value }) => String(value),
      pair: ({ greatest, least }) => `${least} ${greatest}`,
      point: ({ x, y }) => `${x} ${y}`,
      string: ({ value }) => value,
      uri: ({ value }) => value,
    }),
  );

/**
 * One run of a case: a fresh child's item session of the essay and its attempt with its response,
 * history's with its imported grading, graded as the write that records it grades it (`grade`);
 * then each of its writes in turn, a draw's evaluation through the ledger's evaluation writes or a
 * person's value, each grading the attempt in its own transaction, held to the table after each:
 * its outcome, what it reads back as still waiting, and the attempt's status, which only the write
 * after which nothing waits makes final; then every reading held to the table.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdCase = (c: Case, child: string, note: (situation: Situation) => void) =>
  Effect.gen(function* hold() {
    const expected = expectedOf(c);
    for (const situation of situationsOf(c, expected)) {
      note(situation);
    }

    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const key = { child, n: 0n, package: PACKAGE, path: ESSAY };
    const stage = toSittingKey(1n);
    yield* db.workload.begin.once({
      facts: {
        insert: {
          StageControl: rowsOf("StageControl", [{ child, stage, ...directControl }]),
        },
      },
      params: { child, package: PACKAGE, path: ESSAY, seed: SEED, stage },
    });
    yield* db.workload.facts.once({
      facts: {
        insert: {
          ProcessedAttempt: rowsOf(
            "ProcessedAttempt",
            c.history ? [{ ...key, completionStatus: "completed" }] : [],
          ),
          ResponseSnapshot: rowsOf("ResponseSnapshot", [{ ...key, kind: "attempt" }]),
          SnapshotMultiple: rowsOf("SnapshotMultiple", []),
          SnapshotSingle: rowsOf("SnapshotSingle", [
            ...(c.history
              ? [
                  { ...key, value: { tag: "float", value: essayMaximum }, variable: "SCORE" },
                  { ...key, value: { tag: "float", value: essayMaximum }, variable: "MAXSCORE" },
                ]
              : []),
            ...(c.answered
              ? [{ ...key, value: { tag: "string", value: c.response }, variable: "RESPONSE" }]
              : []),
          ]),
        },
      },
      params: {},
    });
    if (!c.history) {
      yield* db.workload.grade.once({ facts: {}, params: key });
    }

    const atChild = { facts: {}, params: { child } };
    const recordedRows = yield* db.workload.statusesOf.once(atChild);
    const statusesBefore = Arr.fromIterable(recordedRows);
    const { at } = Option.getOrThrow(Arr.head(statusesBefore));
    const waitingRows = yield* db.workload.applicationsOf.once(atChild);
    const maximaRows = yield* db.workload.maximaOf.once(atChild);
    const maxima = Arr.fromIterable(maximaRows);
    const essayDrawRows = yield* db.workload.drawsOf.once({
      facts: {},
      params: { package: PACKAGE },
    });
    const operators = Arr.dedupe(
      Arr.fromIterable(essayDrawRows)
        .filter((row) => row.path === ESSAY)
        .map((row) => row.operator),
    );
    assert.strictEqual(
      Arr.fromIterable(waitingRows).length,
      !blankOf(c) && !c.history ? essayDraws : 0,
      `${c.name}: PendingApplication once the attempt is graded at its submission, none of an empty essay's or history's`,
    );

    const attempt = { at, child, n: 0n, package: PACKAGE, path: ESSAY };
    const steps = stepsOf(c);
    for (const [k, want] of expected.steps.entries()) {
      const step = Option.getOrThrow(Arr.get(steps, k));
      const label = `${c.name}, write ${String(k + 1)}`;
      const call =
        step.kind === "person"
          ? db.workload.evaluate.once({
              facts: {},
              params: { ...attempt, rubric: RUBRIC, score: step.score, scorer: SCORER },
            })
          : (() => {
              const operator = Option.getOrThrow(Arr.get(operators, step.draw));
              const application = {
                ...attempt,
                grader: grader.version,
                operator,
                request: requestOf(operator),
              };

              return db.workload.recordEvaluations.once({
                facts: {},
                params:
                  step.evaluation.result === "replied"
                    ? {
                        declines: [],
                        feedbacks: [],
                        replies: [
                          {
                            ...application,
                            score: toReplyScore(step.evaluation.score),
                          },
                        ],
                      }
                    : {
                        declines: [{ ...application, reason: step.evaluation.reason }],
                        feedbacks: [],
                        replies: [],
                      },
              });
            })();
      const written = yield* Effect.result(call);
      if (want.kind === "refused") {
        assert.isTrue(
          Result.isFailure(written) &&
            written.failure.kind === "refused" &&
            refusedBy(written.failure.refused, [want.law]),
          `${label}: refused by ${want.law}, got ${Formatter.format(written)}`,
        );

        return;
      }

      const outcome = Result.getOrThrow(written);
      const statusRows = yield* db.workload.statusesOf.once(atChild);
      assert.deepStrictEqual<unknown>(
        {
          awaiting: outcome.reads.awaiting.map((row) => row.rubric),
          outcome: outcome._tag,
          status: Arr.fromIterable(statusRows).map((row) => row.status),
        },
        { awaiting: want.awaiting, outcome: want.outcome, status: [want.status] },
        `${label}: its outcome, its read-back of what still waits, and the attempt's status after it`,
      );
    }

    const want = Option.getOrThrow(expected.final);
    const statusRows = yield* db.workload.statusesOf.once(atChild);
    const applicationRows = yield* db.workload.applicationsOf.once(atChild);
    const awaitingRows = yield* db.workload.awaitingOf.once(atChild);
    const operandRows = yield* db.workload.operandsOf.once(atChild);
    const floatRows = yield* db.workload.inForceSinglesOf.once(atChild);
    const creditRows = yield* db.workload.creditsOf.once({ facts: {}, params: key });
    const drawRows = yield* db.workload.drawsOf.once({ facts: {}, params: { package: PACKAGE } });
    const maximumOf = (operator: bigint) =>
      maxima.filter((row) => row.operator === operator).map((row) => row.maximum);
    assert.deepStrictEqual<unknown>(
      Arr.fromIterable(statusRows).map((row) => [row.status, row.stage]),
      [[want.status, stage]],
      `${c.name}: ItemSessionStatus, one row, with its stage`,
    );
    assert.strictEqual(
      Arr.fromIterable(applicationRows).length,
      want.applications,
      `${c.name}: PendingApplication`,
    );
    assert.deepStrictEqual<unknown>(
      Arr.fromIterable(awaitingRows).map((row) => row.rubric),
      want.awaiting,
      `${c.name}: AwaitingHumanEvaluation`,
    );
    assert.deepStrictEqual<unknown>(
      Arr.fromIterable(operandRows).map((row) => [
        row.response,
        row.rubric,
        row.grader,
        ...maximumOf(row.operator),
      ]),
      want.operands,
      `${c.name}: ApplicationOperands and ApplicationMaximum`,
    );
    assert.deepStrictEqual<unknown>(
      Arr.fromIterable(drawRows)
        .filter((row) => row.path === ESSAY)
        .map((row) => row.draw),
      ["1", "2"],
      `${c.name}: ApplicationDraw, the essay's two literal draws`,
    );
    assert.deepStrictEqual<unknown>(
      floatsOf(floatRows),
      inFloatsOrder(want.floats),
      `${c.name}: floats in force`,
    );
    assert.deepStrictEqual<unknown>(
      Arr.fromIterable(creditRows).map((row) => [row.earned, row.maximum, row.kind]),
      want.credit,
      `${c.name}: AttemptCredit`,
    );
  });

/**
 * A take's case: a fresh child's session of the templated item under one seed (`SessionSeed`),
 * whose T is whatever the machine's template processing draws under it, named by the seed's hex.
 */
type TakeCase = Readonly<{ name: string; seed: Sha256 }>;

/**
 * The bytes a SHA-256 holds, and so a seed (`SessionSeed`, `seedOf`).
 */
const seedBytes = 32;

/**
 * A take's case under any seed of the domain: the digest of 32 drawn bytes, so every seed a
 * session can draw under is equally likely, and the machine's run, not the suite, picks T.
 */
const takeSpace: Gen<TakeCase> = map(
  bytes({ max: seedBytes, min: seedBytes }),
  (drawn): TakeCase => {
    const seed = Sha256.ofBytes(drawn);

    return { name: `take ${Sha256.toHex(seed)}`, seed };
  },
);

/**
 * The seeds the take's search draws, and the most its steered phase draws to reach a branch its
 * floor missed: twenty-four. T is one of eight values, each branch of its template processing
 * taken by half of them, so every draw of the floor misses a branch with chance 2^-24; the floor's
 * draws are fixed by the suite's label, so the coverage is met on every run or on none.
 */
const takeRuns = 24;

/**
 * What a take stores of the templated item for a drawn T, each list ordered by kind and variable:
 * the headers (kind, variable), and the single value rows (kind, variable, cell).
 */
type TakeExpected = Readonly<{
  headers: readonly (readonly [string, string])[];
  singles: readonly (readonly [string, string, QtiSingle])[];
}>;

/**
 * The take's table: exactly what the templated item's template processing set for a drawn T (QTI
 * 3.0.1 §2.2.1), and nothing declared. T, by `qti-set-template-value`; RESPONSE's correct response
 * T, by `qti-set-correct-response`; RESPONSE's default T where T is past 5, by
 * `qti-set-default-value`, and none where it is not, its declared 5 no row; FEEDBACK's default NULL
 * where T is even, a header with no value row, and nothing where it is odd. No identifier row: the
 * one identifier template processing sets, it sets to NULL. Each list is in the order a read
 * returns it, its key's: by kind as `SessionValueKind` lists them (template, correct, default),
 * then by variable.
 *
 * @param t - The T the machine's run draws.
 */
const takeExpectedOf = (t: bigint): TakeExpected => {
  const setsDefault = t > 5n;
  const nulls = t % 2n === 0n;

  return {
    headers: [
      ["template", "T"],
      ["correct", "RESPONSE"],
      ...(nulls ? [["default", "FEEDBACK"] as const] : []),
      ...(setsDefault ? [["default", "RESPONSE"] as const] : []),
    ],
    singles: [
      ["template", "T", { tag: "integer", value: t }],
      ["correct", "RESPONSE", { tag: "integer", value: t }],
      ...(setsDefault ? [["default", "RESPONSE", { tag: "integer", value: t }] as const] : []),
    ],
  };
};

/**
 * The situations the take's space must reach, each a branch of its template processing.
 */
const takeSituations = [
  "T past 5: RESPONSE's default set to T",
  "T at most 5: RESPONSE's default not set, nothing stored",
  "T even: FEEDBACK's default set to NULL, a header with no value",
  "T odd: FEEDBACK's default not set, nothing stored",
] as const;

type TakeSituation = (typeof takeSituations)[number];

/**
 * One take: a fresh child's session of the templated item under its seed, begun by its take
 * (`begin`: its host rows, then `takeValuesOf` over the session's sitting, in one transaction);
 * the machine's own run of its sitting's template processing, as the take ran it, its T one value
 * from 2 to 9; and what the take stored, every header and value row, held to the table for that T.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdTake = (c: TakeCase, child: string, note: (situation: TakeSituation) => void) =>
  Effect.gen(function* hold() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const stage = toSittingKey(1n);
    const taken = yield* db.workload.begin.once({
      facts: {
        insert: {
          StageControl: rowsOf("StageControl", [{ child, stage, ...directControl }]),
        },
      },
      params: { child, package: PACKAGE, path: TAKE, seed: c.seed, stage },
    });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the take writes what its run set`);

    const atChild = { facts: {}, params: { child } };
    const runRows = yield* db.workload.takeRunValuesOf.once({
      facts: {},
      params: { sittings: [{ child, stage }] },
    });
    const drawn = Arr.fromIterable(runRows).flatMap((row) =>
      row.holds === "value" && row.identifier === "T" && row.value.tag === "integer"
        ? [row.value.value]
        : [],
    );
    assert.strictEqual(drawn.length, 1, `${c.name}: the machine's run ends with one T`);

    const t = Option.getOrThrow(Arr.head(drawn));
    assert.isTrue(t >= 2n && t <= 9n, `${c.name}: T from 2 to 9, got ${String(t)}`);
    note(
      t > 5n
        ? "T past 5: RESPONSE's default set to T"
        : "T at most 5: RESPONSE's default not set, nothing stored",
    );
    note(
      t % 2n === 0n
        ? "T even: FEEDBACK's default set to NULL, a header with no value"
        : "T odd: FEEDBACK's default not set, nothing stored",
    );

    const want = takeExpectedOf(t);
    const headerRows = yield* db.workload.takenHeadersOf.once(atChild);
    const singleRows = yield* db.workload.takenSinglesOf.once(atChild);
    assert.deepStrictEqual<unknown>(
      {
        headers: Arr.fromIterable(headerRows).map((row) => [row.kind, row.variable]),
        singles: Arr.fromIterable(singleRows).map((row) => [row.kind, row.variable, row.value]),
      },
      want,
      `${c.name}: the take stores exactly what template processing set, T the run's ${String(t)}`,
    );
  });

/**
 * An operators case: a fresh child's attempt of the operators item, MATH the key or a wrong
 * expression, PHRASE the key, an irregular plural of it, or a wrong word.
 */
type OperatorsCase = Readonly<{
  math: "key" | "wrong";
  name: string;
  phrase: "key" | "plural" | "wrong";
}>;

/**
 * What each case answers.
 */
const mathAnswers = { key: MATH_KEY, wrong: "2x+4" } as const;

const phraseAnswers = { key: PHRASE_KEY, plural: "mice", wrong: "cheese" } as const;

/**
 * Every operators case: each MATH answer with each PHRASE answer.
 */
const operatorsSpace: Gen<OperatorsCase> = (source) => {
  const math = source.draw(element(["key", "wrong"] as const));
  const phrase = source.draw(element(["key", "plural", "wrong"] as const));

  return { math, name: `operators ${math} ${phrase}`, phrase };
};

/**
 * The operators table: a point for MATH's key, whose math-canonical form is the key's, and none
 * for a wrong expression; a point for PHRASE's key, at distance 0, and for "mice", which the
 * seed's `irregular-plurals` table, bound in phrase-distance's `plurals` role, maps to "mouse"
 * (`noun_singular`), so at distance 0 too; none for a
 * wrong word, at no distance (phrase-distance's NULL); SCORE their sum, of MAXSCORE 2, and the
 * owner's credit of it.
 *
 * @param c - The case.
 * @returns SCORE and MAXSCORE in force, by name, the attempt's credit, and its kind.
 */
const operatorsExpectedOf = (c: OperatorsCase) => {
  const score = (c.math === "key" ? 1 : 0) + (c.phrase === "wrong" ? 0 : 1);
  const kind = (["none", "partial", "full"] as const)[score] ?? "none";

  return {
    credit: [[score, 2, kind]],
    floats: [
      ["MAXSCORE", 2],
      ["SCORE", score],
    ],
    kind,
  } as const;
};

/**
 * The situations the operators space must reach.
 */
const operatorsSituations = [
  "math-canonical: the key",
  "math-canonical: a wrong expression",
  "phrase-distance: the key",
  "phrase-distance: an irregular plural the irregular-plurals table maps to the key",
  "phrase-distance: a wrong word",
  "credit:full",
  "credit:partial",
  "credit:none",
] as const;

type OperatorsSituation = (typeof operatorsSituations)[number];

/**
 * The situation each PHRASE answer reaches.
 */
const phraseSituations = {
  key: "phrase-distance: the key",
  plural: "phrase-distance: an irregular plural the irregular-plurals table maps to the key",
  wrong: "phrase-distance: a wrong word",
} as const satisfies { readonly [P in OperatorsCase["phrase"]]: OperatorsSituation };

/**
 * One operators case: a fresh child's session of the operators item and its attempt with its two
 * responses, as host rows, then graded as the write that records an attempt grades it (`grade`,
 * gradeAttemptOf over the session's sitting, the machine given the registry's tables and the
 * attempt's replies as every application's grading gives them); then its status, SCORE and
 * MAXSCORE in force, and its credit, held to the table.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdOperators = (
  c: OperatorsCase,
  child: string,
  note: (situation: OperatorsSituation) => void,
) =>
  Effect.gen(function* hold() {
    const want = operatorsExpectedOf(c);
    note(c.math === "key" ? "math-canonical: the key" : "math-canonical: a wrong expression");
    note(phraseSituations[c.phrase]);
    note(`credit:${want.kind}`);

    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const key = { child, n: 0n, package: PACKAGE, path: OPERATORS };
    const stage = toSittingKey(1n);
    yield* db.workload.begin.once({
      facts: {
        insert: {
          StageControl: rowsOf("StageControl", [{ child, stage, ...directControl }]),
        },
      },
      params: { child, package: PACKAGE, path: OPERATORS, seed: SEED, stage },
    });
    yield* db.workload.facts.once({
      facts: {
        insert: {
          ProcessedAttempt: rowsOf("ProcessedAttempt", []),
          ResponseSnapshot: rowsOf("ResponseSnapshot", [{ ...key, kind: "attempt" }]),
          SnapshotMultiple: rowsOf("SnapshotMultiple", []),
          SnapshotSingle: rowsOf("SnapshotSingle", [
            { ...key, value: { tag: "string", value: mathAnswers[c.math] }, variable: "MATH" },
            {
              ...key,
              value: { tag: "string", value: phraseAnswers[c.phrase] },
              variable: "PHRASE",
            },
          ]),
        },
      },
      params: {},
    });
    yield* db.workload.grade.once({ facts: {}, params: key });

    const atChild = { facts: {}, params: { child } };
    const statusRows = yield* db.workload.statusesOf.once(atChild);
    const floatRows = yield* db.workload.inForceSinglesOf.once(atChild);
    const creditRows = yield* db.workload.creditsOf.once({ facts: {}, params: key });
    assert.deepStrictEqual<unknown>(
      {
        credit: Arr.fromIterable(creditRows).map((row) => [row.earned, row.maximum, row.kind]),
        floats: floatsOf(floatRows),
        status: Arr.fromIterable(statusRows).map((row) => row.status),
      },
      { credit: want.credit, floats: inFloatsOrder(want.floats), status: ["final"] },
      `${c.name}: graded through the ledger's own grading, its operators given the registry's tables`,
    );
  });

/**
 * A patterns case: a fresh child's attempt of the patterns item or the located patterns item, its
 * RESPONSE digits or letters.
 */
type PatternsCase = Readonly<{
  answer: "digits" | "letters";
  item: "item" | "located";
  name: string;
}>;

/**
 * What each case answers.
 */
const patternAnswers = { digits: "42", letters: "abc" } as const;

/**
 * Every patterns case: each item with each answer.
 */
const patternsSpace: Gen<PatternsCase> = (source) => {
  const item = source.draw(element(["item", "located"] as const));
  const answer = source.draw(element(["digits", "letters"] as const));

  return { answer, item, name: `patterns ${item} ${answer}` };
};

/**
 * The patterns table (QTI 3.0.1 §9.3.4, §5.104.1): on the patterns item, DECLARED's point where
 * RESPONSE is in PAT's `[0-9]+`, the digits, and never UNDECLARED's, whose `{NOPE}` is no pattern;
 * on the located item, SCORE's point where RESPONSE is in the item's PAT, `[a-z]+`, the letters.
 *
 * @param c - The case.
 * @returns The float outcomes in force, by name.
 */
const patternsExpectedOf = (c: PatternsCase): readonly (readonly [string, number])[] =>
  c.item === "item"
    ? [
        ["DECLARED", c.answer === "digits" ? 1 : 0],
        ["UNDECLARED", 0],
      ]
    : [["SCORE", c.answer === "letters" ? 1 : 0]];

/**
 * The situations the patterns space must reach.
 */
const patternsSituations = [
  "a braced pattern names an item's declared variable: matched",
  "a braced pattern names an item's declared variable: unmatched",
  "a braced pattern names no variable: a string, no pattern",
  "a located template's braced pattern names its item's variable: matched",
  "a located template's braced pattern names its item's variable: unmatched",
] as const;

type PatternsSituation = (typeof patternsSituations)[number];

/**
 * One patterns case: a fresh child's session of the case's item and its attempt with RESPONSE, as
 * host rows, graded as the write that records an attempt grades it (`grade`); then its status and
 * float outcomes in force, held to the table.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdPatterns = (
  c: PatternsCase,
  child: string,
  note: (situation: PatternsSituation) => void,
) =>
  Effect.gen(function* hold() {
    const matched = c.item === "item" ? c.answer === "digits" : c.answer === "letters";
    if (c.item === "item") {
      note(
        matched
          ? "a braced pattern names an item's declared variable: matched"
          : "a braced pattern names an item's declared variable: unmatched",
      );
      note("a braced pattern names no variable: a string, no pattern");
    } else {
      note(
        matched
          ? "a located template's braced pattern names its item's variable: matched"
          : "a located template's braced pattern names its item's variable: unmatched",
      );
    }

    const path = c.item === "item" ? PATTERNS : PATTERNS_LOCATED;
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const key = { child, n: 0n, package: PACKAGE, path };
    const stage = toSittingKey(1n);
    yield* db.workload.begin.once({
      facts: {
        insert: {
          StageControl: rowsOf("StageControl", [{ child, stage, ...directControl }]),
        },
      },
      params: { child, package: PACKAGE, path, seed: SEED, stage },
    });
    yield* db.workload.facts.once({
      facts: {
        insert: {
          ProcessedAttempt: rowsOf("ProcessedAttempt", []),
          ResponseSnapshot: rowsOf("ResponseSnapshot", [{ ...key, kind: "attempt" }]),
          SnapshotMultiple: rowsOf("SnapshotMultiple", []),
          SnapshotSingle: rowsOf("SnapshotSingle", [
            {
              ...key,
              value: { tag: "string", value: patternAnswers[c.answer] },
              variable: "RESPONSE",
            },
          ]),
        },
      },
      params: {},
    });
    yield* db.workload.grade.once({ facts: {}, params: key });

    const atChild = { facts: {}, params: { child } };
    const statusRows = yield* db.workload.statusesOf.once(atChild);
    const floatRows = yield* db.workload.inForceSinglesOf.once(atChild);
    assert.deepStrictEqual<unknown>(
      {
        floats: floatsOf(floatRows),
        status: Arr.fromIterable(statusRows).map((row) => row.status),
      },
      { floats: inFloatsOrder(patternsExpectedOf(c)), status: ["final"] },
      `${c.name}: a braced pattern read by the run's own declarations, through the ledger's own grading`,
    );
  });

/**
 * A variable's values at an attempt, as a snapshot read gives them: none where it is NULL.
 *
 * @param rows - The read's rows.
 * @param at - The attempt's instant.
 * @param variable - The variable.
 * @returns Its values.
 */
const valuesAt = (
  rows: readonly Readonly<{ at: bigint; variable: string; value: QtiSingle }>[],
  at: bigint,
  variable: string,
) =>
  rows.filter((row) => row.at === at && row.variable === variable).map((row) => plainOf(row.value));

/**
 * One run of a draw case: a fresh child's item session of the draw item, and each of its attempts
 * recorded as host rows with its responses, graded as the write that records it grades it
 * (`grade`), and every attempt so far held to the table after it: its completion status, and each
 * outcome as its response processing wrote it beside its responses.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdDrawCase = (c: DrawCase, child: string, note: (situation: DrawSituation) => void) =>
  Effect.gen(function* hold() {
    const expected = drawExpectedOf(c);
    for (const situation of drawSituationsOf(c, expected)) {
      note(situation);
    }

    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const path = drawPathOf(c.adaptive);
    const key = { child, n: 0n, package: PACKAGE, path };
    const stage = toSittingKey(1n);
    const atChild = { facts: {}, params: { child } };
    for (const [k, ending] of c.endings.entries()) {
      const { drawn, ticked } = ending;
      const first = k === 0;

      if (first) {
        yield* db.workload.begin.once({
          facts: {
            insert: {
              StageControl: rowsOf("StageControl", [
                { child, stage, ...directControl, maxAttempts: BigInt(drawAttempts) },
              ]),
            },
          },
          params: { child, package: PACKAGE, path, seed: SEED, stage },
        });
      }

      yield* db.workload.facts.once({
        facts: {
          insert: {
            ProcessedAttempt: rowsOf("ProcessedAttempt", []),
            ResponseSnapshot: rowsOf("ResponseSnapshot", [{ ...key, kind: "attempt" }]),
            SnapshotMultiple: rowsOf(
              "SnapshotMultiple",
              ticked.map((value) => ({
                ...key,
                count: 1n,
                value: { tag: "identifier", value },
                variable: "RESPONSE",
              })),
            ),
            SnapshotSingle: rowsOf("SnapshotSingle", [
              { ...key, value: { tag: "boolean", value: drawn }, variable: "DRAWN" },
            ]),
          },
        },
        params: {},
      });
      yield* db.workload.grade.once({ facts: {}, params: key });

      const completions = Arr.fromIterable(yield* db.workload.completionsOf.once(atChild));
      const singles = Arr.fromIterable(yield* db.workload.snapshotSinglesOf.once(atChild));
      const bags = Arr.fromIterable(yield* db.workload.snapshotMultiplesOf.once(atChild));
      assert.deepStrictEqual<unknown>(
        completions.map(({ at, completionStatus }) => ({
          feedback: bags
            .filter((row) => row.at === at && row.variable === "FEEDBACK")
            .flatMap((row) => Array.from({ length: Number(row.count) }, () => row.value)),
          hint: valuesAt(identifiers, at, "HINT"),
          hintNull: valuesAt(booleans, at, "HINT_NULL"),
          maxScore: valuesAt(floats, at, "MAXSCORE"),
          score: valuesAt(floats, at, "SCORE"),
          status: completionStatus,
        })),
        expected.slice(0, k + 1),
        `${c.name}, after attempt ${String(k + 1)}: every attempt's completion status and outcomes`,
      );
    }
  });

/**
 * A review case: a fresh child's sitting, one item stage, holding the adaptive draw item answered
 * twice (`first`, then `second`), the non-adaptive draw item answered once (`single`), the essay
 * answered and waiting for a person (both its draws declined), and a text entry begun and never
 * answered; and a second sitting of the child, a text entry answered there.
 */
type ReviewCase = Readonly<{
  name: string;
  first: DrawEnding;
  second: DrawEnding;
  single: DrawEnding;
}>;

/**
 * Every review case: any ending of each of the draws' three attempts.
 */
const reviewSpace: Gen<ReviewCase> = (source) => {
  const first = source.draw(drawEndingOf);
  const second = source.draw(drawEndingOf);
  const single = source.draw(drawEndingOf);

  return {
    first,
    name: `review: the adaptive draw ${drawEndingName(first)}, then ${drawEndingName(second)}; the draw ${drawEndingName(single)}; an essay waiting for a person`,
    second,
    single,
  };
};

/**
 * One item session's row of the review read, as the table states it: its item, the completion
 * status its response processing left (none while it is pending), its single values in force and
 * its multiple values, each `[variable, base type, value]` (a multiple's with its count), its
 * credit `[earned, maximum, kind]`, and each mark `[variable, value, mark]`, every mark of a
 * multiple at place 0 covering one copy. Each list is in the order the read delivers it, its
 * result key's.
 */
type ReviewRow = Readonly<{
  credit: readonly (readonly [number, number, string])[];
  marks: readonly (readonly [string, string, string])[];
  multiples: readonly (readonly [string, string, string, bigint])[];
  path: string;
  processed: readonly string[];
  singles: readonly (readonly [string, string, unknown])[];
}>;

/**
 * The owner's credit of a SCORE over its maximum: none at 0 or below, full at the maximum or
 * above, partial between.
 *
 * @param score The SCORE.
 * @param maximum Its maximum.
 * @returns The credit's kind.
 */
const reviewCreditOf = (score: number, maximum: number): string => {
  if (score <= 0) {
    return "none";
  }

  return score >= maximum ? "full" : "partial";
};

/**
 * A review's mark on a part of a response.
 */
type DrawMark = "missed" | "right" | "wrong";

/**
 * The marks, in the order the review read gives a value's: by its text, the missed before the right
 * before the wrong.
 */
const drawMarks = ["missed", "right", "wrong"] as const satisfies readonly DrawMark[];

/**
 * A choice's mark on RESPONSE after an attempt that ticked `ticked`, by the review's rule stated
 * apart from its read (`#ledger/mark-reads.ts`, the owner's, 2026-11-18): `right` on a ticked
 * choice the correct response, the model's points, holds; `wrong` on a ticked one it does not hold;
 * `missed` on a point of the model nobody ticked; and none on an unticked choice outside the
 * model.
 *
 * @param choice The choice.
 * @param ticked The choices the attempt ticked.
 * @returns Its mark, if it has one.
 */
const markOf = (choice: string, ticked: readonly string[]): Option.Option<DrawMark> => {
  const held = drawPoints.some((point) => point === choice);
  if (ticked.includes(choice)) {
    return Option.some<DrawMark>(held ? "right" : "wrong");
  }

  return held ? Option.some<DrawMark>("missed") : Option.none();
};

/**
 * A draw item's row after its attempts end so: its latest attempt's outcomes as the draw family's
 * table states them (info §2.2.2.3; {@link drawExpectedOf}), the responses that attempt gave, its
 * credit, SCORE over MAXSCORE, and its marks on RESPONSE, whose correct response is every point of
 * the model ({@link markOf}). DRAWN, a boolean with no correct response, has no mark.
 *
 * Each list is in the review read's order. A text mark's key is its whole heading, (baseType,
 * copies, mark, place, value, variable), and each here is an identifier's one copy at place 0, so
 * the marks come by mark, the missed before the right before the wrong, then by value. The singles
 * in force come a base type's after another's in the order the case merges the read's arrays
 * (boolean, float, identifier, string), and each array by value and then variable
 * ({@link valueThenVariable}).
 *
 * @param adaptive Whether the item is the adaptive one.
 * @param ended How each attempt ended.
 * @returns The row.
 */
const drawRowOf = (adaptive: boolean, ended: readonly DrawEnding[]): ReviewRow => {
  const after = Option.getOrThrow(
    Arr.last(drawExpectedOf({ adaptive, endings: ended, name: "review" })),
  );
  const { drawn, ticked } = Option.getOrThrow(Arr.last(ended));

  return {
    credit: after.score.flatMap((score) =>
      after.maxScore.map((maximum) => [score, maximum, reviewCreditOf(score, maximum)] as const),
    ),
    marks: drawMarks.flatMap((mark) =>
      drawChoices
        .filter((choice) => Option.contains(markOf(choice, ticked), mark))
        .map((choice) => ["RESPONSE", choice, mark] as const),
    ),
    multiples: [
      ...after.feedback.map((value) => ["FEEDBACK", "identifier", value, 1n] as const),
      ...ticked.map((value) => ["RESPONSE", "identifier", value, 1n] as const),
    ],
    path: drawPathOf(adaptive),
    processed: [after.status],
    singles: [
      ...Arr.sort(
        [
          ["DRAWN", "boolean", drawn] as const,
          ...after.hintNull.map((value) => ["HINT_NULL", "boolean", value] as const),
        ],
        valueThenVariable(Order.Boolean, (single: readonly [string, string, boolean]) => single[2]),
      ),
      ...Arr.sort(
        [
          ...after.maxScore.map((value) => ["MAXSCORE", "float", value] as const),
          ...after.score.map((value) => ["SCORE", "float", value] as const),
        ],
        valueThenVariable(Order.Number, (single: readonly [string, string, number]) => single[2]),
      ),
      ...after.hint.map((value) => ["HINT", "identifier", value] as const),
    ],
  };
};

/**
 * The table of the review read, from QTI 3.0.1's text, read apart from the read: each item session
 * of the sitting that has an attempt, at its latest attempt (Results Reporting reports an item
 * session's variables at the end of its last attempt), and none that has none.
 *
 * - The adaptive draw at its second attempt, its outcomes those its response processing left after
 *   the first's (info §2.2.2.3); the non-adaptive draw at its one attempt; each marked by
 *   {@link markOf}.
 * - The essay, both its draws declined, waits for a person: `pendingResponseProcessing` (Results
 *   Reporting, Table 2.7.7: "the item variables represent the values of the response variables
 *   after submission but before response processing has taken place"), so it holds its response
 *   alone, no completion status, no credit and no mark (a string response with no correct response
 *   is never marked).
 * - The text entry never answered has no row, and the second sitting's attempt is none of this
 *   sitting's.
 *
 * @param c The case.
 * @returns The rows, by path.
 */
const reviewExpectedOf = (c: ReviewCase): readonly ReviewRow[] =>
  Arr.sort(
    [
      drawRowOf(true, [c.first, c.second]),
      drawRowOf(false, [c.single]),
      {
        credit: [],
        marks: [],
        multiples: [],
        path: ESSAY,
        processed: [],
        singles: [["RESPONSE", "string", RESPONSE]],
      },
    ],
    Order.mapInput(Order.String, (row: ReviewRow) => row.path),
  );

/**
 * The situations the review family must reach.
 */
const reviewSituations = [
  "a multi-attempt item read at its latest attempt",
  "full credit",
  "no credit",
  "a mark right",
  "a mark missed",
  "a mark wrong",
  "an essay waiting for a person, its response alone",
  "a session with no attempt has no row",
  "another sitting's attempt is not read",
] as const;

type ReviewSituation = (typeof reviewSituations)[number];

/**
 * The situation a review's mark reaches.
 *
 * @param mark The mark.
 * @returns Its situation.
 */
const markSituationOf = (mark: string): ReviewSituation => {
  if (mark === "right") {
    return "a mark right";
  }

  return mark === "wrong" ? "a mark wrong" : "a mark missed";
};

/**
 * The situations a review case reaches, read off what its table expects.
 *
 * @param expected The case's rows.
 * @returns Its situations.
 */
const reviewSituationsOf = (expected: readonly ReviewRow[]): readonly ReviewSituation[] => [
  "a multi-attempt item read at its latest attempt",
  "an essay waiting for a person, its response alone",
  "a session with no attempt has no row",
  "another sitting's attempt is not read",
  ...expected.flatMap((row): readonly ReviewSituation[] => [
    ...row.credit.map((credit): ReviewSituation =>
      credit[2] === "full" ? "full credit" : "no credit",
    ),
    ...row.marks.map((mark) => markSituationOf(mark[2])),
  ]),
];

/**
 * One run of a review case: the sitting's item sessions begun as an application's decision begins
 * them, each attempt recorded as host rows and graded as the write that records it grades it
 * (`grade`), the essay's draws each declined through the evaluator's own write
 * (`recordEvaluations`), and the second sitting's text entry answered; then the sitting read as a
 * review reads it (`reviewOf`, `attemptRowsOf`), held to the table, each row at its session's
 * latest attempt, and its rows read as an application reads them (`judgedOfRows`).
 *
 * @param c The case.
 * @param child The run's fresh child.
 * @param note Records the situation the case reaches.
 */
const holdReview = (c: ReviewCase, child: string, note: (situation: ReviewSituation) => void) =>
  Effect.gen(function* hold() {
    const expected = reviewExpectedOf(c);
    for (const situation of reviewSituationsOf(expected)) {
      note(situation);
    }

    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const stage = toSittingKey(1n);
    const other = toSittingKey(2n);
    const beginAt = (path: string, at: g.Infer<typeof SittingKey>, control: boolean) =>
      db.workload.begin.once({
        facts: {
          insert: {
            StageControl: rowsOf(
              "StageControl",
              control
                ? [{ child, stage: at, ...directControl, maxAttempts: BigInt(drawAttempts) }]
                : [],
            ),
          },
        },
        params: { child, package: PACKAGE, path, seed: SEED, stage: at },
      });
    const attempt = (
      key: Readonly<{ child: string; n: bigint; package: string; path: string }>,
      rows: Readonly<{
        booleans: readonly Readonly<{ value: boolean; variable: string }>[];
        identifiers: readonly string[];
        strings: readonly Readonly<{ value: string; variable: string }>[];
      }>,
    ) =>
      Effect.andThen(
        db.workload.facts.once({
          facts: {
            insert: {
              ProcessedAttempt: rowsOf("ProcessedAttempt", []),
              ResponseSnapshot: rowsOf("ResponseSnapshot", [{ ...key, kind: "attempt" }]),
              SnapshotMultiple: rowsOf(
                "SnapshotMultiple",
                rows.identifiers.map((value) => ({
                  ...key,
                  count: 1n,
                  value: { tag: "identifier", value },
                  variable: "RESPONSE",
                })),
              ),
              SnapshotSingle: rowsOf("SnapshotSingle", [
                ...rows.booleans.map((row) => ({
                  ...key,
                  value: { tag: "boolean", value: row.value },
                  variable: row.variable,
                })),
                ...rows.strings.map((row) => ({
                  ...key,
                  value: { tag: "string", value: row.value },
                  variable: row.variable,
                })),
              ]),
            },
          },
          params: {},
        }),
        db.workload.grade.once({ facts: {}, params: key }),
      );
    const drawKey = (adaptive: boolean) => ({
      child,
      n: 0n,
      package: PACKAGE,
      path: drawPathOf(adaptive),
    });
    const drawAttempt = (adaptive: boolean, ending: DrawEnding) =>
      attempt(drawKey(adaptive), {
        booleans: [{ value: ending.drawn, variable: "DRAWN" }],
        identifiers: ending.ticked,
        strings: [],
      });

    yield* beginAt(drawPathOf(true), stage, true);
    yield* beginAt(drawPathOf(false), stage, false);
    yield* beginAt(ESSAY, stage, false);
    yield* beginAt(OTHER, stage, false);
    yield* beginAt(SHORT, other, true);
    yield* drawAttempt(true, c.first);
    yield* drawAttempt(true, c.second);
    yield* drawAttempt(false, c.single);

    const essay = { child, n: 0n, package: PACKAGE, path: ESSAY };
    yield* attempt(essay, {
      booleans: [],
      identifiers: [],
      strings: [{ value: RESPONSE, variable: "RESPONSE" }],
    });

    const recorded = Arr.fromIterable(
      yield* db.workload.attemptsOf.once({ facts: {}, params: { child } }),
    );
    const essayAt = Option.getOrThrow(Arr.findFirst(recorded, (row) => row.path === ESSAY)).at;
    const operators = Arr.dedupe(
      Arr.fromIterable(yield* db.workload.drawsOf.once({ facts: {}, params: { package: PACKAGE } }))
        .filter((row) => row.path === ESSAY)
        .map((row) => row.operator),
    );
    for (const operator of operators) {
      yield* db.workload.recordEvaluations.once({
        facts: {},
        params: {
          declines: [
            {
              ...essay,
              at: essayAt,
              grader: grader.version,
              operator,
              reason: Option.getOrThrow(Arr.head(DeclineReason.handles)),
              request: requestOf(operator),
            },
          ],
          feedbacks: [],
          replies: [],
        },
      });
    }
    yield* attempt(
      { child, n: 0n, package: PACKAGE, path: SHORT },
      { booleans: [], identifiers: [], strings: [{ value: RESPONSE, variable: "RESPONSE" }] },
    );

    const reviewed = Option.getOrThrow(
      Arr.head(
        Arr.fromIterable(yield* db.workload.reviewOf.once({ facts: {}, params: { child, stage } })),
      ),
    );
    const rows: readonly AttemptRows[] = reviewed.attempts;
    const latest = new Map<string, bigint>();
    for (const row of yield* db.workload.attemptsOf.once({ facts: {}, params: { child } })) {
      const session = `${row.path} ${String(row.n)}`;
      const held = latest.get(session);
      if (held === undefined || row.at > held) {
        latest.set(session, row.at);
      }
    }
    const read = yield* Effect.all(
      reviewed.attempts.map((row) =>
        Effect.map(judgedOfRows(row), (judged) => {
          assert.strictEqual(
            row.at,
            latest.get(`${row.path} ${String(row.n)}`),
            `${c.name}, ${row.path}: read at its session's latest attempt`,
          );

          const singles = row.single.map(
            ({ value, variable }) => [variable, value.tag, plainOf(value)] as const,
          );
          const multiples = Arr.sort(
            row.multiple.map(
              ({ count, value, variable }) =>
                [variable, value.tag, cellTextOf(value), count] as const,
            ),
            Order.combine(
              Order.mapInput(Order.String, (m: readonly [string, string, string, bigint]) => m[0]),
              Order.mapInput(Order.String, (m: readonly [string, string, string, bigint]) => m[2]),
            ),
          );
          assert.deepStrictEqual<unknown>(
            [
              row.ordered.length,
              row.record.length,
              judged.credit.pipe(Option.map((kind) => [kind])),
            ],
            [0, 0, Option.fromUndefinedOr(row.credit[0]).pipe(Option.map(({ kind }) => [kind]))],
            `${c.name}, ${row.path}: no ordered or record value, which the table gives none of, and the credit judgedOfRows reads its row's`,
          );

          return {
            credit: row.credit.map(({ earned, kind, maximum }) => [earned, maximum, kind] as const),
            marks: Arr.sort(
              row.marks.map((mark) => {
                assert.deepStrictEqual<unknown>(
                  [mark.value.tag, mark.place, mark.copies],
                  ["identifier", 0n, 1n],
                  `${c.name}, ${row.path}: a multiple's mark of an identifier, at place 0, one copy`,
                );

                return [mark.variable, cellTextOf(mark.value), mark.mark] as const;
              }),
              Order.mapInput(Order.String, (mark: readonly [string, string, string]) => mark[1]),
            ),
            multiples,
            path: row.path,
            processed: Option.toArray(
              row.processed.pipe(Option.map(({ completionStatus }) => completionStatus)),
            ),
            singles,
          } satisfies ReviewRow;
        }),
      ),
    );
    assert.strictEqual(
      rows.length,
      expected.length,
      `${c.name}: one row per item session with an attempt`,
    );
    assert.deepStrictEqual<unknown>(
      read,
      expected,
      `${c.name}: the sitting's rows, as the table states them`,
    );
  });

/**
 * The instant every case on the moved clock starts from, 2026-11-25T12:00:00Z, in microseconds
 * since the Unix epoch. Each case is a fresh child's, and every clock of a sitting has its child
 * for its child, so no stamp of another case is a head a case's stamps meet: each instant a case
 * states is the instant its writes stamp, in every run.
 */
const clockStart = 1_795_608_000_000_000n;

/**
 * A second of the database's clock, in microseconds.
 */
const oneSecond = 1_000_000n;

/**
 * A tenth of a second, in microseconds: the span between a case's moves where only their order
 * matters.
 */
const tenth = 100_000n;

/**
 * A case's Dbs over the moved clock (`#ledger/test/result-clock.ts`), the runner's and the presence
 * role's, whose every call reads the instant the case last stated, {@link clockStart} until it
 * states one: the clocked parameters of the call and every instant it stamps. `at(instant, call)`
 * states `instant` and makes `call` at it.
 */
const clockedDb = Effect.gen(function* openClocked() {
  const { suite } = yield* (yield* MovedSuite).moved;
  const clock = yield* Ref.make(clockStart);
  const db = yield* gRuntime.Db.openMoved(suite.roles.result_runner, {}, Ref.get(clock));
  const presence = yield* gRuntime.Db.openMoved(suite.roles.presence_runner, {}, Ref.get(clock));
  const at = <A, E, R>(instant: bigint, call: Effect.Effect<A, E, R>) =>
    Effect.andThen(Ref.set(clock, instant), call);

  return { at, db, presence } as const;
});

/**
 * The instants a program's `entered` read-back gives, each candidate session it began.
 *
 * @param reads - The program's read-backs.
 */
const entryInstantsOf = (reads: Readonly<{ entered: Iterable<Readonly<{ at: bigint }>> }>) =>
  Arr.fromIterable(reads.entered).map((row) => row.at);

/**
 * When a response case's save is given: before the sitting's first candidate session, in its open
 * one, after its suspension, or after its end, every place a save can fall among a sitting's
 * candidate sessions.
 */
type When = "unstarted" | "open" | "suspended" | "ended";

/**
 * Where a response case's save falls, each place of {@link When}: in the open session four draws in
 * six, shrinking toward it, else before the first session, or after the session was left, by its
 * suspension or by the end.
 */
const whenOf: Gen<When> = weighted<When>([
  [4, constant<When>("open")],
  [1, constant<When>("unstarted")],
  [1, map(boolean, (ended): When => (ended ? "ended" : "suspended"))],
]);

/**
 * A timed test's limits: its `max-time`, an hour, late submission allowed (the late test) or not
 * (the timed test; Table 7.40.3, `allow-late-submission`, its default false), with `remaining`, the
 * first budget its candidate session begins with, in microseconds, the application's grant.
 */
type TimedLimits = Readonly<{ kind: "timed"; lateAllowed: boolean; remaining: number }>;

/**
 * A response case's test's time limits: none, the untimed test, or the timed ones'.
 */
type Limits = Readonly<{ kind: "untimed" }> | TimedLimits;

/**
 * The timed tests' `max-time`, an hour, in microseconds.
 */
const maxTimeMicros = 3_600_000_000;

/**
 * A response case's limits: timed three draws in four, shrinking toward it, late submission allowed
 * or not, its first budget anywhere from none to the test's `max-time`, the range's ends most
 * often; else untimed.
 */
const limitsOf: Gen<Limits> = weighted<Limits>([
  [
    3,
    (source) => ({
      kind: "timed",
      lateAllowed: source.draw(boolean),
      remaining: source.draw(int(0, maxTimeMicros)),
    }),
  ],
  [1, constant<Limits>({ kind: "untimed" })],
]);

/**
 * The in-flight grace in microseconds ({@link inFlightGraceMicros}), as a response case's sketch
 * holds its instants.
 */
const graceMicros = Number(inFlightGraceMicros);

/**
 * How far a browser's reading of a response case's save may run either way of its session's
 * beginning, a day, in microseconds: a skewed clock, ahead of the database's or behind it.
 */
const skewMicros = 86_400_000_000;

/**
 * The first microsecond after its session's beginning at which a response case's save may arrive: a
 * microsecond after the last move before it (the entry for a save in the open session, and the
 * instant the entry would have had for one before any; the suspension a tenth in; the end's
 * unchanged suspension four tenths in), so the moved clock's instants follow the calls' order.
 *
 * @param when - Where the save falls.
 */
const earliestArrivalOf = (when: When) =>
  ({ ended: 4 * Number(tenth), open: 0, suspended: Number(tenth), unstarted: 0 })[when] + 1;

/**
 * When a response case's save arrives, by the database's stamp, in microseconds after its session's
 * beginning: in an untimed sitting, anywhere in the hour after its earliest; in a timed one, half
 * the draws at the edge of its time and the in-flight grace past it, its last microsecond or one on
 * either side, and the other half anywhere from its earliest to a minute past that edge.
 *
 * @param limits - The test's limits.
 * @param when - Where the save falls.
 */
const arrivalOf =
  (limits: Limits, when: When): Gen<number> =>
  (source) => {
    const earliest = earliestArrivalOf(when);
    if (limits.kind === "untimed") {
      return source.draw(int(earliest, earliest + maxTimeMicros));
    }

    const edge = limits.remaining + graceMicros;

    return source.draw(boolean)
      ? edge + source.draw(int(-1, 1))
      : source.draw(int(earliest, edge + 60_000_000));
  };

/**
 * A response case: where its save falls, its test's limits, and when the save arrives, by the
 * database's stamp, and when the browser read that it was given, each in microseconds after its
 * candidate session's beginning (for a save before any session, after the instant the entry would
 * have had, a second past the take).
 */
type ResponseCase = Readonly<{
  arrives: number;
  given: number;
  limits: Limits;
  name: string;
  when: When;
}>;

/**
 * Every response case: a save at any place among a sitting's candidate sessions, under any test's
 * limits, arriving at any instant its bounds allow and read by the browser at any instant up to a
 * day either way.
 */
const responseSpace: Gen<ResponseCase> = (source) => {
  const when = source.draw(whenOf);
  const limits = source.draw(limitsOf);
  const arrives = source.draw(arrivalOf(limits, when));
  const given = source.draw(int(-skewMicros, skewMicros));
  const tested =
    limits.kind === "untimed"
      ? "untimed"
      : `timed${limits.lateAllowed ? ", late submission allowed," : ""} from ${String(limits.remaining)} µs`;

  return {
    arrives,
    given,
    limits,
    name: `a save ${when}, ${tested}, arriving at ${String(arrives)} µs and read at ${String(given)} µs`,
    when,
  };
};

/**
 * The test a response case's sitting takes, by its limits: the untimed test, the late test, or the
 * timed one.
 *
 * @param limits - The case's limits.
 */
const responseTestOf = (limits: Limits) => {
  if (limits.kind === "untimed") {
    return UNTIMED_TEST;
  }

  return limits.lateAllowed ? LATE_TEST : TIMED_TEST;
};

/**
 * What the table expects of a save: accepted, or refused, naming one of the laws it breaks, each by
 * the relation or check its refusal names.
 */
type ResponseExpected =
  | Readonly<{ kind: "accepted" | "unchanged" }>
  | Readonly<{
      kind: "refused";
      laws: readonly ("Test snapshot of its session" | "Shown before saved" | "Response in time")[];
    }>;

/**
 * The responses' table. A save outside the sitting's candidate sessions is refused by "Inside a
 * candidate session", whose target is `SessionSnapshot` (§2.2.1: "During each attempt the candidate
 * interacts with the item through one or more candidate sessions"), whatever its timing; one before
 * the sitting's first is also of a member never presented, which "Shown before saved" refuses
 * (target `PresentedMember`), and the refusal names either. In the open one, a save arriving, by
 * the database's stamp, past its timed session's time and the in-flight grace past it
 * ({@link inFlightGraceMicros}) is refused by "Response in time", unless the test allows late
 * submission (Table 7.40.3: "The allow-late-submission attribute regulates whether a candidate's
 * response that is beyond the max-time should still be accepted"); one arriving at the grace's last
 * microsecond is in time. The browser's reading `given` decides nothing, whether it reads the save
 * past the deadline or ahead of the database's stamp (`BrowserReading`, which no law relates to an
 * instant).
 * A save after the end is of a member its part's end closed ("Closed with its part": the end
 * attempts every member of an individual nonlinear part the candidate was shown, here as host rows
 * before it), which takes no save, so it writes nothing. Every other save is accepted.
 *
 * @param c - The case.
 */
const responseExpectedOf = (c: ResponseCase): ResponseExpected => {
  if (c.when === "unstarted") {
    return { kind: "refused", laws: ["Test snapshot of its session", "Shown before saved"] };
  }

  if (c.when === "ended") {
    return { kind: "unchanged" };
  }

  if (c.when !== "open") {
    return { kind: "refused", laws: ["Test snapshot of its session"] };
  }

  return c.limits.kind === "timed" &&
    !c.limits.lateAllowed &&
    c.arrives > c.limits.remaining + graceMicros
    ? { kind: "refused", laws: ["Response in time"] }
    : { kind: "accepted" };
};

/**
 * The situations the responses' space must reach.
 */
const responseSituations = [
  "accepted in the open session",
  "accepted at the in-flight grace's last microsecond",
  "accepted past its deadline: late submission allowed",
  "accepted though the browser read it past its deadline: the database's stamp decides",
  "accepted though the browser's reading runs ahead of the database's stamp: no law relates the two clocks",
  "refused: Inside a candidate session",
  "unchanged: a member its part's end closed takes no save",
  "refused: before the sitting's first candidate session",
  "refused: Response in time",
  "refused a microsecond past the in-flight grace",
  "standing: open",
  "standing: suspended",
  "standing: ended",
  "an unchanged move reads back its standing",
] as const;

type ResponseSituation = (typeof responseSituations)[number];

/**
 * The situations a response case's save reaches, read off the case and what the table expects of
 * it.
 *
 * @param c - The case.
 * @param want - What the table expects of its save.
 */
const saveSituationsOf = (
  c: ResponseCase,
  want: ResponseExpected,
): readonly ResponseSituation[] => {
  if (c.when === "unstarted") {
    return ["refused: before the sitting's first candidate session"];
  }

  if (c.when !== "open") {
    return ["refused: Inside a candidate session"];
  }

  const timed: Option.Option<TimedLimits> =
    c.limits.kind === "timed" ? Option.some(c.limits) : Option.none();
  const strict = Option.filter(timed, (limits) => !limits.lateAllowed);
  const pastEdge = (limits: TimedLimits) => c.arrives - (limits.remaining + graceMicros);
  if (want.kind === "refused") {
    return [
      "refused: Response in time",
      ...(Option.exists(strict, (limits) => pastEdge(limits) === 1)
        ? ["refused a microsecond past the in-flight grace" as const]
        : []),
    ];
  }

  return [
    "accepted in the open session",
    ...(Option.exists(strict, (limits) => pastEdge(limits) === 0)
      ? ["accepted at the in-flight grace's last microsecond" as const]
      : []),
    ...(Option.exists(timed, (limits) => limits.lateAllowed && pastEdge(limits) > 0)
      ? ["accepted past its deadline: late submission allowed" as const]
      : []),
    ...(Option.exists(strict, (limits) => c.given > limits.remaining)
      ? [
          "accepted though the browser read it past its deadline: the database's stamp decides" as const,
        ]
      : []),
    ...(c.given > c.arrives
      ? [
          "accepted though the browser's reading runs ahead of the database's stamp: no law relates the two clocks" as const,
        ]
      : []),
  ];
};

/**
 * A program's standings, as its `standing` read-back gives them.
 *
 * @param reads - The program's read-backs.
 */
const standingsOf = (reads: Readonly<{ standing: Iterable<Readonly<{ standing: string }>> }>) =>
  Arr.fromIterable(reads.standing).map((row) => row.standing);

/**
 * One response case: a fresh child's sitting of the case's test, taken by the test runtime's own
 * take (`takeSitting`, its members' sessions and starts the take's) and, but for a save before its
 * first candidate session, entered at {@link SAVED}, the member the case saves ("Shown before
 * saved"), a timed entry with the case's first budget, then suspended, or ended as the case says,
 * an attempt of {@link MEMBER}, presented, before the end, which nothing grades, so the ended
 * sitting waits on it and is not final; then a save of {@link SAVED} with no value, arriving and
 * given the case's times from the session's beginning, held to the table, and every move's
 * `standing` read-back to the sitting's standing after it. Every instant is the moved clock's: the
 * take at {@link clockStart}, the entry a second after it, each move between it and the save a
 * tenth of a second after the one before.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdResponse = (
  c: ResponseCase,
  child: string,
  note: (situation: ResponseSituation) => void,
) =>
  Effect.gen(function* hold() {
    const { at, db } = yield* clockedDb;
    const sitting = { child, stage: 1n };
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: responseTestOf(c.limits), seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the sitting, as the take writes it`);

    const began = clockStart + oneSecond;
    if (c.when !== "unstarted") {
      const entered =
        c.limits.kind === "timed"
          ? yield* at(
              began,
              db.workload.startTimedTest.once({
                facts: {},
                params: { ...sitting, item: SAVED, remaining: BigInt(c.limits.remaining) },
              }),
            )
          : yield* at(
              began,
              db.workload.startTest.once({ facts: {}, params: { ...sitting, item: SAVED } }),
            );
      assert.deepStrictEqual<unknown>(
        {
          at: entryInstantsOf(entered.reads),
          kind: entered._tag,
          standing: standingsOf(entered.reads),
        },
        { at: [began], kind: "accepted", standing: ["open"] },
        `${c.name}: the entry at the instant the case states, the sitting open after it`,
      );
      note("standing: open");
    }

    if (c.when === "suspended") {
      const suspended = yield* at(
        began + tenth,
        db.workload.suspendTest.once({ facts: {}, params: sitting }),
      );
      assert.deepStrictEqual<unknown>(
        { kind: suspended._tag, standing: standingsOf(suspended.reads) },
        { kind: "accepted", standing: ["suspended"] },
        `${c.name}: the suspension, the sitting suspended after it`,
      );
      note("standing: suspended");
    }

    if (c.when === "ended") {
      const shown = yield* at(
        began + tenth,
        db.workload.presentItem.once({
          facts: {},
          params: { ...sitting, item: MEMBER },
        }),
      );
      assert.strictEqual(shown._tag, "accepted", `${c.name}: the member presented`);

      const attempts = [
        { child, n: 0n, package: PACKAGE, path: SHORT },
        { child, n: 0n, package: PACKAGE, path: OTHER },
      ];
      const attempted = yield* at(
        began + 2n * tenth,
        db.workload.sittingFacts.once({
          facts: {
            insert: {
              Attempt: rowsOf("Attempt", attempts),
              ResponseSnapshot: rowsOf(
                "ResponseSnapshot",
                attempts.map((attempt) => ({ ...attempt, kind: "attempt" })),
              ),
            },
          },
          params: {},
        }),
      );
      assert.strictEqual(
        attempted.kind,
        "accepted",
        `${c.name}: both shown members' attempts, which the part's end ends`,
      );

      const ended = yield* at(
        began + 3n * tenth,
        db.workload.endPart.once({ facts: {}, params: { ...sitting, part: "part" } }),
      );
      assert.deepStrictEqual<unknown>(
        { kind: ended._tag, standing: standingsOf(ended.reads) },
        { kind: "accepted", standing: ["ended"] },
        `${c.name}: the end, the sitting ended after it and waiting on its attempt`,
      );
      note("standing: ended");

      const again = yield* at(
        began + 4n * tenth,
        db.workload.suspendTest.once({ facts: {}, params: sitting }),
      );
      assert.deepStrictEqual<unknown>(
        { kind: again._tag, standing: standingsOf(again.reads) },
        { kind: "unchanged", standing: ["ended"] },
        `${c.name}: a suspension of the ended sitting writes nothing and reads back its standing`,
      );
      note("an unchanged move reads back its standing");
    }

    const values = yield* responseParamsOf({});
    const given = BrowserReading(began + BigInt(c.given));
    const saved = yield* Effect.result(
      at(
        began + BigInt(c.arrives),
        db.workload.saveTestItem.once({
          facts: {},
          params: { ...sitting, given, item: SAVED, ...values },
        }),
      ),
    );
    const want = responseExpectedOf(c);
    for (const situation of saveSituationsOf(c, want)) {
      note(situation);
    }

    if (want.kind === "refused") {
      assert.isTrue(
        Result.isFailure(saved) &&
          saved.failure.kind === "refused" &&
          refusedBy(saved.failure.refused, want.laws),
        `${c.name}: refused by one of ${want.laws.join(", ")}, got ${Formatter.format(saved)}`,
      );

      return;
    }

    const outcome = Result.getOrThrow(saved);
    if (want.kind === "unchanged") {
      assert.deepStrictEqual<unknown>(
        { kind: outcome.kind, standing: standingsOf(outcome.reads) },
        { kind: "unchanged", standing: ["ended"] },
        `${c.name}: a save of a member its part's end closed writes nothing`,
      );
      note("unchanged: a member its part's end closed takes no save");

      return;
    }

    assert.deepStrictEqual<unknown>(
      { kind: outcome._tag, standing: standingsOf(outcome.reads) },
      { kind: "accepted", standing: ["open"] },
      `${c.name}: the save, the sitting still open after it`,
    );
  });

/**
 * The words a controls case's texts are made of, in order: a text of `n` words is the first `n` of
 * them, ending in a full stop, so "A push." holds two and "A push moves the cart." all five.
 */
const controlWords = ["A", "push", "moves", "the", "cart"] as const;

/**
 * The words {@link wordMinimum} requires of a whole string: `\S+`, then `(\s+\S+){2,}`, three or
 * more, so a text of two is short of it and one of three is the least within it.
 */
const minimumWords = 3;

/**
 * A controls case's text: the first `words` of {@link controlWords}, joined by single spaces and
 * ending in a full stop.
 *
 * @param words - How many words it holds, from one to all of {@link controlWords}.
 */
const controlTextOf = (words: number) => `${controlWords.slice(0, words).join(" ")}.`;

/**
 * The longest text a controls case gives, every word of {@link controlWords}, within
 * {@link wordMinimum}, which the showing cases answer too.
 */
const controlTexts = { long: controlTextOf(controlWords.length) } as const;

/**
 * An item ref of the controls test a case acts on: every member but {@link SAVED}, which no case
 * presents.
 */
type ControlRef = typeof MEMBER_REF | typeof ESSAY_REF | typeof DRAFT_REF;

/**
 * A move of a controls case in the sitting's open candidate session: a presentation of a member,
 * or a save or an answer of a text of `words` words, each only of a member presented before it, as
 * "Shown before saved" requires of a save and "In turn" of an attempt.
 */
type ControlMove =
  | Readonly<{ kind: "present"; ref: ControlRef }>
  | Readonly<{ kind: "save" | "answer"; ref: ControlRef; words: number }>;

type ControlsCase = Readonly<{ name: string; moves: readonly ControlMove[] }>;

/**
 * The document of each item ref a controls case acts on, its item session's path.
 */
const controlPaths = {
  [DRAFT_REF]: DRAFT_MIN,
  [ESSAY_REF]: ESSAY_MIN,
  [MEMBER_REF]: MEMBER_MIN,
} as const satisfies Record<ControlRef, string>;

/**
 * The declarations a controls item's save is read back by: its one text response, `RESPONSE`.
 */
const textDeclarations = {
  outcomes: new Map(),
  records: new Map(),
  responses: new Map([["RESPONSE", { baseType: "string", cardinality: "single" }] as const]),
} as const;

/**
 * The members a controls case acts on: the controls test's own, in its order, but {@link SAVED},
 * so each pair of validate-responses and max-attempts its item refs write is a member's.
 */
const controlRefs = controlsMembers
  .map(({ ref }) => ref)
  .filter((ref): ref is ControlRef => ref !== SAVED);

/**
 * The most responses a member's own run holds in a controls case.
 */
const controlResponses = 4;

/**
 * The controls search's rotating cases, a run's fresh sample; its floor stream runs a quarter as
 * many.
 */
const controlsRuns = 32;

/**
 * The most cases the controls search's steered phase draws to reach a situation its floor stream
 * missed.
 */
const controlsSteered = 32;

/**
 * A controls case's name: each of its moves in order, or the start alone where it makes none.
 *
 * @param moves - The case's moves.
 */
const controlsNameOf = (moves: readonly ControlMove[]) =>
  moves.length === 0
    ? "the start alone"
    : moves
        .map((move) =>
          move.kind === "present"
            ? `present ${move.ref}`
            : `${move.kind} ${move.ref} ${String(move.words)} words`,
        )
        .join(", ");

/**
 * A save or an answer of a member, equally often, of a text of one word to every word of
 * {@link controlWords}.
 *
 * @param ref - The member.
 */
const responseOf =
  (ref: ControlRef): Gen<ControlMove> =>
  (source) => ({
    kind: source.draw(boolean) ? "answer" : "save",
    ref,
    words: source.draw(int(1, controlWords.length)),
  });

/**
 * A member's own run in a controls case: none to {@link controlResponses} of its responses
 * ({@link responseOf}); {@link MEMBER_REF}'s from the start, which presents it, and every other
 * member's after its presentation, three draws in four, or none, a member never presented.
 *
 * @param ref - The member.
 */
const runOf =
  (ref: ControlRef): Gen<readonly ControlMove[]> =>
  (source) => {
    const presented = ref === MEMBER_REF || source.draw(int(0, 3)) > 0;
    if (!presented) {
      return [];
    }

    const responses = source.draw(array(responseOf(ref), { max: controlResponses, min: 0 }));

    return ref === MEMBER_REF ? responses : [{ kind: "present", ref }, ...responses];
  };

/**
 * A controls case of each member's own run, `runFor` its member: the runs interleaved in a drawn
 * order, each keeping its own, so every move on a member follows its presentation ("Shown before
 * saved", "In turn"); and a response to a member the candidate is not on, the one last presented,
 * follows the candidate's move back to it one draw in two, else is given from where the candidate
 * is, which a nonlinear part allows. Each draw shrinks toward fewer moves, the first member and the
 * shortest text.
 *
 * @param runFor - Each member's run.
 */
const controlsCaseOf =
  (runFor: (ref: ControlRef) => Gen<readonly ControlMove[]>): Gen<ControlsCase> =>
  (source) => {
    const runs = controlRefs.map((ref) => source.draw(runFor(ref)));
    const taken = runs.map(() => 0);
    const total = runs.reduce((count, run) => count + run.length, 0);
    const moves: ControlMove[] = [];
    let current: ControlRef = MEMBER_REF;
    for (let step = 0; step < total; step += 1) {
      const open = runs.flatMap((run, at) => (Arr.getUnsafe(taken, at) < run.length ? [at] : []));
      const at = Arr.getUnsafe(open, source.draw(int(0, open.length - 1)));
      const move = Arr.getUnsafe(Arr.getUnsafe(runs, at), Arr.getUnsafe(taken, at));
      taken[at] = Arr.getUnsafe(taken, at) + 1;
      const returns = move.kind !== "present" && move.ref !== current && source.draw(boolean);
      if (returns) {
        moves.push({ kind: "present", ref: move.ref });
      }

      if (returns || move.kind === "present") {
        current = move.ref;
      }

      moves.push(move);
    }

    return { moves, name: controlsNameOf(moves) };
  };

/**
 * Any controls case: every member of {@link controlRefs} its own run ({@link runOf}),
 * interleaved ({@link controlsCaseOf}).
 */
const controlsSpace: Gen<ControlsCase> = controlsCaseOf(runOf);

/**
 * A text within {@link wordMinimum}: {@link minimumWords} words to every word of
 * {@link controlWords}.
 */
const validWords = int(minimumWords, controlWords.length);

/**
 * A text short of {@link wordMinimum}: one word to one fewer than {@link minimumWords}.
 */
const shortWords = int(1, minimumWords - 1);

/**
 * The essay's run ending as `ending` draws it, after a run of its own ({@link runOf}): the
 * essay is the member under max-attempts 0, whose attempt after each the rarer situations read.
 *
 * @param ending - The responses the run ends with.
 */
const essayEndingIn = (ending: Gen<readonly ControlMove[]>) =>
  controlsCaseOf((ref) =>
    ref === ESSAY_REF
      ? (source) => [
          { kind: "present", ref },
          ...source.draw(array(responseOf(ref), { max: controlResponses, min: 0 })),
          ...source.draw(ending),
        ]
      : runOf(ref),
  );

/**
 * The cases a steered case draws instead where its turn aims at a situation the plain space
 * reaches least often, each a case constructed to reach it from the same parts: the essay's run
 * ending in two valid answers, or in a valid answer and then a save; and the draft's, the member
 * under validate-responses and max-attempts 1, a short save alone.
 */
const controlsAims: readonly (readonly [ControlsSituation, Gen<ControlsCase>])[] = [
  [
    "an unlimited member answered again",
    essayEndingIn((source) => [
      { kind: "answer", ref: ESSAY_REF, words: source.draw(validWords) },
      { kind: "answer", ref: ESSAY_REF, words: source.draw(validWords) },
    ]),
  ],
  [
    "the end submits an unlimited member saved since its last attempt",
    essayEndingIn((source) => [
      { kind: "answer", ref: ESSAY_REF, words: source.draw(validWords) },
      { kind: "save", ref: ESSAY_REF, words: source.draw(int(1, controlWords.length)) },
    ]),
  ],
  [
    "the end submits an invalid save of a validated member, unvalidated",
    controlsCaseOf((ref) =>
      ref === DRAFT_REF
        ? (source) => [
            { kind: "present", ref },
            { kind: "save", ref, words: source.draw(shortWords) },
          ]
        : runOf(ref),
    ),
  ],
];

/**
 * What the controls test's item refs write of each member: whether its own control sets
 * validate-responses true, and whether it sets max-attempts 0 (QTI 3.0.1 Tables 7.19.7 and 7.19.1).
 */
const controlsOf = {
  [DRAFT_REF]: { unlimited: false, validated: true },
  [ESSAY_REF]: { unlimited: true, validated: true },
  [MEMBER_REF]: { unlimited: false, validated: false },
} as const satisfies Record<ControlRef, Readonly<{ unlimited: boolean; validated: boolean }>>;

/**
 * Each control ref's document.
 */
const controlPathOf = {
  [DRAFT_REF]: DRAFT_MIN,
  [ESSAY_REF]: ESSAY_MIN,
  [MEMBER_REF]: MEMBER_MIN,
} as const satisfies Record<ControlRef, string>;

/**
 * An attempt's response as the rule states it: the words of its text, or `default` where the end
 * submitted the member at its defaults, its response NULL.
 */
type SubmittedText = number | "default";

/**
 * What the rule gives a move: its outcome, and the situations of the rule it reaches.
 */
type ControlVerdict = Readonly<{
  verdict: "accepted" | "unchanged";
  reaches: readonly ControlsSituation[];
}>;

/**
 * What the rule gives a controls case: each move's verdict, every member's attempts after the end,
 * in order, and the situations the end reaches.
 */
type ControlsExpected = Readonly<{
  moves: readonly ControlVerdict[];
  attempts: Readonly<Record<ControlRef | typeof SAVED, readonly SubmittedText[]>>;
  ends: readonly ControlsSituation[];
}>;

/**
 * What the end does to one member: its attempts after the end, in order, and the situations it
 * reaches.
 */
type ClosedMember = Readonly<{
  attempts: readonly SubmittedText[];
  reaches: readonly ControlsSituation[];
}>;

/**
 * A member's state as the rule folds a case's moves: whether it was presented, the words of its
 * attempts, its latest save, and whether that save came after its last attempt.
 */
interface MemberState {
  readonly attempts: number[];
  latest: Option.Option<number>;
  presented: boolean;
  since: boolean;
}

/**
 * A member's state at the sitting's start: presented there or not, with no attempt and no save.
 *
 * @param presented - Whether the start presents it.
 */
const freshMember = (presented: boolean): MemberState => ({
  attempts: [],
  latest: Option.none(),
  presented,
  since: false,
});

/**
 * A situation where it holds, none where it does not.
 *
 * @param holds - Whether the move or the end reaches it.
 * @param situation - The situation.
 */
const reachedWhere = (holds: boolean, situation: ControlsSituation): readonly ControlsSituation[] =>
  holds ? [situation] : [];

/**
 * The controls' rule, a fold over the case's moves of each member's state (presented, its
 * attempts, its latest save, and whether that save came after its last attempt):
 *
 * - A presentation is accepted, and submits nothing: "navigation" in a nonlinear part moves the
 *   candidate, and an attempt ends "only ... in direct response to a user action or in response to
 *   some expected event, such as the end of a test" (§2.2.4), a submission.
 * - A member takes a response while its attempt is in progress: under max-attempts 1, until its one
 *   attempt (Table 7.19.1; "Once in the closed state the values of the response variables are
 *   fixed", §2.2.1), and under max-attempts 0, always ("A value of 0 indicates no limit"). A save
 *   or an answer of a member that takes none writes nothing.
 * - An answer is the candidate's submission: a validated member's is accepted only where its text is
 *   valid, {@link minimumWords} words or more by its `pattern-mask` ("the candidates are not
 *   allowed to submit the item until they have provided valid responses for all interactions",
 *   Table 7.19.7), and an unvalidated member's whatever its text (tier (b) of admission holds only
 *   under validate-responses). A save is no submission, and is never held to it.
 * - The end submits, unvalidated, every presented member whose attempt is in progress: one with no
 *   attempt from its latest save, or at its defaults where it has none (Table 7.19.6), and an
 *   unlimited member saved since its last attempt from that save; never a member never presented,
 *   whose "response variable remains NULL" (Table 5.115).
 *
 * @param c - The case.
 */
const controlsExpectedOf = (c: ControlsCase): ControlsExpected => {
  const state: Record<ControlRef, MemberState> = {
    [DRAFT_REF]: freshMember(false),
    [ESSAY_REF]: freshMember(false),
    [MEMBER_REF]: freshMember(true),
  };
  const takes = (ref: ControlRef) => controlsOf[ref].unlimited || state[ref].attempts.length === 0;
  const moves = c.moves.map((move): ControlVerdict => {
    const member = state[move.ref];
    if (move.kind === "present") {
      member.presented = true;

      return { reaches: ["a presentation submits nothing"], verdict: "accepted" };
    }

    if (!takes(move.ref)) {
      return {
        reaches: [
          move.kind === "save"
            ? "a limited member's save after its attempt writes nothing"
            : "a limited member's second answer writes nothing",
        ],
        verdict: "unchanged",
      };
    }

    if (move.kind === "save") {
      member.latest = Option.some(move.words);
      member.since = true;

      return { reaches: [], verdict: "accepted" };
    }

    const { validated } = controlsOf[move.ref];
    const valid = move.words >= minimumWords;
    if (validated && !valid) {
      return {
        reaches: ["a validated member's invalid answer writes nothing"],
        verdict: "unchanged",
      };
    }

    const again = member.attempts.length > 0;
    member.attempts.push(move.words);
    member.since = false;

    return {
      reaches: [
        ...reachedWhere(validated, "a validated member's valid answer is accepted"),
        ...reachedWhere(
          validated && move.words === minimumWords,
          "a validated member's answer of exactly the minimum's words is accepted",
        ),
        ...reachedWhere(!validated && !valid, "an unvalidated member's invalid answer is accepted"),
        ...reachedWhere(again, "an unlimited member answered again"),
      ],
      verdict: "accepted",
    };
  });
  const closed = (ref: ControlRef): ClosedMember => {
    const member = state[ref];
    const submitted = Option.getOrElse(member.latest, (): SubmittedText => "default");
    const submits =
      member.presented &&
      (member.attempts.length === 0 || (controlsOf[ref].unlimited && member.since));
    if (!submits) {
      return { attempts: member.attempts, reaches: [] };
    }

    return {
      attempts: [...member.attempts, submitted],
      reaches: [
        ...reachedWhere(
          submitted === "default",
          "the end submits a presented member at its defaults",
        ),
        ...reachedWhere(
          member.attempts.length > 0,
          "the end submits an unlimited member saved since its last attempt",
        ),
        ...reachedWhere(
          controlsOf[ref].validated &&
            member.attempts.length === 0 &&
            submitted !== "default" &&
            submitted < minimumWords,
          "the end submits an invalid save of a validated member, unvalidated",
        ),
      ],
    };
  };
  const ends = {
    [DRAFT_REF]: closed(DRAFT_REF),
    [ESSAY_REF]: closed(ESSAY_REF),
    [MEMBER_REF]: closed(MEMBER_REF),
  };

  return {
    attempts: {
      [DRAFT_REF]: ends[DRAFT_REF].attempts,
      [ESSAY_REF]: ends[ESSAY_REF].attempts,
      [MEMBER_REF]: ends[MEMBER_REF].attempts,
      [SAVED]: [],
    },
    ends: [...ends[MEMBER_REF].reaches, ...ends[ESSAY_REF].reaches, ...ends[DRAFT_REF].reaches],
    moves,
  };
};

/**
 * The situations the controls' space must reach, each a branch of the rule.
 */
const controlsSituations = [
  "a validated member's invalid answer writes nothing",
  "a validated member's valid answer is accepted",
  "a validated member's answer of exactly the minimum's words is accepted",
  "an unvalidated member's invalid answer is accepted",
  "an unlimited member answered again",
  "a limited member's second answer writes nothing",
  "a limited member's save after its attempt writes nothing",
  "a presentation submits nothing",
  "the end submits an invalid save of a validated member, unvalidated",
  "the end submits an unlimited member saved since its last attempt",
  "the end submits a presented member at its defaults",
  "the end submits nothing of a member never presented",
] as const;

type ControlsSituation = (typeof controlsSituations)[number];

/**
 * The situations a case reaches, read from the branches of the rule its moves and its end take:
 * {@link SAVED}, which no case presents, is a member never presented in every case.
 *
 * @param expected - What the rule gives the case.
 */
const controlsSituationsOf = (expected: ControlsExpected): readonly ControlsSituation[] =>
  Arr.dedupe<readonly ControlsSituation[]>([
    "the end submits nothing of a member never presented",
    ...expected.moves.flatMap(({ reaches }) => reaches),
    ...expected.ends,
  ]);

/**
 * One controls case: a fresh child's sitting of the controls test, taken by the test runtime's own
 * take (`takeSitting`), entered, which presents {@link MEMBER_REF}; then each move through the test
 * runtime's own programs, its outcome held to the rule, and the child's attempts after a
 * presentation held to be the attempts before it; then the end with its finish (`finishTest`), and
 * every member's attempts, in their order, held to the rule, each by the string its snapshot
 * holds, none where the end submitted it at its default.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdControls = (
  c: ControlsCase,
  child: string,
  note: (situation: ControlsSituation) => void,
) =>
  Effect.gen(function* hold() {
    const expected = controlsExpectedOf(c);
    for (const situation of controlsSituationsOf(expected)) {
      note(situation);
    }

    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const sitting = { child, stage: toSittingKey(1n) };
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: CONTROLS_TEST, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the sitting, as the take writes it`);

    const entered = yield* db.workload.startTest.once({
      facts: {},
      params: { ...sitting, item: MEMBER_REF },
    });
    assert.strictEqual(entered._tag, "accepted", `${c.name}: the entry`);

    const began = Option.getOrThrow(Arr.head(Arr.fromIterable(entered.reads.entered))).at;

    const attemptCount = Effect.map(
      db.workload.attemptsOf.once({ facts: {}, params: { child } }),
      (rows) => Arr.fromIterable(rows).length,
    );

    for (const [i, [move, { verdict: want }]] of Arr.zip(c.moves, expected.moves).entries()) {
      const what = `${c.name}: move ${String(i + 1)}, ${move.kind} ${move.ref}${move.kind === "present" ? "" : ` of ${String(move.words)} words`}`;
      if (move.kind === "present") {
        const before = yield* attemptCount;
        const presented = yield* db.workload.presentItem.once({
          facts: {},
          params: { ...sitting, item: move.ref },
        });
        assert.strictEqual(presented._tag, want, what);
        assert.strictEqual(yield* attemptCount, before, `${what}: submits nothing`);
      } else {
        const responses = {
          RESPONSE: {
            baseType: "string",
            cardinality: "single",
            values: [{ baseType: "string", value: controlTextOf(move.words) }],
          },
        } as const;
        const values = yield* responseParamsOf(responses);
        const params = { ...sitting, given: toBrowserReading(began), item: move.ref, ...values };
        const outcome =
          move.kind === "save"
            ? yield* db.workload.saveTestItem.once({ facts: {}, params })
            : yield* db.workload.answerTestItem.once({
                facts: {},
                params: { ...params, next: [] },
              });
        assert.strictEqual(outcome._tag, want, what);
        if (move.kind === "save" && want === "accepted") {
          const sittings = Arr.fromIterable(
            yield* db.workload.savesOf.once({ facts: {}, params: { child } }),
          );
          const latest = Option.getOrThrow(
            Arr.findFirst(
              sittings.flatMap(({ saves }) => Arr.fromIterable(saves)),
              ({ path }) => path === controlPaths[move.ref],
            ),
          );
          assert.deepStrictEqual<unknown>(
            yield* responsesOfRows(textDeclarations, latest),
            responses,
            `${what}: its latest save reads back as it was saved (savedRowsOf)`,
          );
        }
      }
    }

    const ended = yield* db.workload.finishTest.once({
      facts: {},
      params: { ...sitting, part: "part" },
    });
    assert.strictEqual(ended.kind, "accepted", `${c.name}: the end and its finish`);

    const attempts = Arr.fromIterable(
      yield* db.workload.attemptsOf.once({ facts: {}, params: { child } }),
    );
    const strings = stringsOf(
      yield* db.workload.snapshotSinglesOf.once({ facts: {}, params: { child } }),
    );
    const wordsOf = (value: string): SubmittedText => {
      const words = value.split(" ").length;

      return controlTextOf(words) === value
        ? words
        : assert.fail(`${c.name}: an attempt of ${value}`);
    };
    const submittedOf = (path: string) =>
      attempts
        .filter((row) => row.package === PACKAGE && row.path === path)
        .map((row): SubmittedText => {
          const held = strings.filter(
            (value) =>
              value.path === path &&
              value.n === row.n &&
              value.at === row.at &&
              value.variable === "RESPONSE",
          );

          return held.length === 0 ? "default" : wordsOf(Option.getOrThrow(Arr.head(held)).value);
        });
    assert.deepStrictEqual<unknown>(
      {
        [DRAFT_REF]: submittedOf(controlPathOf[DRAFT_REF]),
        [ESSAY_REF]: submittedOf(controlPathOf[ESSAY_REF]),
        [MEMBER_REF]: submittedOf(controlPathOf[MEMBER_REF]),
        [SAVED]: submittedOf(OTHER),
      },
      expected.attempts,
      `${c.name}: every member's attempts, in order, after the end`,
    );
  });

/**
 * A move of a shown case on the human-scored essay, in the shown test's open candidate session:
 * its presentation, or a save of {@link shownText}.
 */
type ShownMove = "present" | "save";

type ShownCase = Readonly<{ name: string; moves: readonly ShownMove[] }>;

/**
 * The text every shown case's save gives.
 */
const shownText = "A push moves the cart.";

/**
 * The most moves a shown case makes before its end.
 */
const shownMoves = 3;

/**
 * A move on the essay: its presentation, or a save, shrinking toward the presentation.
 */
const shownMove: Gen<ShownMove> = map(boolean, (saves): ShownMove => (saves ? "save" : "present"));

/**
 * Every shown case: each run of none to {@link shownMoves} presentations and saves of the essay,
 * then the end, the start presenting {@link MEMBER}.
 */
const shownSpace: Gen<ShownCase> = map(
  array(shownMove, { max: shownMoves, min: 0 }),
  (moves): ShownCase => ({
    moves,
    name: moves.length === 0 ? "the essay never moved" : `the essay: ${moves.join(", ")}`,
  }),
);

/**
 * What the shown rule gives a case: each move's verdict, each member's attempts after the end (its
 * saved text, or `default` where the end submitted it unsaved), each attempt's status, and whether
 * the sitting is final.
 */
type ShownExpected = Readonly<{
  moves: readonly ("accepted" | "refused")[];
  attempts: Readonly<Record<typeof MEMBER | typeof HUMAN_REF, readonly ("saved" | "default")[]>>;
  statuses: Readonly<Record<typeof MEMBER | typeof HUMAN_REF, readonly string[]>>;
  final: boolean;
  awaiting: boolean;
}>;

/**
 * The essay as the shown rule folds a case's moves: whether it was presented, and whether it holds
 * a save.
 */
type ShownState = Readonly<{ presented: boolean; saved: boolean }>;

/**
 * The shown rule, a fold over the case's moves of whether the essay was presented and whether it
 * holds a save:
 *
 * - A save of a member never presented is refused by "Shown before saved": an item session is in its
 *   initial state "before the delivery has taken place" (§2.2.1), and the candidate sets its
 *   response variables only in the interacting state, in which "The body must be presented to the
 *   candidate" (§2.3). A save of a presented member is accepted.
 * - The end of a simultaneous part submits every presented member, from its latest save, or at its
 *   defaults where it has none (Tables 5.159.5, 7.19.6), and none never presented, whose "response
 *   variable remains NULL" (Table 5.115).
 * - An attempt of the essay, whose SCORE a human gives, is `pendingExternalScoring` once its response
 *   processing ran: "the score is NOT final because the 'external-scored' property for the outcome
 *   variable was set" (Results Reporting, Table 2.7.7); the member's, which scores nothing
 *   externally, is `final`. A sitting is final once ended with no attempt pending, so it is final
 *   exactly where the essay was never presented, and awaiting evaluation (ended and not final)
 *   exactly where it was: the sitting that holds an attempt not final.
 *
 * @param c - The case.
 */
const shownExpectedOf = (c: ShownCase): ShownExpected => {
  const [essay, moves] = Arr.mapAccum(
    c.moves,
    { presented: false, saved: false },
    (held: ShownState, move): readonly [ShownState, "accepted" | "refused"] => {
      if (move === "present") {
        return [{ ...held, presented: true }, "accepted"];
      }

      return held.presented ? [{ ...held, saved: true }, "accepted"] : [held, "refused"];
    },
  );

  return {
    attempts: {
      [HUMAN_REF]: essay.presented ? [essay.saved ? "saved" : "default"] : [],
      [MEMBER]: ["default"],
    },
    awaiting: essay.presented,
    final: !essay.presented,
    moves,
    statuses: {
      [HUMAN_REF]: essay.presented ? ["pendingExternalScoring"] : [],
      [MEMBER]: ["final"],
    },
  };
};

/**
 * The situations the shown space must reach.
 */
const shownSituations = [
  "a save of a member never presented is refused, and stores nothing",
  "a presented member's save is submitted at the end",
  "a presented member never saved is submitted at its defaults",
  "a member never presented has no attempt, and its sitting is final",
  "a presented human-scored essay waits for its score, and its sitting awaits evaluation",
] as const;

type ShownSituation = (typeof shownSituations)[number];

/**
 * The situations a case reaches, read from the rule's verdicts.
 *
 * @param expected - The rule's verdicts.
 */
const shownSituationsOf = (expected: ShownExpected) => {
  const reached = new Set<ShownSituation>();
  if (expected.moves.includes("refused")) {
    reached.add("a save of a member never presented is refused, and stores nothing");
  }

  const essay = expected.attempts[HUMAN_REF];
  if (essay.includes("saved")) {
    reached.add("a presented member's save is submitted at the end");
  }

  if (essay.includes("default")) {
    reached.add("a presented member never saved is submitted at its defaults");
  }

  reached.add(
    expected.final
      ? "a member never presented has no attempt, and its sitting is final"
      : "a presented human-scored essay waits for its score, and its sitting awaits evaluation",
  );

  return [...reached];
};

/**
 * One shown case: a fresh child's sitting of the shown test, taken by the test runtime's own take
 * (`takeSitting`), entered, which presents {@link MEMBER}; then each move on the essay through the
 * test runtime's own programs (`presentItem`, `saveTestItem`), its outcome held to the rule, a
 * refused save to name "Shown before saved" and to leave the essay with no save; then the end with
 * its finish (`finishTest`), and each member's attempts, their statuses and the sitting's
 * finality held to the rule.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdShown = (c: ShownCase, child: string, note: (situation: ShownSituation) => void) =>
  Effect.gen(function* hold() {
    const expected = shownExpectedOf(c);
    for (const situation of shownSituationsOf(expected)) {
      note(situation);
    }

    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const sitting = { child, stage: toSittingKey(1n) };
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: SHOWN_TEST, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the sitting, as the take writes it`);

    const entered = yield* db.workload.startTest.once({
      facts: {},
      params: { ...sitting, item: MEMBER },
    });
    assert.strictEqual(entered._tag, "accepted", `${c.name}: the entry`);

    const began = Option.getOrThrow(Arr.head(Arr.fromIterable(entered.reads.entered))).at;
    const essaySaves = Effect.map(
      db.workload.savesOf.once({ facts: {}, params: { child } }),
      (sittings) =>
        Arr.fromIterable(sittings)
          .flatMap(({ saves }) => Arr.fromIterable(saves))
          .filter(({ path }) => path === HUMAN),
    );

    for (const [i, move] of c.moves.entries()) {
      const want = expected.moves[i];
      const what = `${c.name}: move ${String(i + 1)}, ${move} the essay`;
      if (move === "present") {
        const presented = yield* db.workload.presentItem.once({
          facts: {},
          params: { ...sitting, item: HUMAN_REF },
        });
        assert.strictEqual(presented._tag, want, what);
      } else {
        const values = yield* responseParamsOf({
          RESPONSE: {
            baseType: "string",
            cardinality: "single",
            values: [{ baseType: "string", value: shownText }],
          },
        });
        const outcome = yield* Effect.result(
          db.workload.saveTestItem.once({
            facts: {},
            params: { ...sitting, given: toBrowserReading(began), item: HUMAN_REF, ...values },
          }),
        );
        if (want === "refused") {
          assert.isTrue(
            Result.isFailure(outcome) &&
              outcome.failure._tag === "refused" &&
              refusedLawsOf(outcome.failure.refused).some(
                ({ law }) =>
                  law.kind === "contained" &&
                  law.from.relation === "SavedMember" &&
                  law.to.relation === "PresentedMember",
              ),
            `${what}: refused by "Shown before saved", got ${Formatter.format(outcome)}`,
          );
          assert.deepStrictEqual<unknown>(
            yield* essaySaves,
            [],
            `${what}: the refused save stores nothing`,
          );
        } else {
          assert.strictEqual(Result.getOrThrow(outcome)._tag, want, what);
        }
      }
    }

    const awaitingNow = Effect.map(
      db.workload.awaitingEvaluationsOf.once({ facts: {}, params: { child } }),
      (rows) => Arr.fromIterable(rows).some((row) => row.stage === sitting.stage),
    );
    const unsettledNow = Effect.map(
      db.workload.unsettledSittingsOf.once({ facts: {}, params: { child } }),
      (rows) => Arr.fromIterable(rows).some((row) => row.stage === sitting.stage),
    );
    assert.isFalse(yield* awaitingNow, `${c.name}: an open sitting awaits no evaluation`);

    const ended = yield* db.workload.finishTest.once({
      facts: {},
      params: { ...sitting, part: "part" },
    });
    assert.strictEqual(ended.kind, "accepted", `${c.name}: the end and its finish`);

    const attempts = Arr.fromIterable(
      yield* db.workload.attemptsOf.once({ facts: {}, params: { child } }),
    );
    const strings = stringsOf(
      yield* db.workload.snapshotSinglesOf.once({ facts: {}, params: { child } }),
    );
    const statuses = Arr.fromIterable(
      yield* db.workload.statusesOf.once({ facts: {}, params: { child } }),
    );
    const finals = Arr.fromIterable(
      yield* db.workload.finalsOf.once({ facts: {}, params: { child } }),
    );
    const submittedOf = (path: string) =>
      attempts
        .filter((row) => row.package === PACKAGE && row.path === path)
        .map((row) => {
          const held = strings.filter(
            (value) =>
              value.path === path &&
              value.n === row.n &&
              value.at === row.at &&
              value.variable === "RESPONSE",
          );

          if (held.length === 0) {
            return "default";
          }

          return Option.getOrThrow(Arr.head(held)).value === shownText
            ? "saved"
            : assert.fail(`${c.name}: an attempt of ${Formatter.format(held)}`);
        });
    const statusesAt = (path: string) =>
      statuses
        .filter((row) => row.package === PACKAGE && row.path === path)
        .map((row) => row.status);
    const awaiting = yield* awaitingNow;
    assert.deepStrictEqual<unknown>(
      {
        attempts: { [HUMAN_REF]: submittedOf(HUMAN), [MEMBER]: submittedOf(SHORT) },
        awaiting,
        final: finals.some((row) => row.stage === sitting.stage),
        statuses: { [HUMAN_REF]: statusesAt(HUMAN), [MEMBER]: statusesAt(SHORT) },
      },
      {
        attempts: expected.attempts,
        awaiting: expected.awaiting,
        final: expected.final,
        statuses: expected.statuses,
      },
      `${c.name}: every member's attempts and their statuses after the end, whether the sitting is final, and whether it awaits evaluation`,
    );
    assert.strictEqual(
      awaiting,
      yield* unsettledNow,
      `${c.name}: an ended sitting awaits evaluation exactly where it holds an attempt not final (UnsettledSitting), the definition AwaitingEvaluation replaces`,
    );
  });

/**
 * A test that names its members, in order: the shown test's, or a linear test's.
 */
type EntryTest = typeof SHOWN_TEST | typeof LINEAR_TEST | typeof LINEAR_TOGETHER_TEST;

/**
 * A member of an entry test, by its item ref.
 */
type EntryMember = typeof MEMBER | typeof SAVED | typeof HUMAN_REF;

/**
 * The item ref no entry test holds.
 */
const NOBODY = "nobody";

/**
 * An entry of an entry case: at the member an item ref names (`startTest` or `resumeTest` bound
 * to `namedEntries`), or where its candidate left the sitting (`startTest` bound to
 * `firstEntries` at the first entry, `resumeTest` bound to `lastEntries` after it).
 */
type Entry =
  | Readonly<{ kind: "named"; item: EntryMember | typeof NOBODY }>
  | Readonly<{ kind: "resumed" }>;

const enteredAt = (item: EntryMember | typeof NOBODY): Entry => ({ item, kind: "named" });

const resumedEntry: Entry = { kind: "resumed" };

/**
 * An entry case: a fresh child's sitting of `test`, entered as each of `entries` says, in order,
 * the sitting suspended between each two; then, where every entry was accepted, a save of the
 * member the last one presented.
 */
type EntryCase = Readonly<{ name: string; test: EntryTest; entries: readonly Entry[] }>;

/**
 * Each entry test's members, in its order.
 */
const entryMembers = {
  [LINEAR_TEST]: [MEMBER, SAVED],
  [LINEAR_TOGETHER_TEST]: [MEMBER, SAVED],
  [SHOWN_TEST]: [MEMBER, HUMAN_REF],
} as const satisfies Record<EntryTest, readonly EntryMember[]>;

/**
 * Each entry test member's item document, its item session's path.
 */
const entryDocuments = {
  [HUMAN_REF]: HUMAN,
  [MEMBER]: SHORT,
  [SAVED]: OTHER,
} as const satisfies Record<EntryMember, string>;

/**
 * The most entries a case makes: three, the longest walk any rule of the entries reads, a start,
 * a move on and a move back ("Linear never back" in a simultaneous part, whose moving on submits
 * nothing).
 */
const mostEntries = 3;

/**
 * A law an entry breaks: "Linear in order" or "In turn", by the relations its containment reads,
 * or "Linear never back", by its check.
 */
type EntryLaw =
  | Readonly<{ kind: "contained"; from: "LinearPreceding"; to: "PresentedMember" }>
  | Readonly<{ kind: "contained"; from: "MovedOn"; to: "AttemptedMember" }>
  | Readonly<{ kind: "check"; name: "Linear_never_back" }>;

type EntryVerdict =
  | Readonly<{ kind: "accepted"; item: EntryMember }>
  | Readonly<{ kind: "unchanged" }>
  | Readonly<{ kind: "refused"; law: EntryLaw }>;

/**
 * What the entry rule holds of a case: each entry's verdict, the member an accepted one presents,
 * up to the first that is not accepted, and the member the save after the last presents, where
 * every one was accepted.
 */
type EntryExpected = Readonly<{
  entries: readonly EntryVerdict[];
  saved: Option.Option<EntryMember>;
}>;

/**
 * What a sitting's entries so far leave the next one to be judged by: the members they presented,
 * and the one presented last, none before the first.
 */
type EntryState = Readonly<{ presented: readonly EntryMember[]; last: Option.Option<EntryMember> }>;

/**
 * The state of a sitting no entry has entered: nothing presented, nothing last.
 */
const unentered = (): EntryState => ({ last: Option.none(), presented: [] });

/**
 * One entry judged: its verdict, and the state it leaves, the next presented where it is accepted,
 * else the state before it.
 */
type EntryStep = Readonly<{ verdict: EntryVerdict; state: EntryState }>;

/**
 * One entry judged by the entry rule, after the entries that left `state`:
 *
 * - An entry presents the member its entry names. A named one names its item ref; a resumed one names
 *   the member last presented, where a candidate session showed one, else the test's first
 *   (`lastEntries`, `firstEntries`: QTI leaves where a delivery starts and resumes to it, §2.8.2).
 *   An entry naming no member of the sitting's test enters nothing.
 * - In a nonlinear part every named member is presented: "the candidate is free to navigate to any
 *   item in the test at any time" (the overview, from TestPart's `navigation-mode`, Table
 *   5.159.4).
 * - In a linear part "the candidate [is restricted] to attempt each item in turn" (Table 5.159.4):
 *   every member before the one presented was presented, else "Linear in order" refuses it, so the
 *   start presents the first member; and in an individual part a resumption at a member after the
 *   one last presented, which has no attempt, is refused by "In turn" (moving on submits), so it
 *   presents the member the candidate is on. In a simultaneous part moving on submits nothing
 *   ("each item session passes between the interacting and suspended states only", Table 5.159.5),
 *   so a resumption at the next member presents it. In either, a resumption at a member before the
 *   one last presented is refused by "Linear never back" ("Once the candidate moves on they are not
 *   permitted to return").
 *
 * @param test - The sitting's test.
 * @param state - What the entries before it left.
 * @param entry - The entry.
 * @returns Its verdict, and the state it leaves.
 */
const entryStepOf = (test: EntryTest, state: EntryState, entry: Entry): EntryStep => {
  const members: readonly EntryMember[] = entryMembers[test];
  const linear = test !== SHOWN_TEST;
  const wanted =
    entry.kind === "named"
      ? entry.item
      : Option.getOrElse(state.last, () => Option.getOrThrow(Arr.head(members)));
  const found = Arr.findFirst(members, (member) => member === wanted);
  if (Option.isNone(found)) {
    return { state, verdict: { kind: "unchanged" } };
  }

  const item = found.value;

  if (linear && members.slice(0, members.indexOf(item)).some((m) => !state.presented.includes(m))) {
    return {
      state,
      verdict: {
        kind: "refused",
        law: { from: "LinearPreceding", kind: "contained", to: "PresentedMember" },
      },
    };
  }

  if (
    linear &&
    Option.exists(state.last, (last) => members.indexOf(item) < members.indexOf(last))
  ) {
    return {
      state,
      verdict: { kind: "refused", law: { kind: "check", name: "Linear_never_back" } },
    };
  }

  if (test === LINEAR_TEST && Option.exists(state.last, (last) => item !== last)) {
    return {
      state,
      verdict: {
        kind: "refused",
        law: { from: "MovedOn", kind: "contained", to: "AttemptedMember" },
      },
    };
  }

  return {
    state: { last: Option.some(item), presented: Arr.append(state.presented, item) },
    verdict: { item, kind: "accepted" },
  };
};

/**
 * The entry rule over a case, a fold of {@link entryStepOf} over its entries, up to the first it
 * does not accept; then a save of the member the last entry presented is accepted ("Shown before
 * saved"), where every one was accepted.
 *
 * @param c - The case.
 */
const entryExpectedOf = (c: EntryCase): EntryExpected => {
  const walk = (state: EntryState, at: number, verdicts: readonly EntryVerdict[]): EntryExpected =>
    Option.match(Arr.get(c.entries, at), {
      onNone: (): EntryExpected => ({ entries: verdicts, saved: state.last }),
      onSome: (entry): EntryExpected => {
        const step = entryStepOf(c.test, state, entry);
        const entries = Arr.append(verdicts, step.verdict);

        return step.verdict.kind === "accepted"
          ? walk(step.state, at + 1, entries)
          : { entries, saved: Option.none() };
      },
    });

  return walk(unentered(), 0, []);
};

/**
 * An entry of a sitting of a test whose members are `members`: at one of them, at
 * {@link NOBODY}, or where its candidate left it, shrinking toward the test's first member.
 *
 * @param members - The test's members, in its order.
 */
const entryOf =
  (members: readonly EntryMember[]): Gen<Entry> =>
  (source) => {
    const at = source.draw(int(0, members.length + 1));

    return at > members.length
      ? resumedEntry
      : enteredAt(Option.getOrElse(Arr.get(members, at), () => NOBODY));
  };

/**
 * The entries of a case of `test` after `made`, which left `state`: one drawn, then, where the rule
 * accepts it and the case has made fewer than {@link mostEntries}, more or none. A case ends at its
 * first entry the rule does not accept, since the hold runs a case's entries only until then and a
 * later one would run nothing; every entry drawn is held to the database's own verdict, so one the
 * rule accepts or refuses wrongly fails where it stands.
 *
 * @param test - The sitting's test.
 * @param state - What the entries made left.
 * @param made - The entries made so far.
 */
const entriesFrom =
  (test: EntryTest, state: EntryState, made: readonly Entry[]): Gen<readonly Entry[]> =>
  (source) => {
    const entry = source.draw(entryOf(entryMembers[test]));
    const step = entryStepOf(test, state, entry);
    const entries = Arr.append(made, entry);

    return step.verdict.kind === "accepted" && entries.length < mostEntries && source.draw(boolean)
      ? source.draw(entriesFrom(test, step.state, entries))
      : entries;
  };

/**
 * An entry test by its part's modes, each pair of TestPart's `navigation-mode` and
 * `submission-mode` the suite publishes an entry test under (Tables 5.159.4 and 5.159.5): a
 * nonlinear part, the shown test's, simultaneous; or a linear part, individual or simultaneous.
 */
const entryTest: Gen<EntryTest> = (source) => {
  if (!source.draw(boolean)) {
    return SHOWN_TEST;
  }

  return source.draw(boolean) ? LINEAR_TOGETHER_TEST : LINEAR_TEST;
};

/**
 * An entry's words in a case's name.
 *
 * @param entry - The entry.
 */
const entryName = (entry: Entry) =>
  entry.kind === "named" ? `at ${entry.item}` : "where its candidate left it";

/**
 * The entry family: a sitting of each entry test, entered by every walk of up to
 * {@link mostEntries} entries, each at one of its members, at {@link NOBODY} or where its candidate
 * left it, that ends at its first entry the rule does not accept: 52 walks of the shown test, 28
 * of the linear individual one and 36 of the linear simultaneous one, 116 cases.
 */
const entrySpace: Gen<EntryCase> = (source) => {
  const test = source.draw(entryTest);
  const entries = source.draw(entriesFrom(test, unentered(), []));

  return { entries, name: `${test}: ${entries.map(entryName).join(", then ")}`, test };
};

/**
 * The situations the entry space must reach.
 */
const entrySituations = [
  "a nonlinear resumption presents the member it names, and a save of it is accepted",
  "a nonlinear start presents the member it names",
  "a start where its candidate left it presents the first member",
  "a resumption where its candidate left it presents the member last presented",
  "an entry naming no member of its test enters nothing",
  "a linear start at a member after the first is refused",
  "a linear resumption at a member after the one it is on is refused",
  "a linear resumption at a member before the one it is on is refused",
  "a linear resumption at the member it is on presents it",
  "a linear simultaneous resumption at its next member presents it, moving on submitting nothing",
] as const;

type EntrySituation = (typeof entrySituations)[number];

/**
 * The situations one entry of a case reaches, read from its verdict, its place and the member the
 * entry before it presented.
 *
 * @param c - The case.
 * @param expected - The rule's verdicts.
 * @param at - The entry's place.
 * @param verdict - Its verdict.
 */
const entrySituationsAt = (
  c: EntryCase,
  expected: EntryExpected,
  at: number,
  verdict: EntryVerdict,
): readonly EntrySituation[] => {
  if (verdict.kind === "unchanged") {
    return ["an entry naming no member of its test enters nothing"];
  }

  if (verdict.kind === "refused") {
    if (verdict.law.kind === "check") {
      return ["a linear resumption at a member before the one it is on is refused"];
    }

    return [
      verdict.law.from === "LinearPreceding"
        ? "a linear start at a member after the first is refused"
        : "a linear resumption at a member after the one it is on is refused",
    ];
  }

  const entry = Option.getOrThrow(Arr.get(c.entries, at));
  if (entry.kind === "resumed") {
    return [
      at === 0
        ? "a start where its candidate left it presents the first member"
        : "a resumption where its candidate left it presents the member last presented",
    ];
  }

  const before = Arr.get(expected.entries, at - 1);
  if (Option.isNone(before)) {
    return c.test === SHOWN_TEST ? ["a nonlinear start presents the member it names"] : [];
  }

  if (c.test === SHOWN_TEST) {
    return at === expected.entries.length - 1 && Option.isSome(expected.saved)
      ? ["a nonlinear resumption presents the member it names, and a save of it is accepted"]
      : [];
  }

  return [
    before.value.kind === "accepted" && before.value.item !== verdict.item
      ? "a linear simultaneous resumption at its next member presents it, moving on submitting nothing"
      : "a linear resumption at the member it is on presents it",
  ];
};

/**
 * The situations a case reaches: each of its entries'.
 *
 * @param c - The case.
 * @param expected - The rule's verdicts.
 */
const entrySituationsOf = (c: EntryCase, expected: EntryExpected): readonly EntrySituation[] =>
  Arr.dedupe(
    expected.entries.flatMap((verdict, at) => entrySituationsAt(c, expected, at, verdict)),
  );

/**
 * One entry case: a fresh child's sitting of the case's test, taken by the test runtime's own take
 * (`takeSitting`); each entry, the first a start (`startTest` at the member it names,
 * `startFirstTest` at the sitting's first) and each after it a resumption (`resumeTest` at the
 * member it names, `resumeLastTest` where its candidate left the sitting), its outcome held to the
 * table, a refusal to name its law, and an accepted one's candidate session to present the member
 * the table says (`presentationsOf`); the sitting suspended (`suspendTest`) before each entry but
 * the first; then, where every entry was accepted, a save (`saveTestItem`) of the member the last
 * one presented, held to be accepted.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdEntry = (c: EntryCase, child: string, note: (situation: EntrySituation) => void) =>
  Effect.gen(function* hold() {
    const expected = entryExpectedOf(c);
    for (const situation of entrySituationsOf(c, expected)) {
      note(situation);
    }

    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const sitting = { child, stage: toSittingKey(1n) };
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: c.test, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the sitting, as the take writes it`);

    for (const [i, want] of expected.entries.entries()) {
      const entry = Option.getOrThrow(Arr.get(c.entries, i));
      const what = `${c.name}: entry ${String(i + 1)}, ${entry.kind === "named" ? `at ${entry.item}` : "where its candidate left it"}`;
      if (i > 0) {
        const suspended = yield* db.workload.suspendTest.once({ facts: {}, params: sitting });
        assert.strictEqual(suspended._tag, "accepted", `${what}: the suspension before it`);
      }

      const named = entry.kind === "named" ? Option.some(entry.item) : Option.none();
      const entered = yield* Effect.result(
        i === 0
          ? Option.match(named, {
              onNone: () => db.workload.startFirstTest.once({ facts: {}, params: sitting }),
              onSome: (item) =>
                db.workload.startTest.once({ facts: {}, params: { ...sitting, item } }),
            })
          : Option.match(named, {
              onNone: () => db.workload.resumeLastTest.once({ facts: {}, params: sitting }),
              onSome: (item) =>
                db.workload.resumeTest.once({ facts: {}, params: { ...sitting, item } }),
            }),
      );
      if (want.kind === "refused") {
        assert.isTrue(
          Result.isFailure(entered) &&
            entered.failure._tag === "refused" &&
            refusedLawsOf(entered.failure.refused).some(({ law }) =>
              want.law.kind === "check"
                ? law.kind === "check" && law.name === want.law.name
                : law.kind === "contained" &&
                  law.from.relation === want.law.from &&
                  law.to.relation === want.law.to,
            ),
          `${what}: refused by ${Formatter.format(want.law)}, got ${Formatter.format(entered)}`,
        );
      } else {
        assert.strictEqual(Result.getOrThrow(entered)._tag, want.kind, what);
      }

      if (want.kind === "accepted") {
        const presentations = Arr.fromIterable(
          yield* db.workload.presentationsOf.once({ facts: {}, params: { child } }),
        );
        assert.deepStrictEqual<unknown>(
          presentations
            .filter((row) => row.stage === sitting.stage && row.k === BigInt(i))
            .map((row) => row.path),
          [entryDocuments[want.item]],
          `${what}: its candidate session presents ${want.item}`,
        );
      }
    }

    if (Option.isNone(expected.saved)) {
      return;
    }

    const item = expected.saved.value;
    const values = yield* responseParamsOf({
      RESPONSE: {
        baseType: "string",
        cardinality: "single",
        values: [{ baseType: "string", value: shownText }],
      },
    });
    const saved = yield* db.workload.saveTestItem.once({
      facts: {},
      params: { ...sitting, given: toBrowserReading(0n), item, ...values },
    });
    assert.strictEqual(
      saved._tag,
      "accepted",
      `${c.name}: a save of ${item}, the member entered at`,
    );
  });

/**
 * A supersede case: a timed sitting's member saved in time, then saved again the case's offset past
 * its deadline, by the database's stamp, negative for a later save before the deadline.
 */
type SupersedeCase = Readonly<{ name: string; pastMicros: bigint }>;

/**
 * The budget a supersede case's candidate session begins with, two seconds: the first save lands a
 * second into it, and the later one at the case's offset past it, each at the instant the case
 * states on the moved clock.
 */
const supersedeBudgetMicros = 2_000_000n;

/**
 * How many odd seconds past the deadline the supersede box's sweep holds: the in-flight grace's
 * whole seconds, so its last is one short of twice the grace.
 */
const sweepSeconds = Number(inFlightGraceMicros / oneSecond);

/**
 * The supersede box: the later save at every offset of three bounded runs, the microseconds the
 * rule's verdict turns at and the span between: the deadline's edge (a microsecond before it, at
 * it, a microsecond past it), the in-flight grace's edge (its last microsecond but one, its last,
 * and the first past it), and a sweep of every odd second from one past the deadline to one short
 * of twice the grace past it, so every offset from the deadline to twice the grace lies within a
 * second of a case: 16 cases. The first save lands a second into the two-second budget, so every
 * later save comes after it.
 */
const supersedeSpace: Gen<SupersedeCase> = map(
  oneOf([
    map(int(-1, 1), BigInt),
    map(int(-1, 1), (micros) => inFlightGraceMicros + BigInt(micros)),
    map(int(0, sweepSeconds - 1), (step) => BigInt(2 * step + 1) * oneSecond),
  ]),
  (pastMicros): SupersedeCase => ({
    name: `the later save ${String(pastMicros)} µs past the deadline`,
    pastMicros,
  }),
);

/**
 * The two saves' texts: the in-time one, and the later one that would supersede it.
 */
const supersedeTexts = { first: "12", later: "125" } as const;

/**
 * The supersede table: the database is the clock. A save that arrives by its session's deadline and
 * the in-flight grace past it ({@link inFlightGraceMicros}) is admitted, the latest winning; one
 * that arrives after it is refused by "Response in time"; and the end submits the latest save
 * admitted (the close, `#ledger/finish.ts`). The browser's reading `given`, every save's its
 * session's beginning here, decides nothing.
 *
 * @param c - The case.
 */
const supersedeExpectedOf = (c: SupersedeCase) =>
  c.pastMicros <= inFlightGraceMicros
    ? ({ later: "accepted", submitted: supersedeTexts.later } as const)
    : ({ later: "refused", submitted: supersedeTexts.first } as const);

/**
 * The situations the supersede space must reach: each verdict, and each at the instant the rule
 * turns.
 */
const supersedeSituations = [
  "a later save within the grace supersedes the in-time one",
  "a later save past the grace is refused, and the in-time one is submitted",
  "a later save before the deadline supersedes the in-time one",
  "a later save at the grace's last microsecond supersedes the in-time one",
  "a later save a microsecond past the grace is refused",
] as const;

type SupersedeSituation = (typeof supersedeSituations)[number];

/**
 * One supersede case: a fresh child's sitting of the timed test, taken by the test runtime's own
 * take (`takeSitting`), entered with the case's budget, which presents {@link MEMBER}; its save of
 * the first text a second into the session; then, at the case's offset past the deadline, its save
 * of the later text, held to the table; then, a second later, the end with its finish, and the
 * member's one attempt held to submit the text the table says. Every instant is the moved clock's:
 * the take at {@link clockStart}, the entry a second after it.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdSupersede = (
  c: SupersedeCase,
  child: string,
  note: (situation: SupersedeSituation) => void,
) =>
  Effect.gen(function* hold() {
    const want = supersedeExpectedOf(c);
    note(
      want.later === "accepted"
        ? "a later save within the grace supersedes the in-time one"
        : "a later save past the grace is refused, and the in-time one is submitted",
    );
    if (c.pastMicros < 0n) {
      note("a later save before the deadline supersedes the in-time one");
    }

    if (c.pastMicros === inFlightGraceMicros) {
      note("a later save at the grace's last microsecond supersedes the in-time one");
    }

    if (c.pastMicros === inFlightGraceMicros + 1n) {
      note("a later save a microsecond past the grace is refused");
    }

    const { at, db } = yield* clockedDb;
    const sitting = { child, stage: toSittingKey(1n) };
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: TIMED_TEST, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the sitting, as the take writes it`);

    const began = clockStart + oneSecond;
    const entered = yield* at(
      began,
      db.workload.startTimedTest.once({
        facts: {},
        params: { ...sitting, item: MEMBER, remaining: supersedeBudgetMicros },
      }),
    );
    assert.deepStrictEqual<unknown>(
      { at: entryInstantsOf(entered.reads), kind: entered._tag },
      { at: [began], kind: "accepted" },
      `${c.name}: the timed entry, at the instant the case states`,
    );

    const saveOf = (text: string) =>
      Effect.gen(function* saveText() {
        const values = yield* responseParamsOf({
          RESPONSE: {
            baseType: "string",
            cardinality: "single",
            values: [{ baseType: "string", value: text }],
          },
        });

        return yield* Effect.result(
          db.workload.saveTestItem.once({
            facts: {},
            params: { ...sitting, given: toBrowserReading(began), item: MEMBER, ...values },
          }),
        );
      });
    const first = yield* at(began + oneSecond, saveOf(supersedeTexts.first));
    assert.isTrue(
      Result.isSuccess(first) && first.success._tag === "accepted",
      `${c.name}: the in-time save, got ${Formatter.format(first)}`,
    );

    const arrives = began + supersedeBudgetMicros + c.pastMicros;
    const later = yield* at(arrives, saveOf(supersedeTexts.later));
    if (want.later === "accepted") {
      assert.isTrue(
        Result.isSuccess(later) && later.success._tag === "accepted",
        `${c.name}: the later save admitted, got ${Formatter.format(later)}`,
      );
    } else {
      assert.isTrue(
        Result.isFailure(later) &&
          later.failure.kind === "refused" &&
          refusedBy(later.failure.refused, ["Response in time"]),
        `${c.name}: the later save refused by "Response in time", got ${Formatter.format(later)}`,
      );
    }

    const ended = yield* at(
      arrives + oneSecond,
      db.workload.finishTest.once({ facts: {}, params: { ...sitting, part: "part" } }),
    );
    assert.strictEqual(ended._tag, "accepted", `${c.name}: the end and its finish`);

    const attempts = Arr.fromIterable(
      yield* db.workload.attemptsOf.once({ facts: {}, params: { child } }),
    ).filter((row) => row.package === PACKAGE && row.path === SHORT);
    const strings = stringsOf(
      yield* db.workload.snapshotSinglesOf.once({ facts: {}, params: { child } }),
    );
    assert.deepStrictEqual<unknown>(
      attempts.map((row) =>
        strings
          .filter(
            (value) =>
              value.path === SHORT &&
              value.n === row.n &&
              value.at === row.at &&
              value.variable === "RESPONSE",
          )
          .map((value) => value.value),
      ),
      [[want.submitted]],
      `${c.name}: the end submits the latest save admitted`,
    );
  });

/**
 * How a presence case's first candidate session ends at its last sign of presence: the candidate's
 * pause there (a beacon, then a suspension, in one transaction), or a closed tab, a beacon there
 * and then `absence` microseconds of no sign before the application suspends the session it finds
 * abandoned.
 */
type PresenceEnding =
  | Readonly<{ kind: "pause" }>
  | Readonly<{ absence: number; kind: "closedTab" }>;

/**
 * A presence case: a fresh child's sitting of the timed test, its first candidate session begun
 * with `budget` microseconds, its last sign of presence `sign` microseconds in, and how it ends
 * there, each instant on the moved clock and stated from the session's beginning; where the
 * suspension is accepted, the candidate resumes a second after it.
 */
type PresenceCase = Readonly<{
  budget: number;
  ending: PresenceEnding;
  name: string;
  sign: number;
}>;

/**
 * Every presence case: a budget of up to two seconds or up to ten minutes; its last sign at the
 * deadline's own microsecond or one on either side half the draws, else anywhere from a microsecond
 * in to two seconds past the deadline; and a closed tab of up to ten minutes two draws in three,
 * shrinking toward it, else a pause.
 */
const presenceSpace: Gen<PresenceCase> = (source) => {
  const budget = source.draw(oneOf([int(2, 2_000_000), int(2, 600_000_000)]));
  const sign = source.draw(boolean)
    ? budget + source.draw(int(-1, 1))
    : source.draw(int(1, budget + 2_000_000));
  const ending = source.draw(
    weighted<PresenceEnding>([
      [2, map(int(1, 600_000_000), (absence): PresenceEnding => ({ absence, kind: "closedTab" }))],
      [1, constant<PresenceEnding>({ kind: "pause" })],
    ]),
  );
  const ends = ending.kind === "pause" ? "a pause" : `a closed tab of ${String(ending.absence)} µs`;

  return {
    budget,
    ending,
    name: `a budget of ${String(budget)} µs, its last sign at ${String(sign)} µs, then ${ends}`,
    sign,
  };
};

/**
 * The presence table: a candidate session is charged up to its last sign of presence (its start, a
 * beacon, a presentation, a response): the time after it, a closed tab's, is no time the candidate
 * used (H10). So a pause, which carries a beacon, is charged to the pause; a session suspended
 * after a closed tab is charged to its last beacon, and resumes with the rest, even where the
 * deadline passed while the tab was closed; a last sign at the deadline's own microsecond is
 * charged the whole budget, and resumes with none left; and a session whose last sign is past its
 * deadline is refused its suspension by "Suspended in time" (Table 7.40), the test allowing no late
 * submission, whether the candidate's pause or the application's suspension asks for it.
 *
 * @param c - The case.
 */
const presenceExpectedOf = (c: PresenceCase) =>
  c.sign > c.budget
    ? ({ kind: "refused", law: "Suspended in time" } as const)
    : ({ kind: "charged to the last sign" } as const);

/**
 * The situations the presence space must reach.
 */
const presenceSituations = [
  "a pause charged to the pause",
  "a closed tab's time not charged",
  "a closed tab across the deadline resumes with the rest",
  "a last sign at the deadline's own microsecond charged the whole budget",
  "a sign past the deadline refused its suspension",
  "a pause past the deadline refused",
  "an item's duration ends at the last sign of presence",
] as const;

type PresenceSituation = (typeof presenceSituations)[number];

/**
 * The situations a presence case reaches, read off the case and what the table expects of it.
 *
 * @param c - The case.
 */
const presenceSituationsOf = (c: PresenceCase): readonly PresenceSituation[] => {
  if (presenceExpectedOf(c).kind === "refused") {
    return [
      "a sign past the deadline refused its suspension",
      ...(c.ending.kind === "pause" ? ["a pause past the deadline refused" as const] : []),
    ];
  }

  return [
    "an item's duration ends at the last sign of presence",
    c.ending.kind === "pause" ? "a pause charged to the pause" : "a closed tab's time not charged",
    ...(c.ending.kind === "closedTab" && c.sign + c.ending.absence > c.budget
      ? ["a closed tab across the deadline resumes with the rest" as const]
      : []),
    ...(c.sign === c.budget
      ? ["a last sign at the deadline's own microsecond charged the whole budget" as const]
      : []),
  ];
};

/**
 * One presence case: a fresh child's sitting of the timed test, taken by the test runtime's own
 * take (`takeSitting`), entered with the case's budget; then its ending, held to the table; and,
 * where the suspension is accepted, a resumption a second after it, whose budget is held to the
 * first budget less the time the table charges, from the session's start to its last sign of
 * presence, and the member the start presented, whose built-in `duration` (the CQPM window's part)
 * is held to the same time: a closed tab's time counts against neither the budget nor a child's
 * rate. Every instant is the moved clock's: the take at {@link clockStart}, the entry a second
 * after it.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdPresence = (
  c: PresenceCase,
  child: string,
  note: (situation: PresenceSituation) => void,
) =>
  Effect.gen(function* hold() {
    const want = presenceExpectedOf(c);
    for (const situation of presenceSituationsOf(c)) {
      note(situation);
    }

    const { at, db, presence } = yield* clockedDb;
    const sitting = { child, stage: toSittingKey(1n) };
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: TIMED_TEST, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the sitting, as the take writes it`);

    const budget = BigInt(c.budget);
    const began = clockStart + oneSecond;
    const entered = yield* at(
      began,
      db.workload.startTimedTest.once({
        facts: {},
        params: { ...sitting, item: MEMBER, remaining: budget },
      }),
    );
    assert.deepStrictEqual<unknown>(
      { at: entryInstantsOf(entered.reads), kind: entered._tag },
      { at: [began], kind: "accepted" },
      `${c.name}: the timed entry, at the instant the case states`,
    );

    const sign = began + BigInt(c.sign);
    const suspension = c.ending.kind === "pause" ? sign : sign + BigInt(c.ending.absence);
    if (c.ending.kind === "pause") {
      const paused = yield* Effect.result(
        at(sign, presence.workload.pauseTest.once({ facts: {}, params: sitting })),
      );
      assert.isTrue(
        want.kind === "refused"
          ? Result.isFailure(paused) &&
              paused.failure.kind === "refused" &&
              refusedBy(paused.failure.refused, [want.law])
          : Result.isSuccess(paused) && paused.success.kind === "accepted",
        `${c.name}: the pause, ${want.kind === "refused" ? `refused by ${want.law}` : "accepted"}, got ${Formatter.format(paused)}`,
      );
    } else {
      const beaconed = yield* at(
        sign,
        presence.workload.beaconTest.once({ facts: {}, params: sitting }),
      );
      assert.strictEqual(beaconed._tag, "accepted", `${c.name}: the beacon`);

      const suspended = yield* Effect.result(
        at(suspension, db.workload.suspendTest.once({ facts: {}, params: sitting })),
      );
      assert.isTrue(
        want.kind === "refused"
          ? Result.isFailure(suspended) &&
              suspended.failure.kind === "refused" &&
              refusedBy(suspended.failure.refused, [want.law])
          : Result.isSuccess(suspended) && suspended.success.kind === "accepted",
        `${c.name}: the suspension, ${want.kind === "refused" ? `refused by ${want.law}` : "accepted"}, got ${Formatter.format(suspended)}`,
      );
    }

    if (want.kind === "refused") {
      return;
    }

    const resumed = yield* at(
      suspension + oneSecond,
      db.workload.resumeTest.once({
        facts: {},
        params: { ...sitting, item: MEMBER },
      }),
    );
    assert.strictEqual(resumed._tag, "accepted", `${c.name}: the resumption`);

    const budgets = Arr.fromIterable(
      yield* db.workload.budgetsOf.once({ facts: {}, params: { child } }),
    );
    assert.deepStrictEqual<unknown>(
      budgets.filter((row) => row.k === 1n).map((row) => String(row.remaining)),
      [String(budget - BigInt(c.sign))],
      `${c.name}: the resumption's budget, the first less the time to the last sign of presence`,
    );

    const durations = Arr.fromIterable(
      yield* db.workload.durationsOf.once({ facts: {}, params: { child } }),
    ).filter((row) => row.package === PACKAGE && row.path === SHORT);
    assert.deepStrictEqual<unknown>(
      durations.map((row) => String(row.micros)),
      [String(c.sign)],
      `${c.name}: the member's duration, from its presentation at the start to the last sign of presence`,
    );
  });

/**
 * An item session's control and state, as the showing rule states them for one session at one
 * checkpoint: the control it is delivered under, its attempts, whether it is closed, and the
 * attempts its max-attempts leaves it, none under 0 and for an adaptive item.
 */
type SessionWant = Readonly<{
  control: SessionControl;
  attempts: bigint;
  closed: boolean;
  left: Option.Option<bigint>;
}>;

/**
 * Every item session of a case's child at one checkpoint, by its item's path, as the rule states
 * it.
 */
type Checkpoint = readonly (readonly [string, SessionWant])[];

/**
 * A test the showing family takes: the test of inherited item-session controls
 * ({@link SHOWING_TEST}), whose part, sections and item refs each write some settings, or the
 * untimed test, which writes none, as metis's converted tests do.
 */
type ShowingTest = typeof SHOWING_TEST | typeof UNTIMED_TEST;

/**
 * A member of a showing test, by its item ref.
 */
type ShowingRef = typeof MEMBER | typeof SAVED | typeof MEMBER_REF | typeof DRAFT_REF;

/**
 * The settings a scope's `qti-item-session-control` writes, each it states and none it leaves to
 * the scopes around it.
 */
type ScopeControl = Readonly<Partial<SessionControl>>;

/**
 * A scope of a test that may hold an item-session control (information model §7.19: a test part,
 * a section or an item ref), with the settings its control writes.
 */
type Scope = Readonly<{ kind: "part" | "section" | "ref"; writes: ScopeControl }>;

/**
 * A test's scopes as its document nests them: its part or a section, holding its sections and item
 * refs in document order; or an item ref, with its item's document, its item session's path.
 */
type ScopeNode =
  | Readonly<{ kind: "part" | "section"; writes: ScopeControl; holds: readonly ScopeNode[] }>
  | Readonly<{ kind: "ref"; ref: ShowingRef; path: string; writes: ScopeControl }>;

/**
 * Each showing test's scopes as its document writes them: the showing test's part writing
 * max-attempts 1 and show-solution true, its outer section show-feedback true, around
 * {@link MEMBER}, which writes show-feedback and show-solution false, {@link SAVED}, which writes
 * none, and the inner section, writing show-feedback false, around {@link MEMBER_REF}, which writes
 * none, and {@link DRAFT_REF}, which writes max-attempts 0 ({@link showingTestXml}); the untimed
 * test's part, section and two item refs writing none ({@link testXml}).
 */
const showingScopes = {
  [SHOWING_TEST]: {
    holds: [
      {
        holds: [
          {
            kind: "ref",
            path: SHORT,
            ref: MEMBER,
            writes: { showFeedback: false, showSolution: false },
          },
          { kind: "ref", path: OTHER, ref: SAVED, writes: {} },
          {
            holds: [
              { kind: "ref", path: MEMBER_MIN, ref: MEMBER_REF, writes: {} },
              { kind: "ref", path: DRAFT_MIN, ref: DRAFT_REF, writes: { maxAttempts: 0n } },
            ],
            kind: "section",
            writes: { showFeedback: false },
          },
        ],
        kind: "section",
        writes: { showFeedback: true },
      },
    ],
    kind: "part",
    writes: { maxAttempts: 1n, showSolution: true },
  },
  [UNTIMED_TEST]: {
    holds: [
      {
        holds: [
          { kind: "ref", path: SHORT, ref: MEMBER, writes: {} },
          { kind: "ref", path: OTHER, ref: SAVED, writes: {} },
        ],
        kind: "section",
        writes: {},
      },
    ],
    kind: "part",
    writes: {},
  },
} as const satisfies Record<ShowingTest, ScopeNode>;

/**
 * A member of a showing test: its item ref, its item session's path, and the scopes that hold it,
 * outermost first, ending at its own item ref.
 */
type ShowingMember = Readonly<{ ref: ShowingRef; path: string; scopes: readonly Scope[] }>;

/**
 * The members a test's scope holds, in document order, each with the scopes around it.
 *
 * @param node - The scope.
 * @param around - The scopes around it, outermost first.
 */
const showingMembersOf = (node: ScopeNode, around: readonly Scope[]): readonly ShowingMember[] =>
  node.kind === "ref"
    ? [
        {
          path: node.path,
          ref: node.ref,
          scopes: [...around, { kind: "ref", writes: node.writes }],
        },
      ]
    : node.holds.flatMap((held) =>
        showingMembersOf(held, [...around, { kind: node.kind, writes: node.writes }]),
      );

/**
 * A showing test's members, in document order.
 *
 * @param test - The test.
 */
const membersOfShowing = (test: ShowingTest) => showingMembersOf(showingScopes[test], []);

/**
 * The member a showing sitting is entered at, its test's first.
 *
 * @param test - The test.
 */
const showingEntryOf = (test: ShowingTest) =>
  Option.getOrThrow(Arr.head(membersOfShowing(test))).ref;

/**
 * QTI's item-session control where no scope writes a setting (information model Tables 7.19.1 to
 * 7.19.3): max-attempts 1 ("If it is unspecified it is treated as 1 for non-adaptive items"),
 * show-feedback false, show-solution false.
 */
const qtiDefaults = {
  maxAttempts: 1n,
  showFeedback: false,
  showSolution: false,
} as const satisfies SessionControl;

/**
 * The settings an item-session control states, each read from the nearest scope that writes it.
 */
const controlSettings = [
  "maxAttempts",
  "showFeedback",
  "showSolution",
] as const satisfies readonly (keyof SessionControl)[];

/**
 * The control a member is delivered under (information model §7.19): each setting the nearest
 * scope's that writes it, its own item ref's, then each section's from the innermost out, then its
 * part's, else QTI's default.
 *
 * @param scopes - The scopes around the member, outermost first.
 */
const inheritedControlOf = (scopes: readonly Scope[]): SessionControl => ({
  maxAttempts: Option.getOrElse(
    Arr.findLast(scopes, (scope) => Option.fromUndefinedOr(scope.writes.maxAttempts)),
    () => qtiDefaults.maxAttempts,
  ),
  showFeedback: Option.getOrElse(
    Arr.findLast(scopes, (scope) => Option.fromUndefinedOr(scope.writes.showFeedback)),
    () => qtiDefaults.showFeedback,
  ),
  showSolution: Option.getOrElse(
    Arr.findLast(scopes, (scope) => Option.fromUndefinedOr(scope.writes.showSolution)),
    () => qtiDefaults.showSolution,
  ),
});

/**
 * A showing case: an item stage of the non-adaptive text entry {@link SHORT} or the adaptive draw
 * item, under the control its decision states, attempted as far as the rule lets it be
 * ({@link stageAttemptsOf}); or a sitting of a showing test, taken and entered at its first member,
 * then each member of `answered` presented and answered, in document order, and ended where
 * `ended`.
 */
type ShowingCase =
  | Readonly<{ kind: "stage"; name: string; adaptive: boolean; control: SessionControl }>
  | Readonly<{
      kind: "sitting";
      name: string;
      test: ShowingTest;
      answered: readonly ShowingRef[];
      ended: boolean;
    }>;

/**
 * An item stage's case of the showing family.
 */
type StageShowing = Extract<ShowingCase, { kind: "stage" }>;

/**
 * The fewest max-attempts an item stage's control states: 1, since its decision states at least one
 * ("Some attempt", the check beside the ledger's StageControl), no stage taking max-attempts 0.
 */
const leastStageAttempts = 1;

/**
 * The most max-attempts an item stage's control states: 3, as the served-item suite's review box
 * reaches, enough for a limit above 1 to stay open past an attempt.
 */
const mostStageAttempts = 3;

/**
 * The item stage's item: the adaptive draw item, or the non-adaptive text entry.
 *
 * @param c - The case.
 */
const stagePathOf = (c: StageShowing) => (c.adaptive ? drawPathOf(true) : SHORT);

/**
 * The attempts an item stage takes, as far as the rule lets it be attempted: the adaptive draw item
 * two, whatever its max-attempts, the reveal its response processing makes at the first and the
 * completion it sets at the second ({@link drawXmlOf}); a non-adaptive item every attempt its
 * max-attempts allows.
 *
 * @param c - The case.
 */
const stageAttemptsOf = (c: StageShowing): bigint => (c.adaptive ? 2n : c.control.maxAttempts);

/**
 * An item session's want by the rule (information model Table 7.19.1): closed where its sitting
 * ended, the end of its test part ending its every attempt (§2.2.4: "in response to some expected
 * event, such as the end of a test"); else, for an adaptive item, where it completed ("For adaptive
 * items, the value of max-attempts is ignored as the number of attempts is limited by the value of
 * the completionStatus built-in outcome variable"); else where its attempts reach a max-attempts
 * above 0 ("A value of 0 indicates no limit"). Its attempts left are what a non-adaptive item's
 * max-attempts above 0 leaves, none otherwise.
 *
 * @param session - The session's control, its attempts, whether its item is adaptive and
 *   completed, and whether its sitting ended.
 */
const sessionWantOf = (
  session: Readonly<{
    control: SessionControl;
    attempts: bigint;
    adaptive: boolean;
    completed: boolean;
    ended: boolean;
  }>,
): SessionWant => {
  const limits = !session.adaptive && session.control.maxAttempts > 0n;
  const spent = session.adaptive
    ? session.completed
    : limits && session.attempts >= session.control.maxAttempts;

  return {
    attempts: session.attempts,
    closed: session.ended || spent,
    control: session.control,
    left: limits ? Option.some(session.control.maxAttempts - session.attempts) : Option.none(),
  };
};

/**
 * A sitting's case of the showing family.
 */
type SittingShowing = Extract<ShowingCase, { kind: "sitting" }>;

/**
 * What an item stage's one session is at each checkpoint, by the rule: after the begin, then after
 * each attempt, under its decision's control, the draw item completed from its second attempt on.
 *
 * @param c - The case.
 */
const stageCheckpointsOf = (c: StageShowing): readonly Checkpoint[] =>
  Array.from({ length: Number(stageAttemptsOf(c)) + 1 }, (_, k): Checkpoint => [
    [
      stagePathOf(c),
      sessionWantOf({
        adaptive: c.adaptive,
        attempts: BigInt(k),
        completed: k > 1,
        control: c.control,
        ended: false,
      }),
    ],
  ]);

/**
 * What a sitting's item sessions are at each checkpoint, by the rule: after the take, after each
 * answer, then after the end where the sitting ends; its members under the controls their scopes
 * give them ({@link inheritedControlOf}), each answered member with its one attempt, and at the end
 * every presented member's attempt ended too, its entry member's among them (§2.2.4; an attempt
 * begins at a member's first presentation), every member never presented with none.
 *
 * @param c - The case.
 */
const sittingCheckpointsOf = (c: SittingShowing): readonly Checkpoint[] => {
  const entry = showingEntryOf(c.test);
  const members = membersOfShowing(c.test);
  const at = (answered: readonly ShowingRef[], ended: boolean): Checkpoint =>
    members.map(({ path, ref, scopes }): readonly [string, SessionWant] => [
      path,
      sessionWantOf({
        adaptive: false,
        attempts: answered.includes(ref) || (ended && ref === entry) ? 1n : 0n,
        completed: false,
        control: inheritedControlOf(scopes),
        ended,
      }),
    ]);

  return [
    ...Array.from({ length: c.answered.length + 1 }, (_, k) => at(c.answered.slice(0, k), false)),
    ...(c.ended ? [at(c.answered, true)] : []),
  ];
};

/**
 * What each of a case's item sessions is at each checkpoint, by the rule.
 *
 * @param c - The case.
 */
const showingCheckpointsOf = (c: ShowingCase): readonly Checkpoint[] =>
  c.kind === "stage" ? stageCheckpointsOf(c) : sittingCheckpointsOf(c);

/**
 * An item stage of the showing family: the adaptive draw item or the text entry, under every
 * control of max-attempts {@link leastStageAttempts} to {@link mostStageAttempts}, show-feedback
 * and show-solution.
 */
const showingStage: Gen<ShowingCase> = (source) => {
  const adaptive = source.draw(boolean);
  const control: SessionControl = {
    maxAttempts: BigInt(source.draw(int(leastStageAttempts, mostStageAttempts))),
    showFeedback: source.draw(boolean),
    showSolution: source.draw(boolean),
  };

  return {
    adaptive,
    control,
    kind: "stage",
    name: `${adaptive ? "an adaptive" : "a non-adaptive"} item stage, max-attempts ${String(control.maxAttempts)}, show-feedback ${String(control.showFeedback)}, show-solution ${String(control.showSolution)}`,
  };
};

/**
 * A sitting of the showing family: the showing test or the untimed one, each of its members
 * answered or not, in document order, and ended or not.
 */
const showingSitting: Gen<ShowingCase> = (source) => {
  const test: ShowingTest = source.draw(boolean) ? UNTIMED_TEST : SHOWING_TEST;
  const answered = membersOfShowing(test).flatMap(({ ref }) => (source.draw(boolean) ? [ref] : []));
  const ended = source.draw(boolean);

  return {
    answered,
    ended,
    kind: "sitting",
    name: `${test}, ${answered.length === 0 ? "nothing answered" : `${answered.join(", ")} answered`}${ended ? ", then ended" : ""}`,
    test,
  };
};

/**
 * The showing family: every item stage (2 items by 12 controls) and every sitting (the showing
 * test's 16 sets of answered members and the untimed test's 4, each ended or not): 64 cases.
 */
const showingSpace: Gen<ShowingCase> = (source) =>
  source.draw(boolean) ? source.draw(showingSitting) : source.draw(showingStage);

/**
 * The situations the showing space must reach.
 */
const showingSituations = [
  "an item stage under its decision's control",
  "a setting from the item ref's own control",
  "a setting from the section that holds it",
  "the inner section's setting over the outer's",
  "a setting from the part",
  "QTI's defaults where no scope writes one",
  "feedback shown while attempts remain",
  "feedback hidden once closed under show-feedback false",
  "feedback shown once closed under show-feedback true",
  "the solution once closed under show-solution true",
  "marks after the last attempt with feedback hidden",
  "a limit above 1 open until its last attempt",
  "max-attempts 0 open after an attempt",
  "an adaptive item open past its max-attempts until completed",
  "the end closes every member",
] as const;

type ShowingSituation = (typeof showingSituations)[number];

/**
 * A situation where it holds, none where it does not.
 *
 * @param holds - Whether it holds.
 * @param situation - The situation.
 */
const whereHolds = (holds: boolean, situation: ShowingSituation): readonly ShowingSituation[] =>
  holds ? [situation] : [];

/**
 * Where each setting of a member's control comes from: its own item ref, the section that holds it
 * (an inner one over an outer one that writes it too), its part, or QTI's default.
 *
 * @param scopes - The scopes around the member, outermost first.
 */
const settingSourcesOf = (scopes: readonly Scope[]): readonly ShowingSituation[] =>
  controlSettings.flatMap((setting): readonly ShowingSituation[] =>
    Option.match(
      Arr.findLastIndex(scopes, (scope) => Object.hasOwn(scope.writes, setting)),
      {
        onNone: (): readonly ShowingSituation[] => ["QTI's defaults where no scope writes one"],
        onSome: (at): readonly ShowingSituation[] => {
          const { kind } = Option.getOrThrow(Arr.get(scopes, at));
          if (kind === "ref") {
            return ["a setting from the item ref's own control"];
          }

          if (kind === "part") {
            return ["a setting from the part"];
          }

          return [
            "a setting from the section that holds it",
            ...whereHolds(
              scopes
                .slice(0, at)
                .some((outer) => outer.kind === "section" && Object.hasOwn(outer.writes, setting)),
              "the inner section's setting over the outer's",
            ),
          ];
        },
      },
    ),
  );

/**
 * The situations a case reaches, read from the case and the rule's checkpoints.
 *
 * @param c - The case.
 * @param checkpoints - What the rule states of its item sessions at each checkpoint.
 */
const showingSituationsOf = (
  c: ShowingCase,
  checkpoints: readonly Checkpoint[],
): readonly ShowingSituation[] => {
  const adaptive = c.kind === "stage" && c.adaptive;
  const endAt = c.kind === "sitting" && c.ended ? checkpoints.length - 1 : checkpoints.length;
  const ofCase: readonly ShowingSituation[] =
    c.kind === "stage"
      ? [
          "an item stage under its decision's control",
          ...whereHolds(
            c.adaptive && c.control.maxAttempts < stageAttemptsOf(c),
            "an adaptive item open past its max-attempts until completed",
          ),
          ...whereHolds(
            !c.adaptive && c.control.maxAttempts > 1n,
            "a limit above 1 open until its last attempt",
          ),
        ]
      : [
          ...membersOfShowing(c.test).flatMap(({ scopes }) => settingSourcesOf(scopes)),
          ...whereHolds(c.ended, "the end closes every member"),
        ];
  const ofSessions = checkpoints.flatMap((sessions, k) =>
    sessions.flatMap(([, want]): readonly ShowingSituation[] => [
      ...whereHolds(!want.closed && want.attempts > 0n, "feedback shown while attempts remain"),
      ...whereHolds(
        want.closed && !want.control.showFeedback,
        "feedback hidden once closed under show-feedback false",
      ),
      ...whereHolds(
        want.closed && want.control.showFeedback,
        "feedback shown once closed under show-feedback true",
      ),
      ...whereHolds(
        want.closed && want.control.showSolution,
        "the solution once closed under show-solution true",
      ),
      ...whereHolds(
        want.closed && k < endAt && want.attempts > 0n && !want.control.showFeedback,
        "marks after the last attempt with feedback hidden",
      ),
      ...whereHolds(
        !adaptive && want.control.maxAttempts === 0n && want.attempts > 0n && !want.closed,
        "max-attempts 0 open after an attempt",
      ),
    ]),
  );

  return Arr.dedupe([...ofCase, ...ofSessions]);
};

/**
 * What a review of a session shows by the rule (§1 of BL-FINISH's Showing note): feedback while it
 * is open, else where its show-feedback is true; marks where feedback shows or it closed; the
 * solution once closed, where its show-solution is true.
 *
 * @param want - The session's want.
 * @returns What its review shows.
 */
const showsOfWant = ({ closed, control }: SessionWant): ReviewShows => {
  const feedback = !closed || control.showFeedback;

  return { feedback, marks: feedback || closed, solution: closed && control.showSolution };
};

/**
 * Each item session's pairs in the order of its item's path.
 *
 * @param pairs - Each pair, by its item's path.
 * @returns The pairs, by path.
 */
const byPath = <A>(pairs: readonly (readonly [string, A])[]) =>
  Arr.sort(
    pairs,
    Order.mapInput(Order.String, ([path]: readonly [string, A]) => path),
  );

/**
 * One showing case: a fresh child's item stage, begun with its decision's control, validating no
 * response (validate-responses governs what an attempt may submit, Table 7.19.7, nothing a review
 * shows), and attempted as {@link stageAttemptsOf} says, the draw item's attempts ended by its
 * button with no point ticked and graded, the text entry's host rows with no response; or its
 * sitting, taken by the test runtime's own take, entered at its first member, then each answered
 * member presented (the first already is) and answered, then, where the case ends it, ended with
 * its finish (`finishTest`, the end and its outcome processing in one write, as the runtime
 * submits); after the begin or the take, after each attempt or answer and after the end, every item
 * session of the child is read as every application reads it (`sessionsOf`, the ledger's
 * `sessionControlOf`), and its control, its attempts, whether it is closed, its attempts left and
 * what its review shows (`sessionFactsOf`, `reviewShowsOf`) are held to the rule ({@link
 * showingCheckpointsOf}, {@link showsOfWant}).
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdShowing = (c: ShowingCase, child: string, note: (situation: ShowingSituation) => void) =>
  Effect.gen(function* hold() {
    const checkpoints = showingCheckpointsOf(c);
    for (const situation of showingSituationsOf(c, checkpoints)) {
      note(situation);
    }

    const { suite } = yield* SuiteLogin;
    const db = yield* Db.open(suite.roles.result_runner, {});
    const stage = 1n;
    const sitting = { child, stage };
    const checkpoint = (k: number) =>
      Effect.gen(function* read() {
        const rows = Arr.fromIterable(
          yield* db.workload.sessionsOf.once({ facts: {}, params: { child } }),
        );
        const got = yield* Effect.all(
          rows.map((row) =>
            sessionFactsOf(row.control).pipe(Effect.map((facts) => [row.path, facts] as const)),
          ),
        );
        const want = checkpoints[k] ?? [];
        assert.deepStrictEqual<unknown>(
          got.map(([path, facts]) => [
            path,
            {
              attempts: facts.session.attempts,
              closed: facts.session.closed,
              control: facts.control,
              left: facts.session.left,
              shows: reviewShowsOf(facts),
            },
          ]),
          byPath(want).map(([path, session]) => [
            path,
            { ...session, shows: showsOfWant(session) },
          ]),
          `${c.name}, at checkpoint ${String(k)}: every item session's control, state and review`,
        );
      });

    if (c.kind === "stage") {
      const path = stagePathOf(c);
      const key = { child, n: 0n, package: PACKAGE, path };
      const begun = yield* db.workload.begin.once({
        facts: {
          insert: {
            StageControl: rowsOf("StageControl", [
              { child, stage, ...c.control, validateResponses: false },
            ]),
          },
        },
        params: { child, package: PACKAGE, path, seed: SEED, stage },
      });
      assert.strictEqual(begun.kind, "accepted", `${c.name}: the item stage, begun`);
      yield* checkpoint(0);

      for (const [at] of checkpoints.slice(1).entries()) {
        yield* db.workload.facts.once({
          facts: {
            insert: {
              Attempt: rowsOf("Attempt", [key]),
              ProcessedAttempt: rowsOf("ProcessedAttempt", []),
              ResponseSnapshot: rowsOf("ResponseSnapshot", [{ ...key, kind: "attempt" }]),
              SnapshotMultipleIdentifier: rowsOf("SnapshotMultipleIdentifier", []),
              SnapshotSingleBoolean: rowsOf(
                "SnapshotSingleBoolean",
                c.adaptive ? [{ ...key, value: true, variable: "DRAWN" }] : [],
              ),
              SnapshotSingleFloat: rowsOf("SnapshotSingleFloat", []),
              SnapshotSingleString: rowsOf("SnapshotSingleString", []),
            },
          },
          params: {},
        });

        if (c.adaptive) {
          yield* db.workload.grade.once({ facts: {}, params: key });
        }

        yield* checkpoint(at + 1);
      }

      return;
    }

    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: c.test, seed: DECISION },
    });
    assert.strictEqual(taken.kind, "accepted", `${c.name}: the sitting, as the take writes it`);
    yield* checkpoint(0);

    const first = showingEntryOf(c.test);
    const entered = yield* db.workload.startTest.once({
      facts: {},
      params: { ...sitting, item: first },
    });
    assert.strictEqual(entered.kind, "accepted", `${c.name}: the entry at ${first}`);

    const began = Option.getOrThrow(Arr.head(Arr.fromIterable(entered.reads.entered))).at;
    const values = yield* responseParamsOf({
      RESPONSE: {
        baseType: "string",
        cardinality: "single",
        values: [{ baseType: "string", value: controlTexts.long }],
      },
    });
    for (const [at, item] of c.answered.entries()) {
      if (item !== first) {
        const presented = yield* db.workload.presentItem.once({
          facts: {},
          params: { ...sitting, item },
        });
        assert.strictEqual(presented.kind, "accepted", `${c.name}: the presentation of ${item}`);
      }

      const answered = yield* db.workload.answerTestItem.once({
        facts: {},
        params: { ...sitting, given: BrowserReading(began), item, next: [], ...values },
      });
      assert.strictEqual(answered.kind, "accepted", `${c.name}: the answer of ${item}`);
      yield* checkpoint(at + 1);
    }

    if (!c.ended) {
      return;
    }

    const ended = yield* db.workload.finishTest.once({
      facts: {},
      params: { ...sitting, part: "part" },
    });
    assert.strictEqual(ended.kind, "accepted", `${c.name}: the end and its finish`);
    yield* checkpoint(c.answered.length + 1);
  });

/**
 * A case's Db over the moved clock, as {@link clockedDb} opens it.
 */
type ClockedDb = Effect.Success<typeof clockedDb>;

/**
 * A fresh child's sitting of the untimed test, taken by the test runtime's own take
 * (`takeSitting`) at {@link clockStart} and entered a second after it, `began`: its member
 * {@link MEMBER} on screen from the instant its first candidate session began, the entry's, which
 * the case states and reads back; with the case's Db over the moved clock and the `at` that states
 * its next instant.
 *
 * @param name - The case's name, for its assertions.
 * @param child - The run's fresh child.
 */
const enteredSitting = (name: string, child: string) =>
  Effect.gen(function* enter() {
    const { at, db, presence } = yield* clockedDb;
    const sitting = { child, stage: toSittingKey(1n) };
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: UNTIMED_TEST, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${name}: the sitting, as the take writes it`);

    const began = clockStart + oneSecond;
    const entered = yield* at(
      began,
      db.workload.startTest.once({
        facts: {},
        params: { ...sitting, item: MEMBER },
      }),
    );
    assert.deepStrictEqual<unknown>(
      { at: entryInstantsOf(entered.reads), kind: entered._tag },
      { at: [began], kind: "accepted" },
      `${name}: the entry, at the instant the case states`,
    );

    return { at, began, db, presence, sitting } as const;
  });

/**
 * A presence window by its ends, half-open in microseconds on the database's clock: `[first, last
 *
 * - 1 µs)`.
 */
type Window = readonly [start: bigint, end: bigint];

/**
 * What a sitting's presence reads say after a case: its windows, by their start; the present time
 * of each question visit with any, keyed by the visit's instant, summed over its UTC days, so two
 * reads are one where they credit each visit alike, whatever order the read returns its rows in
 * (`presentTimesOf` returns them by its key, the day and the time before the visit); and its last
 * beacon.
 */
type PresenceReads = Readonly<{
  credits: ReadonlyMap<bigint, bigint>;
  last: bigint;
  windows: readonly Window[];
}>;

/**
 * A sitting's presence reads, through the suite's readers of `Presence`, `PresentTime` and
 * `LastPresence`, one child's at a time.
 *
 * @param db - The case's Db.
 * @param child - The case's child.
 */
const presenceReadsOf = (db: ClockedDb["db"], child: string) =>
  Effect.gen(function* read() {
    const windows = Arr.fromIterable(
      yield* db.workload.windowsOf.once({ facts: {}, params: { child } }),
    ).map((row): Window => [row.from, row.to]);
    const credits = new Map<bigint, bigint>();
    for (const row of yield* db.workload.presentTimesOf.once({ facts: {}, params: { child } })) {
      credits.set(row.at, (credits.get(row.at) ?? 0n) + BigInt(row.micros.toString()));
    }
    const last = Option.getOrThrow(
      Arr.head(
        Arr.fromIterable(yield* db.workload.lastPresencesOf.once({ facts: {}, params: { child } })),
      ),
    ).at;

    return {
      credits,
      last,
      windows,
    } satisfies PresenceReads;
  });

/**
 * A move of a presence-window case: a beacon, the candidate's pause (a beacon, then a suspension,
 * in one transaction), the application's suspension of a session it finds abandoned, or a
 * resumption at {@link MEMBER}.
 */
type WindowMoveKind = "beacon" | "pause" | "resume" | "suspend";

/**
 * A step of a presence-window case: its move, `gap` microseconds after the step before it, or after
 * the sitting's entry for the first.
 */
type WindowStep = Readonly<{ gap: number; move: WindowMoveKind }>;

/**
 * A presence-window case: its steps on a fresh child's untimed sitting, entered, its first member
 * on screen from the entry.
 */
type WindowCase = Readonly<{ name: string; steps: readonly WindowStep[] }>;

/**
 * A gap between two steps of a presence-window case, in microseconds: up to a tenth of a second
 * two draws in seven, anywhere within the grace two in seven, the grace exactly, a microsecond past
 * it, or far past it, one draw in seven each; never none, so every move has an instant of its own.
 */
const windowGapOf: Gen<number> = weighted([
  [2, int(1, Number(tenth))],
  [2, int(1, Number(presenceGraceMicros) - 1)],
  [1, constant(Number(presenceGraceMicros))],
  [1, constant(Number(presenceGraceMicros) + 1)],
  [1, int(Number(presenceGraceMicros) + 1, 60_000_000)],
]);

/**
 * A move of a sitting with an open candidate session: a beacon two draws in five, shrinking toward
 * it, the candidate's pause two in five, or the application's suspension.
 */
const openMoveOf: Gen<WindowMoveKind> = weighted<WindowMoveKind>([
  [2, constant<WindowMoveKind>("beacon")],
  [2, constant<WindowMoveKind>("pause")],
  [1, constant<WindowMoveKind>("suspend")],
]);

/**
 * A move of a suspended sitting: its resumption three draws in four, shrinking toward it, else a
 * beacon, which finds no open candidate session.
 */
const suspendedMoveOf: Gen<WindowMoveKind> = weighted<WindowMoveKind>([
  [3, constant<WindowMoveKind>("resume")],
  [1, constant<WindowMoveKind>("beacon")],
]);

/**
 * Whether a presence-window case's sitting has an open candidate session after these steps: its
 * entry opened one, a pause or a suspension closes it, a resumption opens it again, and a beacon
 * changes nothing.
 *
 * @param steps - The steps so far.
 */
const openAfter = (steps: readonly WindowStep[]) =>
  Option.match(
    Arr.findLast(steps, ({ move }) => move !== "beacon"),
    { onNone: () => true, onSome: ({ move }) => move === "resume" },
  );

/**
 * Every presence-window case: a beacon first, so the sitting has a window to read, then up to five
 * steps, each a move its standing allows, every gap drawn.
 */
const windowSpace: Gen<WindowCase> = (source) => {
  const steps: WindowStep[] = [{ gap: source.draw(windowGapOf), move: "beacon" }];
  const more = source.draw(int(0, 5));
  for (let step = 0; step < more; step += 1) {
    steps.push({
      gap: source.draw(windowGapOf),
      move: source.draw(openAfter(steps) ? openMoveOf : suspendedMoveOf),
    });
  }

  return {
    name: `presence: ${steps.map(({ gap, move }) => `${move} ${String(gap)} µs on`).join(", ")}`,
    steps,
  };
};

/**
 * A presence-window move, through the test runtime's own program for it, at the instant the case
 * last stated: the kind of its outcome.
 *
 * @param db - The case's runner Db.
 * @param presence - The case's presence Db.
 * @param sitting - The case's sitting.
 * @param move - The move.
 */
const windowMoveOf = (
  db: ClockedDb["db"],
  presence: ClockedDb["presence"],
  sitting: Readonly<{ child: string; stage: bigint }>,
  move: WindowMoveKind,
) =>
  Effect.gen(function* windowMove() {
    switch (move) {
      case "beacon": {
        return (yield* presence.workload.beaconTest.once({ facts: {}, params: sitting }))._tag;
      }
      case "pause": {
        return (yield* presence.workload.pauseTest.once({ facts: {}, params: sitting }))._tag;
      }
      case "resume": {
        return (yield* db.workload.resumeTest.once({
          facts: {},
          params: { ...sitting, item: MEMBER },
        }))._tag;
      }
      case "suspend": {
        return (yield* db.workload.suspendTest.once({ facts: {}, params: sitting }))._tag;
      }
    }
  });

/**
 * The grace on the database's clock, in microseconds, as the suite reads it.
 */
const grace = presenceGraceMicros;

/**
 * The microseconds of one UTC day.
 */
const dayMicros = 86_400_000_000n;

/**
 * The windows a sitting's beacons at these readings leave, by the presence rule stated apart from
 * the put, for readings sent in any order: the readings sorted, each run of them whose gaps are
 * each within the grace one window, `[first, last + 1 µs)`.
 *
 * @param readings - The beacons' readings.
 */
const windowsOfReadings = (readings: readonly bigint[]): readonly Window[] => {
  const sorted = [...new Set(readings)].toSorted((a, b) => (a < b ? -1 : 1));
  const runs: [bigint, bigint][] = [];
  for (const reading of sorted) {
    const run = runs.at(-1);
    if (run !== undefined && reading - run[1] <= grace) {
      run[1] = reading;
    } else {
      runs.push([reading, reading]);
    }
  }

  return runs.map(([first, last]): Window => [first, last + 1n]);
};

/**
 * The sum of microseconds.
 *
 * @param parts - The microseconds to add.
 */
const sumOf = (parts: Iterable<bigint>) => {
  let sum = 0n;
  for (const part of parts) {
    sum += part;
  }

  return sum;
};

/**
 * The UTC day a microsecond of the database's clock falls in, as its date's ISO 8601 text, the
 * value a `date` reads as.
 *
 * @param micros - The microsecond, since the Unix epoch.
 */
const utcDayOf = (micros: bigint) =>
  new Date(Number((micros / dayMicros) * 86_400_000n)).toISOString().slice(0, 10);

/**
 * A window's credit from `at` on, by UTC day: from its first beacon to its last, each day's part.
 *
 * @param windows - The sitting's windows.
 * @param at - The presentation on screen throughout, from its instant.
 */
const creditByDayOf = (windows: readonly Window[], at: bigint) => {
  const days = new Map<string, bigint>();
  for (const [start, end] of windows) {
    let from = start < at ? at : start;
    const to = end - 1n;
    while (from < to) {
      const dayEnd = (from / dayMicros + 1n) * dayMicros;
      const part = (to < dayEnd ? to : dayEnd) - from;
      const day = utcDayOf(from);
      days.set(day, (days.get(day) ?? 0n) + part);
      from = dayEnd;
    }
  }

  return days;
};

/**
 * A presence-window case's move with the instant it is made, in microseconds after the sitting's
 * entry, and the kind of outcome its program gives.
 */
type WindowMove = Readonly<{
  after: bigint;
  move: WindowMoveKind;
  outcome: "accepted" | "unchanged";
}>;

/**
 * What a presence-window case's moves give and its reads must say after them, every instant in
 * microseconds after the sitting's entry: each move's outcome; the windows; the present time of
 * each question visit with any, by the visit's instant; and the last beacon.
 */
type WindowExpected = Readonly<{
  credits: readonly (readonly [visit: bigint, micros: bigint])[];
  last: bigint;
  moves: readonly WindowMove[];
  windows: readonly Window[];
}>;

/**
 * The presence-window table, a serial reference stated apart from the programs, by the owner's
 * presence design (2026-11-23) and PresentTime's statement in `#ledger/delivery.ts`:
 *
 * - Every move is accepted but a beacon of a suspended sitting, which finds no open candidate
 *   session, so it writes nothing and reads back `unchanged`.
 * - An open session's beacon, a pause's among them, puts a window, and the windows are
 *   {@link windowsOfReadings}'s of those beacons' instants: a run whose gaps are each within the
 *   grace one window, `[first, last + 1 µs)`, whatever falls between them.
 * - A question visit is a presentation, the entry's and each resumption's, its span running to the
 *   sitting's next moment (a pause, a suspension or a resumption; a beacon is none) or, for the one
 *   on screen at the sitting's latest moment, unended. A visit is credited each window's part from
 *   its first beacon to its last that lies in its span, so a suspension's time and a closed tab's
 *   after the last beacon are credited to nothing, and a visit credited nothing has no row.
 * - The last beacon is the latest beacon a window holds.
 *
 * @param c - The case.
 */
const windowExpectedOf = (c: WindowCase): WindowExpected => {
  const moves: WindowMove[] = [];
  for (const [step, { gap, move }] of c.steps.entries()) {
    moves.push({
      after: (moves.at(-1)?.after ?? 0n) + BigInt(gap),
      move,
      outcome: move === "beacon" && !openAfter(c.steps.slice(0, step)) ? "unchanged" : "accepted",
    });
  }

  const beacons = moves
    .filter(
      ({ move, outcome }) => (move === "beacon" || move === "pause") && outcome === "accepted",
    )
    .map(({ after }) => after);
  const windows = windowsOfReadings(beacons);
  const moments = [0n, ...moves.filter(({ move }) => move !== "beacon").map(({ after }) => after)];
  const visits = [0n, ...moves.filter(({ move }) => move === "resume").map(({ after }) => after)];
  const credits = visits.flatMap((visit) => {
    const next = Option.fromUndefinedOr(moments.find((moment) => moment > visit));
    const micros = sumOf(
      windows.map(([start, end]) => {
        const from = start > visit ? start : visit;
        const to = Option.match(next, {
          onNone: () => end - 1n,
          onSome: (moment) => (end - 1n < moment ? end - 1n : moment),
        });

        return from < to ? to - from : 0n;
      }),
    );

    return micros > 0n ? [[visit, micros] as const] : [];
  });

  return {
    credits,
    last: Option.getOrThrow(Arr.last(beacons)),
    moves,
    windows,
  };
};

/**
 * The situations the presence-window space must reach.
 */
const windowSituations = [
  "a window grown within the grace",
  "a gap of exactly the grace joins",
  "a gap past the grace opens a window",
  "an overlapping window refused, an adjacent one admitted",
  "a pause's suspended time credited to nothing",
  "a closed tab's tail credited to nothing",
  "a beacon of a suspended sitting writes nothing",
] as const;

type WindowSituation = (typeof windowSituations)[number];

/**
 * Whether a pause is followed by its resumption with one window running from before the pause to
 * past the resumption, the suspended time between them inside it and credited to nothing.
 *
 * @param want - What a case's table expects.
 * @param at - The pause's place among its moves.
 */
const pausedInsideWindow = (want: WindowExpected, at: number) => {
  const paused = Option.getOrThrow(Arr.get(want.moves, at)).after;
  const resumed = Arr.findFirst(want.moves.slice(at + 1), ({ move }) => move !== "beacon");

  return Option.exists(
    resumed,
    ({ after, move }) =>
      move === "resume" && want.windows.some(([start, end]) => start <= paused && after < end - 1n),
  );
};

/**
 * The situations a presence-window case reaches, read off what its table expects.
 *
 * @param want - What the case's table expects.
 */
const windowSituationsOf = (want: WindowExpected): readonly WindowSituation[] => {
  const beacons = want.moves
    .filter(
      ({ move, outcome }) => (move === "beacon" || move === "pause") && outcome === "accepted",
    )
    .map(({ after }) => after);
  const gaps = Arr.zip(beacons, beacons.slice(1)).map(([earlier, later]) => later - earlier);

  return [
    "an overlapping window refused, an adjacent one admitted",
    ...(gaps.some((gap) => gap < grace) ? ["a window grown within the grace" as const] : []),
    ...(gaps.some((gap) => gap === grace) ? ["a gap of exactly the grace joins" as const] : []),
    ...(want.windows.length > 1 ? ["a gap past the grace opens a window" as const] : []),
    ...(want.moves.some(({ move }, at) => move === "pause" && pausedInsideWindow(want, at))
      ? ["a pause's suspended time credited to nothing" as const]
      : []),
    ...(want.moves.some(({ move }) => move === "suspend")
      ? ["a closed tab's tail credited to nothing" as const]
      : []),
    ...(want.moves.some(({ outcome }) => outcome === "unchanged")
      ? ["a beacon of a suspended sitting writes nothing" as const]
      : []),
  ];
};

/**
 * One presence-window case, held to {@link windowExpectedOf}: its moves, each at the instant the
 * table states and with the outcome it states, then its reads; then a window written as host rows
 * from its first window's start to a microsecond past that window's end, overlapping it and no copy
 * of it (a copy is the same fact, which the write leaves unchanged), refused by Presence's key,
 * since no two windows of a sitting overlap, and one from its latest window's end, admitted, a
 * window being half-open.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdWindow = (c: WindowCase, child: string, note: (situation: WindowSituation) => void) =>
  Effect.gen(function* hold() {
    const want = windowExpectedOf(c);
    for (const situation of windowSituationsOf(want)) {
      note(situation);
    }

    const { at, began, db, presence, sitting } = yield* enteredSitting(c.name, child);
    for (const { after, move, outcome } of want.moves) {
      const moved = yield* at(began + after, windowMoveOf(db, presence, sitting, move));
      assert.strictEqual(moved, outcome, `${c.name}: the ${move} at ${String(after)}`);
    }

    assert.deepStrictEqual<unknown>(
      yield* presenceReadsOf(db, child),
      {
        credits: new Map(want.credits.map(([visit, micros]) => [began + visit, micros])),
        last: began + want.last,
        windows: want.windows.map(([start, end]) => [began + start, began + end]),
      },
      `${c.name}: the windows, each visit's present time and the last beacon`,
    );

    const windowAt = ([start, end]: Window) =>
      Effect.result(
        presence.workload.windowFacts.once({
          facts: {
            insert: {
              Presence: rowsOf("Presence", [
                { ...sitting, during: { end: began + end, start: began + start } },
              ]),
            },
          },
          params: {},
        }),
      );
    const [start, end] = Option.getOrThrow(Arr.head(want.windows));
    const over = yield* windowAt([start, end + 1n]);
    assert.isTrue(
      Result.isFailure(over) &&
        over.failure.kind === "refused" &&
        refusedLawsOf(over.failure.refused).some(
          (refusal) => refusal.law.kind === "primaryKey" && refusal.law.relation === "Presence",
        ),
      `${c.name}: a window over its first refused by Presence's key, got ${Formatter.format(over)}`,
    );

    const [, latest] = Option.getOrThrow(Arr.last(want.windows));
    const adjacent = yield* windowAt([latest, latest + 1n]);
    assert.isTrue(
      Result.isSuccess(adjacent) && adjacent.success.kind === "accepted",
      `${c.name}: a window from its latest's end admitted, half-open, got ${Formatter.format(adjacent)}`,
    );
  });

/**
 * A run of a sitting's beacons: the gaps in microseconds between its consecutive beacons by time,
 * the order they are sent in (each the place of a beacon by time), and whether they straddle a UTC
 * midnight.
 */
type BeaconRun = Readonly<{ gaps: readonly number[]; midnight: boolean; order: readonly number[] }>;

/**
 * A gap between two beacons: within the grace, the grace exactly, a microsecond past it, or far
 * past it.
 */
const gapOf: Gen<number> = oneOf([
  int(0, Number(grace) - 1),
  constant(Number(grace)),
  constant(Number(grace) + 1),
  int(Number(grace) + 1, 60_000_000),
]);

/**
 * A decision's seed, as an application draws one: a version 4 UUID in its canonical lowercase text,
 * which the take hands the database (`takenHeading`'s `seed`).
 */
const decisionSeed: Gen<`${string}-${string}-${string}-${string}-${string}`> = (source) => {
  const digits = array(int(0, 15), { max: 30, min: 30 })(source).map((d) => d.toString(16));
  const variant = int(8, 11)(source).toString(16);
  const hex = [
    ...digits.slice(0, 12),
    "4",
    ...digits.slice(12, 15),
    variant,
    ...digits.slice(15, 30),
  ].join("");

  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
};

/**
 * A run of the shuffled test: two sittings, each a fresh child's under a seed of its own.
 */
type ShuffleRun = Readonly<{
  first: `${string}-${string}-${string}-${string}-${string}`;
  second: `${string}-${string}-${string}-${string}-${string}`;
}>;

const shuffleRuns: Gen<ShuffleRun> = (source) => ({
  first: decisionSeed(source),
  second: decisionSeed(source),
});

/**
 * A test's members in the order a sitting under `decision` presents them, plate's protocol stated
 * apart from the database: each member of no shuffling section at its place in the document, and
 * each run of one shuffling section's members (`block`) over the places it holds, ranked by
 * HMAC-SHA-256 keyed by the decision's text over "ordering", the package's name and its item ref's
 * identifier, joined by U+001F (plate's keyedDigest), lowest first (§5.98, §5.98.1).
 *
 * @param decision - The sitting's decision seed.
 * @param members - The test's members in document order, each shuffling section's one run.
 * @returns Its members, item ref and document, in presented order.
 */
const drawnOrderOf = <
  M extends { readonly block: string | undefined; readonly path: string; readonly ref: string },
>(
  decision: string,
  members: readonly M[],
): readonly M[] => {
  const runs: M[][] = [];
  for (const member of members) {
    const run = runs.at(-1);
    if (run !== undefined && member.block !== undefined && run[0]?.block === member.block) {
      run.push(member);
    } else {
      runs.push([member]);
    }
  }

  return runs.flatMap((run) =>
    Arr.sort(
      run.map((member) => ({
        member,
        rank: createHmac("sha256", decision)
          .update(["ordering", PACKAGE, member.ref].join("\u001F"))
          .digest("hex"),
      })),
      Order.mapInput(Order.String, ({ rank }: { readonly rank: string }) => rank),
    ).map(({ member }) => member),
  );
};

/**
 * The shuffled test's members in the order a sitting under `decision` presents them
 * ({@link drawnOrderOf}): its one section shuffles all six.
 *
 * @param decision - The sitting's decision seed.
 */
const shuffledOrderOf = (decision: string) =>
  drawnOrderOf(
    decision,
    shuffledMembers.map((member) => ({ ...member, block: "section" })),
  );

/**
 * The situations the shuffle runs must reach.
 */
const shuffleSituations = [
  "a shuffled start presents the least-ranked member",
  "a member ahead of its rank is refused",
  "a member behind the one presented is refused",
  "a resumption presents the member its candidate left",
  "a sitting walks its section in rank order",
  "a sitting's order is not its document's",
  "two sittings of the test, two orders",
  "MemberPlace places a sitting's members as it presents them",
  "a mixed start presents the first member by place",
  "a shuffled member ahead of its section's first is refused",
  "a member after a shuffling section waits for all of it",
  "a member before a shuffling section is never returned to",
  "a member several places back is never returned to",
  "a mixed sitting walks its members, then each section in rank order",
  "a nonlinear sitting is placed in its order and moves freely",
  "an ordering of whitespace and a comment, over refs fixed false, is delivered",
  "an individual part's sitting starts at its least-ranked member",
] as const;

type ShuffleSituation = (typeof shuffleSituations)[number];

/**
 * One shuffle run: each of its two seeds a fresh child's sitting of the shuffled test, taken by the
 * test runtime's own take; the first started where it begins, held to present the first member of
 * its order; the third member presented, refused by "Linear in order"; the second presented; the
 * sitting suspended and resumed, held to present the second again; the first presented, refused by
 * "Linear never back"; then the rest presented in order, and every presentation of the sitting held
 * to the order {@link shuffledOrderOf} gives. The second sitting is started and walked the same
 * way, and held to its own seed's order.
 *
 * @param run - The two seeds.
 * @param child - The run's fresh child, a suffix of which names each sitting's child.
 * @param note - Records the situation the run reaches.
 */
const holdShuffle = (run: ShuffleRun, child: string, note: (situation: ShuffleSituation) => void) =>
  Effect.gen(function* hold() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const walked = (
      seed: `${string}-${string}-${string}-${string}-${string}`,
      learner: string,
      probe: boolean,
    ) =>
      Effect.gen(function* walk() {
        const order = shuffledOrderOf(seed);
        const sitting = { child: learner, stage: toSittingKey(1n) };
        const taken = yield* db.workload.takeSitting.once({
          facts: {},
          params: { ...sitting, package: PACKAGE, path: SHUFFLED_TEST, seed },
        });
        assert.strictEqual(taken._tag, "accepted", `${seed}: the sitting, as the take writes it`);

        const started = yield* db.workload.startFirstTest.once({ facts: {}, params: sitting });
        assert.strictEqual(started._tag, "accepted", `${seed}: the start`);

        const at = (i: number) => Option.getOrThrow(Arr.get(order, i));
        const presentAt = (i: number) =>
          Effect.result(
            db.workload.presentItem.once({ facts: {}, params: { ...sitting, item: at(i).ref } }),
          );
        if (probe) {
          const ahead = yield* presentAt(2);
          assert.isTrue(
            Result.isFailure(ahead) &&
              ahead.failure.kind === "refused" &&
              refusedBy(ahead.failure.refused, ["Linear in order"]),
            `${seed}: the third member first, refused by "Linear in order", got ${Formatter.format(ahead)}`,
          );
          note("a member ahead of its rank is refused");
        }

        assert.strictEqual(
          Result.getOrThrow(yield* presentAt(1))._tag,
          "accepted",
          `${seed}: the second member`,
        );
        if (probe) {
          const suspended = yield* db.workload.suspendTest.once({ facts: {}, params: sitting });
          assert.strictEqual(suspended._tag, "accepted", `${seed}: the suspension`);

          const resumed = yield* db.workload.resumeLastTest.once({ facts: {}, params: sitting });
          assert.strictEqual(resumed._tag, "accepted", `${seed}: the resumption`);

          const behind = yield* presentAt(0);
          assert.isTrue(
            Result.isFailure(behind) &&
              behind.failure.kind === "refused" &&
              refusedBy(behind.failure.refused, ["Linear never back"]),
            `${seed}: the first member again, refused by "Linear never back", got ${Formatter.format(behind)}`,
          );
          note("a member behind the one presented is refused");
        }

        for (const i of [...order.keys()].slice(2)) {
          assert.strictEqual(
            Result.getOrThrow(yield* presentAt(i))._tag,
            "accepted",
            `${seed}: member ${String(i + 1)} of its order`,
          );
        }

        const presented = Arr.fromIterable(
          yield* db.workload.presentationsOf.once({ facts: {}, params: { child: learner } }),
        ).map(({ path }) => path);
        const expected = probe
          ? [at(0).path, at(1).path, at(1).path, ...order.slice(2).map(({ path }) => path)]
          : order.map(({ path }) => path);
        assert.deepStrictEqual<unknown>(
          presented,
          expected,
          `${seed}: the sitting presents its section in its ranks' order`,
        );
        assert.deepStrictEqual<unknown>(
          Arr.fromIterable(
            yield* db.workload.placesOf.once({ facts: {}, params: { child: learner } }),
          ).map(({ path }) => path),
          order.map(({ path }) => path),
          `${seed}: MemberPlace places the sitting's members in its ranks' order`,
        );
        note("a shuffled start presents the least-ranked member");
        note("a sitting walks its section in rank order");
        note("MemberPlace places a sitting's members as it presents them");
        if (probe) {
          note("a resumption presents the member its candidate left");
        }

        if (order.some(({ ref }, i) => ref !== shuffledMembers[i]?.ref)) {
          note("a sitting's order is not its document's");
        }

        return order.map(({ ref }) => ref);
      });

    const first = yield* walked(run.first, `${child}a`, true);
    const second = yield* walked(run.second, `${child}b`, false);
    if (first.join(",") !== second.join(",")) {
      note("two sittings of the test, two orders");
    }

    /**
     * A fresh sitting of `test` under `seed`, taken and started: what it presented first, and its
     * places' item documents in order.
     */
    const started = (
      test: string,
      seed: `${string}-${string}-${string}-${string}-${string}`,
      learner: string,
    ) =>
      Effect.gen(function* start() {
        const sitting = { child: learner, stage: toSittingKey(1n) };
        const taken = yield* db.workload.takeSitting.once({
          facts: {},
          params: { ...sitting, package: PACKAGE, path: test, seed },
        });
        assert.strictEqual(taken._tag, "accepted", `${test} ${seed}: the take`);

        const entered = yield* db.workload.startFirstTest.once({ facts: {}, params: sitting });
        assert.strictEqual(entered._tag, "accepted", `${test} ${seed}: the start`);

        return {
          places: Arr.fromIterable(
            yield* db.workload.placesOf.once({ facts: {}, params: { child: learner } }),
          ).map(({ path }) => path),
          present: (ref: string) =>
            Effect.result(
              db.workload.presentItem.once({ facts: {}, params: { ...sitting, item: ref } }),
            ),
          presented: Arr.fromIterable(
            yield* db.workload.presentationsOf.once({ facts: {}, params: { child: learner } }),
          ).map(({ path }) => path),
        };
      });

    const mixed = drawnOrderOf(run.first, mixedMembers);
    const mixedAt = (i: number) => Option.getOrThrow(Arr.get(mixed, i));
    const linear = yield* started(SHUFFLED_MIXED_TEST, run.first, `${child}c`);
    assert.deepStrictEqual<unknown>(linear.presented, [SHORT], `${run.first}: the mixed start`);
    note("a mixed start presents the first member by place");

    const ahead = yield* linear.present(mixedAt(2).ref);
    assert.isTrue(
      Result.isFailure(ahead) &&
        ahead.failure.kind === "refused" &&
        refusedBy(ahead.failure.refused, ["Linear in order"]),
      `${run.first}: the first section's second-ranked first, refused by "Linear in order", got ${Formatter.format(ahead)}`,
    );
    note("a shuffled member ahead of its section's first is refused");

    const past = yield* linear.present(HUMAN_REF);
    assert.isTrue(
      Result.isFailure(past) &&
        past.failure.kind === "refused" &&
        refusedBy(past.failure.refused, ["Linear in order"]),
      `${run.first}: the member after both sections, refused by "Linear in order", got ${Formatter.format(past)}`,
    );
    note("a member after a shuffling section waits for all of it");
    assert.strictEqual(
      Result.getOrThrow(yield* linear.present(mixedAt(1).ref))._tag,
      "accepted",
      `${run.first}: the first section's first-ranked`,
    );

    const back = yield* linear.present(MEMBER);
    assert.isTrue(
      Result.isFailure(back) &&
        back.failure.kind === "refused" &&
        refusedBy(back.failure.refused, ["Linear never back"]),
      `${run.first}: the first member again, refused by "Linear never back", got ${Formatter.format(back)}`,
    );
    note("a member before a shuffling section is never returned to");
    for (const i of [...mixed.keys()].slice(2)) {
      assert.strictEqual(
        Result.getOrThrow(yield* linear.present(mixedAt(i).ref))._tag,
        "accepted",
        `${run.first}: mixed member ${String(i + 1)} of its order`,
      );
    }

    const farBack = yield* linear.present(mixedAt(2).ref);
    assert.isTrue(
      Result.isFailure(farBack) &&
        farBack.failure.kind === "refused" &&
        refusedBy(farBack.failure.refused, ["Linear never back"]),
      `${run.first}: the third member after the sixth, three places back, refused by "Linear never back", got ${Formatter.format(farBack)}`,
    );
    note("a member several places back is never returned to");
    assert.deepStrictEqual<unknown>(
      Arr.fromIterable(
        yield* db.workload.presentationsOf.once({ facts: {}, params: { child: `${child}c` } }),
      ).map(({ path }) => path),
      mixed.map(({ path }) => path),
      `${run.first}: the mixed sitting presents its members, each section in its ranks' order`,
    );
    assert.deepStrictEqual<unknown>(
      linear.places,
      mixed.map(({ path }) => path),
      `${run.first}: MemberPlace places the mixed sitting's members in its order`,
    );
    note("a mixed sitting walks its members, then each section in rank order");

    const free = drawnOrderOf(run.second, mixedMembers);
    const nonlinear = yield* started(SHUFFLED_FREE_TEST, run.second, `${child}d`);
    assert.deepStrictEqual<unknown>(nonlinear.presented, [SHORT], `${run.second}: the free start`);
    assert.deepStrictEqual<unknown>(
      nonlinear.places,
      free.map(({ path }) => path),
      `${run.second}: MemberPlace places the nonlinear sitting's members in its order`,
    );
    for (const ref of [HUMAN_REF, MEMBER, Option.getOrThrow(Arr.last(free)).ref]) {
      assert.strictEqual(
        Result.getOrThrow(yield* nonlinear.present(ref))._tag,
        "accepted",
        `${run.second}: the nonlinear sitting presents ${ref}`,
      );
    }
    note("a nonlinear sitting is placed in its order and moves freely");

    const loose = drawnOrderOf(run.first, looseMembers);
    const looseSitting = yield* started(SHUFFLED_LOOSE_TEST, run.first, `${child}e`);
    assert.deepStrictEqual<unknown>(
      [looseSitting.presented, looseSitting.places],
      [loose.slice(0, 1).map(({ path }) => path), loose.map(({ path }) => path)],
      `${run.first}: the loose sitting starts at its least-ranked member and places its order`,
    );
    note("an ordering of whitespace and a comment, over refs fixed false, is delivered");

    const individual = shuffledOrderOf(run.second);
    const alone = yield* started(SHUFFLED_INDIVIDUAL_TEST, run.second, `${child}f`);
    assert.deepStrictEqual<unknown>(
      [alone.presented, alone.places],
      [individual.slice(0, 1).map(({ path }) => path), individual.map(({ path }) => path)],
      `${run.second}: the individual sitting, FastMath's shape, starts at its least-ranked member and places its order`,
    );
    note("an individual part's sitting starts at its least-ranked member");
  });

/**
 * A run of up to twelve beacons, sent in order or in a drawn order.
 */
const beaconRuns: Gen<BeaconRun> = (source) => {
  const gaps = array(gapOf, { max: 11, min: 0 })(source);
  const places = Array.from({ length: gaps.length + 1 }, (_, place) => place);
  const order = boolean(source)
    ? shuffled(places, { max: places.length, min: places.length })(source)
    : places;

  return { gaps, midnight: boolean(source), order };
};

/**
 * The situations the beacon runs must reach.
 */
const beaconSituations = [
  "a window grown",
  "a gap of exactly the grace joins",
  "a gap past the grace opens a window",
  "a beacon out of order",
  "a beacon joins two windows",
  "a window across a UTC midnight",
  "a lone beacon credits nothing",
] as const;

type BeaconSituation = (typeof beaconSituations)[number];

/**
 * One run of beacons, each sent at the reading it draws, the instant of the moved clock the case
 * states for it, on a fresh child's entered sitting, and held to the serial reference: the windows
 * {@link windowsOfReadings} gives, the on-screen visit's present time by day
 * {@link creditByDayOf} gives, and the greatest reading as its last beacon.
 *
 * @param run - The run.
 * @param child - The case's fresh child.
 * @param note - Records the situations the run reaches.
 */
const holdBeacons = (run: BeaconRun, child: string, note: (situation: BeaconSituation) => void) =>
  Effect.gen(function* hold() {
    const { at, began, db, presence, sitting } = yield* enteredSitting("a run of beacons", child);
    const offsets = [0n];
    for (const gap of run.gaps) {
      offsets.push((offsets.at(-1) ?? 0n) + BigInt(gap));
    }

    const span = offsets.at(-1) ?? 0n;
    const base = run.midnight ? (began / dayMicros + 2n) * dayMicros - span / 2n : began;
    const readings = offsets.map((offset) => base + offset);

    for (const place of run.order) {
      const reading = Arr.getUnsafe(readings, place);
      const sent = readings.filter(
        (_, index) => run.order.indexOf(index) <= run.order.indexOf(place),
      );
      const before = windowsOfReadings(sent.filter((other) => other !== reading)).length;
      const beaconed = yield* at(
        reading,
        presence.workload.beaconTest.once({ facts: {}, params: sitting }),
      );
      assert.include(["accepted", "unchanged"], beaconed._tag, `the beacon at ${String(reading)}`);
      if (windowsOfReadings(sent).length < before) {
        note("a beacon joins two windows");
      }
    }

    const sorted = readings.toSorted((a, b) => (a < b ? -1 : 1));
    const expected = windowsOfReadings(readings);
    const credit = creditByDayOf(expected, began);
    const reads = yield* presenceReadsOf(db, child);
    assert.deepStrictEqual<unknown>(
      reads.windows,
      expected,
      "the windows, against the serial reference",
    );
    assert.deepStrictEqual<unknown>(
      reads.credits,
      new Map(credit.size === 0 ? [] : [[began, sumOf(credit.values())]]),
      "the on-screen visit's present time, against the serial reference",
    );
    assert.strictEqual(reads.last, sorted.at(-1), "the last beacon, the greatest reading");

    const days = Arr.fromIterable(
      yield* db.workload.presentTimesOf.once({ facts: {}, params: { child } }),
    ).map((row) => [row.day, BigInt(row.micros.toString())] as const);
    assert.deepStrictEqual<unknown>(
      days,
      [...credit.entries()].toSorted(([a], [b]) => (a < b ? -1 : 1)),
      "the present time by UTC day, against the serial reference",
    );

    if (expected.some(([start, end]) => end - start > 1n)) {
      note("a window grown");
    }

    if (
      sorted.some(
        (reading, index) => index > 0 && reading - Arr.getUnsafe(sorted, index - 1) === grace,
      )
    ) {
      note("a gap of exactly the grace joins");
    }

    if (expected.length > 1) {
      note("a gap past the grace opens a window");
    }

    if (run.order.some((place, index) => place !== index)) {
      note("a beacon out of order");
    }

    if (credit.size > 1) {
      note("a window across a UTC midnight");
    }

    if (expected.some(([start, end]) => end - start === 1n)) {
      note("a lone beacon credits nothing");
    }
  });

/**
 * A guarded take's case: a fresh child's take of the untimed test through the test runtime's own
 * take bound as an application binds it, its `taken` guarded by the child's unended sittings of the
 * test (`takeGuarded`), once, or twice.
 */
type GuardedTakeCase = Readonly<{ again: boolean; name: string }>;

/**
 * The guarded take's space, the guard's whole domain: the child holds no unended sitting of the
 * test when it takes, or holds the one its first take wrote and takes again.
 */
const guardedTakeSpace: Gen<GuardedTakeCase> = map(boolean, (again): GuardedTakeCase => ({
  again,
  name: again ? "a take, then another of the same test" : "a first take",
}));

/**
 * The situations the guarded take's space must reach.
 */
const guardedTakeSituations = [
  "a first take: every member's item session begins with its start",
  "a take again: the child's unended sitting guards it, and it writes nothing",
] as const;

type GuardedTakeSituation = (typeof guardedTakeSituations)[number];

/**
 * One guarded take: the take writes the sitting's test session, each member's item session, its
 * template processing's values and the record each begins with in one stratum, reading its
 * `taken` once, so the guard `taken` states holds for every write of it, though the sitting it
 * writes makes the guard false: each member's item session holds its start record ("Start of every
 * session"), its `completionStatus` at least; a second take of the same test, its guard now false,
 * writes nothing.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdGuardedTake = (
  c: GuardedTakeCase,
  child: string,
  note: (situation: GuardedTakeSituation) => void,
) =>
  Effect.gen(function* hold() {
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const take = (stage: g.Infer<typeof SittingKey>) =>
      db.workload.takeGuarded.once({
        facts: {},
        params: { child, package: PACKAGE, path: UNTIMED_TEST, seed: DECISION, stage },
      });
    const sessions = Effect.map(
      db.workload.sessionsOf.once({ facts: {}, params: { child } }),
      (rows) => Arr.fromIterable(rows).map(({ path }) => path),
    );

    const first = yield* take(toSittingKey(1n));
    assert.strictEqual(first._tag, "accepted", `${c.name}: the first take`);

    const taken = yield* sessions;
    assert.deepStrictEqual<unknown>(taken, [OTHER, SHORT], `${c.name}: an item session per member`);

    const started = Arr.fromIterable(
      yield* db.workload.startsOf.once({ facts: {}, params: { child, package: PACKAGE } }),
    )
      .filter(({ variable }) => variable === "completionStatus")
      .map(({ path }) => path);
    assert.deepStrictEqual<unknown>(
      started,
      taken,
      `${c.name}: every member's item session begins with its start, its completionStatus among it`,
    );
    note("a first take: every member's item session begins with its start");

    if (!c.again) {
      return;
    }

    const again = yield* take(2n);
    assert.strictEqual(again.kind, "unchanged", `${c.name}: the second take, guarded`);
    assert.deepStrictEqual<unknown>(yield* sessions, taken, `${c.name}: no item session added`);
    note("a take again: the child's unended sitting guards it, and it writes nothing");
  });

/**
 * A wave's case: the first draw's reply, under 1 or past it, and the second's, where the first
 * reaches it.
 */
type WaveCase = Readonly<{ name: string; first: number; second: number }>;

/**
 * Every wave's case: a first reply that reaches the second draw or not, and a second reply.
 */
const waveSpace: Gen<WaveCase> = (source) => {
  const first = source.draw(element([0.5, 1.5] as const));
  const second = source.draw(element([1, 2] as const));

  return { first, name: `wave ${String(first)} ${String(second)}`, second };
};

/**
 * The situations the waves must reach: the second draw demanded in a later wave, and never
 * requested.
 */
const waveSituations = [
  "the second draw demanded once the first replied 1 or more",
  "graded 0 by the first reply under 1, the second never requested",
] as const;

type WaveSituation = (typeof waveSituations)[number];

/**
 * A wave's case on a fresh child: its attempt, the grade after it, which demands the first draw
 * alone, the first draw's reply, after which the second is demanded where the first reached it and
 * the attempt is graded where it did not, and the second's reply, which grades it; each held to the
 * rule: what waits, the status, and SCORE.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdWave = (c: WaveCase, child: string, note: (situation: WaveSituation) => void) =>
  Effect.gen(function* hold() {
    const reaches = c.first >= 1;
    note(
      reaches
        ? "the second draw demanded once the first replied 1 or more"
        : "graded 0 by the first reply under 1, the second never requested",
    );

    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const key = { child, n: 0n, package: PACKAGE, path: WAVE };
    const stage = toSittingKey(1n);
    yield* db.workload.begin.once({
      facts: {
        insert: {
          StageControl: rowsOf("StageControl", [{ child, stage, ...directControl }]),
        },
      },
      params: { child, package: PACKAGE, path: WAVE, seed: SEED, stage },
    });
    yield* db.workload.facts.once({
      facts: {
        insert: {
          ProcessedAttempt: rowsOf("ProcessedAttempt", []),
          ResponseSnapshot: rowsOf("ResponseSnapshot", [{ ...key, kind: "attempt" }]),
          SnapshotMultiple: rowsOf("SnapshotMultiple", []),
          SnapshotSingle: rowsOf("SnapshotSingle", [
            { ...key, value: { tag: "string", value: RESPONSE }, variable: "RESPONSE" },
          ]),
        },
      },
      params: {},
    });
    yield* db.workload.grade.once({ facts: {}, params: key });

    const atChild = { facts: {}, params: { child } };
    const draws = Arr.fromIterable(
      yield* db.workload.drawsOf.once({ facts: {}, params: { package: PACKAGE } }),
    ).filter((row) => row.path === WAVE);
    const operatorOf = (literal: string) =>
      Option.getOrThrow(Arr.findFirst(draws, (row) => row.draw === literal)).operator;
    const first = operatorOf("1");
    const second = operatorOf("2");
    const pending = Effect.map(db.workload.applicationsOf.once(atChild), (rows) =>
      Arr.fromIterable(rows).map((row) => row.operator),
    );
    const statuses = Effect.map(db.workload.statusesOf.once(atChild), (rows) =>
      Arr.fromIterable(rows).map((row) => row.status),
    );
    assert.deepStrictEqual(
      yield* pending,
      [first],
      `${c.name}: the run after the attempt demands the first draw alone`,
    );

    const { at } = Option.getOrThrow(
      Arr.head(Arr.fromIterable(yield* db.workload.statusesOf.once(atChild))),
    );
    const attempt = { at, child, n: 0n, package: PACKAGE, path: WAVE };
    const reply = (operator: bigint, score: number) =>
      db.workload.recordEvaluations.once({
        facts: {},
        params: {
          declines: [],
          feedbacks: [],
          replies: [
            {
              ...attempt,
              grader: grader.version,
              operator,
              request: requestOf(operator),
              score: toReplyScore(score),
            },
          ],
        },
      });
    yield* reply(first, c.first);
    assert.deepStrictEqual(
      yield* pending,
      reaches ? [second] : [],
      `${c.name}: after the first reply, the second draw demanded where the first reached it`,
    );
    assert.deepStrictEqual(
      yield* statuses,
      [reaches ? "pendingResponseProcessing" : "final"],
      `${c.name}: the attempt's status after the first reply`,
    );
    if (reaches) {
      yield* reply(second, c.second);
      assert.deepStrictEqual(yield* pending, [], `${c.name}: nothing waits after the second reply`);
      assert.deepStrictEqual(yield* statuses, ["final"], `${c.name}: final after the second reply`);
    }

    const scores = floatsOf(yield* db.workload.inForceSinglesOf.once(atChild))
      .filter(([variable]) => variable === "SCORE")
      .map(([, value]) => value);
    assert.deepStrictEqual(scores, [reaches ? c.second : 0], `${c.name}: SCORE`);
  });

/**
 * An outcome bounds case: a test of one to three members, each a bounded item declaring its own
 * bounds, published in a package of the case's own, which a fresh child's sitting takes, enters at
 * its first member and ends, with no move between: the bounds its outcome processing reads are its
 * members' declarations, so no response bears on them.
 */
type OutcomeBoundsCase = Readonly<{
  name: string;
  members: Arr.NonEmptyReadonlyArray<BoundedMember>;
}>;

/**
 * A member's declarations: SCORE's normal-minimum from -3 to 3 and its normal-maximum from it to 3
 * above it, BONUS's normal-maximum from 0 to 5 or none, and a weight W from 1 to 3 or none, a
 * stated 1 among them, which must weigh as none does. Each is whole, so every product and sum the
 * oracle forms is a float's exactly, and none is -0. A normal-maximum of 0 or less is among them,
 * which QTI refuses (`normal-maximum-positive`, minExclusive 0), so its package is the schema's to
 * refuse ({@link refusesMaximum}).
 */
const boundedMember: Gen<BoundedMember> = (source) => {
  const minimum = source.draw(int(-3, 3));

  return {
    bonusMaximum: source.draw(option(int(0, 5))),
    maximum: minimum + source.draw(int(0, 3)),
    minimum,
    weight: source.draw(option(int(1, 3))),
  };
};

/**
 * A member's declarations as a case's name shows them.
 *
 * @param member - The member.
 */
const boundedMemberText = (member: BoundedMember) =>
  `SCORE ${String(member.minimum)} to ${String(member.maximum)}, BONUS's maximum ${Option.match(
    member.bonusMaximum,
    { onNone: () => "undeclared", onSome: String },
  )}, W ${Option.match(member.weight, { onNone: () => "unstated", onSome: String })}`;

/**
 * The outcome bounds space: a test of a first member and up to two more, each member's
 * declarations drawn by {@link boundedMember}.
 */
const outcomeBoundsSpace: Gen<OutcomeBoundsCase> = (source) => {
  const members: Arr.NonEmptyReadonlyArray<BoundedMember> = [
    source.draw(boundedMember),
    ...source.draw(array(boundedMember, { max: 2, min: 0 })),
  ];

  return { members, name: `outcome bounds of ${members.map(boundedMemberText).join("; ")}` };
};

/**
 * The cases the outcome bounds search draws, and the most its steered phase draws to reach a
 * situation its floor missed.
 */
const outcomeBoundsRuns = 16;

/**
 * What the outcome bounds test's outcome processing leaves its outcomes.
 */
interface OutcomeBoundsExpected {
  readonly booleans: Readonly<Record<string, boolean>>;
  readonly floats: Readonly<Record<string, number>>;
}

/**
 * The weight a member's item ref gives its bounds: the W it states, and 1.0 where it states none
 * ("If no matching definition is found the weight is assumed to be 1.0", Table 7.47.2).
 *
 * @param member - The member.
 */
const boundedWeightOf = (member: BoundedMember) => Option.getOrElse(member.weight, () => 1);

/**
 * The table, from QTI 3.0.1's text, read apart from the machine. qti-outcome-maximum and
 * qti-outcome-minimum are test-level expressions of outcome processing, each "simultaneously looks
 * up the normalMaximum [normalMinimum] value of an outcome variable in a sub-set of the items
 * referred to in a test", with no subset filter every member (Tables 6.9.63, 6.9.64, 7.28):
 *
 * - Each member's bound of SCORE, multiplied by its item ref's weight W where one names it ("the
 *   resulting value is obtained by multiplying the variable's value by the associated weight"), and
 *   by 1.0 where none does ({@link boundedWeightOf});
 * - "If any of the items within the given subset have no declared maximum the result is NULL" (Table
 *   6.9.64): BONUS's maxima are NULL exactly where some member declares no BONUS maximum;
 * - Each sum the sum of its multiple's values (qti-sum).
 *
 * @param c - The case.
 */
const outcomeBoundsExpectedOf = (c: OutcomeBoundsCase): OutcomeBoundsExpected => ({
  booleans: {
    BONUS_MAX_NULL: c.members.some((member) => Option.isNone(member.bonusMaximum)),
  },
  floats: {
    MAX: Arr.reduce(c.members, 0, (sum, member) => sum + member.maximum),
    MAX_WEIGHTED: Arr.reduce(
      c.members,
      0,
      (sum, member) => sum + member.maximum * boundedWeightOf(member),
    ),
    MIN_WEIGHTED: Arr.reduce(
      c.members,
      0,
      (sum, member) => sum + member.minimum * boundedWeightOf(member),
    ),
  },
});

/**
 * The situations the outcome bounds space must reach: each part of the rule where a case shows it,
 * a weight or its absence on a member whose bounds are not both 0, and BONUS's maxima NULL and not.
 */
const outcomeBoundsSituations = [
  "a member's declared bounds, weighted by the weight its item ref states",
  "a member whose item ref states no weight weighs 1.0",
  "a member declaring no BONUS maximum makes BONUS's maxima NULL",
  "every member declaring a BONUS maximum, BONUS's maxima are not NULL",
  "the bounds of several members summed",
  "a normal-maximum of 0 or less, its package refused by Double bound",
] as const;

type OutcomeBoundsSituation = (typeof outcomeBoundsSituations)[number];

/**
 * Whether a member declares a bound other than 0, so its weight moves the weighted sums.
 *
 * @param member - The member.
 */
const bounded = (member: BoundedMember) => member.minimum !== 0 || member.maximum !== 0;

/**
 * Whether a member's item declares a BONUS maximum.
 *
 * @param member - The member.
 */
const declaresBonus = (member: BoundedMember) => Option.isSome(member.bonusMaximum);

/**
 * Whether a member's item declares a normal-maximum of 0 or less, SCORE's or BONUS's, which QTI
 * refuses: a normal-maximum is a double above 0 (reading `normal-maximum-positive`), the schema's
 * "Double bound".
 *
 * @param member - The member.
 */
const refusesMaximum = (member: BoundedMember) =>
  member.maximum <= 0 || Option.exists(member.bonusMaximum, (bonus) => bonus <= 0);

/**
 * The situations an outcome bounds case reaches.
 *
 * @param c - The case.
 */
const outcomeBoundsSituationsOf = (c: OutcomeBoundsCase): readonly OutcomeBoundsSituation[] => {
  if (c.members.some(refusesMaximum)) {
    return ["a normal-maximum of 0 or less, its package refused by Double bound"];
  }

  const reached: readonly (readonly [OutcomeBoundsSituation, boolean])[] = [
    [
      "a member's declared bounds, weighted by the weight its item ref states",
      c.members.some(
        (member) => bounded(member) && Option.exists(member.weight, (weight) => weight !== 1),
      ),
    ],
    [
      "a member whose item ref states no weight weighs 1.0",
      c.members.some((member) => bounded(member) && Option.isNone(member.weight)),
    ],
    [
      "a member declaring no BONUS maximum makes BONUS's maxima NULL",
      !c.members.every(declaresBonus),
    ],
    [
      "every member declaring a BONUS maximum, BONUS's maxima are not NULL",
      c.members.every(declaresBonus),
    ],
    ["the bounds of several members summed", c.members.length > 1],
  ];

  return reached.filter(([, holds]) => holds).map(([situation]) => situation);
};

/**
 * Each variable's row of the latest run among a sitting's test outcome runs' rows.
 *
 * @param rows - The rows, each with its run's instant and its variable.
 * @returns The latest run's row of each variable.
 */
const latestOf = <A extends Readonly<{ at: bigint; variable: string }>>(rows: Iterable<A>) => {
  const kept = new Map<string, A>();
  for (const row of rows) {
    const held = kept.get(row.variable);
    if (held === undefined || held.at < row.at) {
      kept.set(row.variable, row);
    }
  }

  return [...kept.values()];
};

/**
 * A case's package: its outcome bounds test and each member's bounded item, every document listed
 * in its manifest, the test's resource depending on each item's.
 *
 * @param name - The package's name, its manifest's identifier.
 * @param c - The case.
 */
const outcomeBoundsManifestOf = (name: string, c: OutcomeBoundsCase) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${name}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources>${c.members
    .map((_, at) => itemResource(boundedPathOf(at)))
    .join("")}${testResource(
    OUTCOME_BOUNDS_TEST,
    c.members.map((_, at) => boundedRefOf(at)),
  )}</resources></manifest>`;

/**
 * One outcome bounds case: its package, named for its fresh child, published through the suite's
 * login, as the suite's own is; the child's sitting of its test, taken by the test runtime's own
 * take (`takeSitting`), entered at its first member, then ended with its finish (`finishTest`),
 * whose outcome processing runs over its members; the test's outcomes its run left
 * (`TestOutcomeSingleFloat`, `TestOutcomeSingleBoolean`), the latest run's of each, held to the
 * table.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdOutcomeBounds = (
  c: OutcomeBoundsCase,
  child: string,
  note: (situation: OutcomeBoundsSituation) => void,
) =>
  Effect.gen(function* hold() {
    const expected = outcomeBoundsExpectedOf(c);
    for (const situation of outcomeBoundsSituationsOf(c)) {
      note(situation);
    }

    const { suite } = yield* SuiteLogin;
    const db = yield* Db.open(suite.roles.result_runner, {});
    const name = `bounds-${child}`;
    const stored = yield* Effect.scoped(
      Effect.gen(function* publishBounds() {
        const fs = yield* FileSystem.FileSystem;
        const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${name}-` });
        yield* fs.makeDirectory(`${dir}/items`, { recursive: true });
        yield* fs.writeFileString(`${dir}/imsmanifest.xml`, outcomeBoundsManifestOf(name, c));
        yield* fs.writeFileString(
          `${dir}/${OUTCOME_BOUNDS_TEST}`,
          outcomeBoundsTestXmlOf(c.members),
        );
        for (const [at, member] of c.members.entries()) {
          yield* fs.writeFileString(
            `${dir}/${boundedPathOf(at)}`,
            boundedXml(boundedRefOf(at), member.minimum, member.maximum, member.bonusMaximum),
          );
        }

        const read = yield* readPackage(dir, name);
        const rows = yield* importRowsOf(read);

        return yield* Effect.result(
          db.workload.publish.once({
            facts: { insert: rows.insert },
            params: { package: rows.package },
          }),
        );
      }),
    );
    if (c.members.some(refusesMaximum)) {
      assert.isTrue(
        Result.isFailure(stored) &&
          stored.failure.kind === "refused" &&
          refusedLawsOf(stored.failure.refused).some(
            ({ law }) => law.entry.name === "Double bound",
          ),
        `${c.name}: its package, declaring a normal-maximum of 0 or less, refused by Double bound, got ${Formatter.format(stored)}`,
      );

      return;
    }
    assert.isTrue(
      Result.isSuccess(stored) && stored.success.kind === "accepted",
      `${c.name}: its package published, got ${Formatter.format(stored)}`,
    );

    const sitting = { child, stage: 1n };
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: name, path: OUTCOME_BOUNDS_TEST, seed: DECISION },
    });
    assert.strictEqual(taken.kind, "accepted", `${c.name}: the sitting, as the take writes it`);

    const entered = yield* db.workload.startTest.once({
      facts: {},
      params: { ...sitting, item: boundedRefOf(0) },
    });
    assert.strictEqual(entered.kind, "accepted", `${c.name}: the entry`);

    const ended = yield* db.workload.finishTest.once({
      facts: {},
      params: { ...sitting, part: "part" },
    });
    assert.strictEqual(ended.kind, "accepted", `${c.name}: the end and its finish`);

    const floats = latestOf(
      yield* db.workload.testOutcomeFloatsOf.once({ facts: {}, params: { child } }),
    );
    const booleans = latestOf(
      yield* db.workload.testOutcomeBooleansOf.once({ facts: {}, params: { child } }),
    );
    assert.deepStrictEqual<OutcomeBoundsExpected>(
      {
        booleans: Object.fromEntries(booleans.map(({ variable, value }) => [variable, value])),
        floats: Object.fromEntries(floats.map(({ variable, value }) => [variable, value])),
      },
      expected,
      `${c.name}: the test's outcomes after its run`,
    );
  });

/**
 * A move of a two-part run, each through the test runtime's own programs on the run's sitting, the
 * member a move names by its place in the test's order (0 to 4, {@link partMembers}): a start at a
 * member (`startTest`); an answer or a skip of the member on screen (`answerTestItem`,
 * `skipTestItem`), moving on to the member after it or staying; a presentation of a member
 * (`presentItem`), or the same followed by the finish (`presentFinished`, as an application moves
 * where a move may leave a part); a save of a member with a value (`saveTestItem`); the end through
 * the first part or the last with its finish (`finishTest`); a suspension (`suspendTest`); and a
 * resumption where the candidate left it (`resumeLastTest`).
 */
type PartsMove =
  | Readonly<{ at: number; kind: "start" | "present" | "presentFinished" | "save" }>
  | Readonly<{ kind: "answer" | "skip"; moveOn: boolean }>
  | Readonly<{ kind: "finish"; last: boolean }>
  | Readonly<{ kind: "suspend" | "resume" }>;

/**
 * A two-part run: the test (`free`, the one whose first part is nonlinear and simultaneous, else
 * the one whose parts are both linear and individual) and its moves on a fresh child.
 */
type PartsRun = Readonly<{ free: boolean; moves: readonly PartsMove[] }>;

/**
 * What the model holds of a two-part sitting between moves: whether it was entered and has an
 * open candidate session, which parts ended, its presentations in order by member, and each
 * member's attempts, the attempts with no response value among them, whether it holds a save, and
 * whether it holds one since its last attempt; and whether an attempt awaits its response
 * processing: an answer or a skip submits with no finish of its own, and the next finish grades
 * every attempt response processing has not run on (`#ledger/finish.ts`).
 */
interface PartsState {
  readonly attempts: readonly number[];
  readonly ended: readonly [boolean, boolean];
  readonly open: boolean;
  readonly pending: boolean;
  readonly presented: readonly number[];
  readonly saved: readonly boolean[];
  readonly savedSince: readonly boolean[];
  readonly started: boolean;
  readonly valueless: readonly number[];
}

/**
 * What a move must do: be accepted, write nothing, or be refused naming one of the laws.
 */
type PartsWant =
  | Readonly<{ kind: "accepted" | "unchanged" }>
  | Readonly<{ kind: "refused"; laws: readonly LedgerLawName[] }>
  | Readonly<{ kind: "refusedAlone"; law: EndedPartLaw }>;

/**
 * The laws of a move into an ended part, each the one law that refuses it: a presentation of a
 * member of the part, and a response snapshot of one.
 */
type EndedPartLaw = "Ended part never presented" | "Ended part never saved";

/**
 * The situations the two-part runs must reach.
 */
const partsSituations = [
  "a move enters the next part with nothing between",
  "a part's last member skipped on into the next part: the skip its one attempt with no response",
  "the test's last member ended unanswered: its one attempt with no response",
  "a forced end ends every remaining part at once",
  "the move out of a simultaneous part with its finish submits its shown members",
  "a forward jump inside a nonlinear first part",
  "a resumption after a part's end enters the next part's first member",
  "refused: Parts in turn",
  "refused: Ended part never presented",
  "refused: a back-step from the second part into the first",
  "refused: Ended part never saved",
  "refused: Linear never back inside the second part",
  "refused: Submitted together, a simultaneous part left with no finish",
  "refused: an answer in a simultaneous part, moving on into the next part, submits nothing alone",
  "into an ended part, refused by its law alone: a presentation, both parts linear",
  "into an ended part, refused by its law alone: a presentation, the first part simultaneous",
  "into an ended part, refused by its law alone: a presentation with its finish, both parts linear",
  "into an ended part, refused by its law alone: a presentation with its finish, the first part simultaneous",
  "into an ended part, refused by its law alone: an answer of its member on screen",
  "into an ended part, refused by its law alone: a skip of its member on screen",
  "into an ended part: an end through it writes nothing",
  "a finish that ends no part grades the attempts awaiting their processing",
] as const;

type PartsSituation = (typeof partsSituations)[number];

/**
 * One move's verdict under the model: what it must do, the state after it, and the situations it
 * reaches.
 */
type PartsStep = readonly [PartsWant, PartsState, readonly PartsSituation[]];

/**
 * The member places of a two-part test: its first part's three, then its second's two.
 */
const partPlaces = 5;

/**
 * The part of the member at `m`: 0 the first, 1 the second.
 *
 * @param m - The member's place.
 */
const partOf = (m: number): 0 | 1 => (m < 3 ? 0 : 1);

/**
 * Whether part `p` of the run's test is simultaneous (and nonlinear): the free test's first.
 *
 * @param free - Whether the run's test is the free one.
 * @param p - The part.
 */
const togetherIn = (free: boolean, p: 0 | 1) => free && p === 0;

/**
 * Whether the member at `m` takes any number of attempts: `part-u` of the linear test, whose item
 * ref states `max-attempts` 0.
 *
 * @param free - Whether the run's test is the free one.
 * @param m - The member's place.
 */
const unlimitedIn = (free: boolean, m: number) => !free && m === 1;

/**
 * A list with the value at `m` replaced.
 *
 * @param values - The list.
 * @param m - The place.
 * @param value - The value.
 */
const replacedAt = <A>(values: readonly A[], m: number, value: A): readonly A[] =>
  values.map((held, i) => (i === m ? value : held));

/**
 * The member on screen: the latest presentation's.
 *
 * @param s - The state.
 */
const shownOf = (s: PartsState) => s.presented.at(-1);

/**
 * The laws a presentation of `m` breaks, given the parts ended after the move and the attempts
 * after it, and whether the presentation may cross into its part (a move does, an entry does not).
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state before the move.
 * @param m - The member presented.
 * @param after - The parts ended and the attempts after the move.
 * @param crosses - Whether the presentation ends the parts before its own.
 */
const presentationLawsOf = (
  free: boolean,
  s: PartsState,
  m: number,
  after: Readonly<{ attempts: readonly number[]; ended: readonly [boolean, boolean] }>,
  crosses: boolean,
): readonly LedgerLawName[] => {
  const p = partOf(m);
  const linear = !togetherIn(free, p);
  const unattempted = (x: number) => (after.attempts[x] ?? 0) === 0;

  if (s.ended[p]) {
    return ["Ended part never presented"];
  }

  return [
    ...(p === 1 && !after.ended[0] && !crosses ? (["Parts in turn"] as const) : []),
    ...(linear && m !== 0 && m !== 3 && !s.presented.includes(m - 1)
      ? (["Linear in order"] as const)
      : []),
    ...(linear && m !== 2 && m !== 4 && s.presented.includes(m + 1)
      ? (["Linear never back"] as const)
      : []),
    ...(s.presented.some((x) => x !== m && !togetherIn(free, partOf(x)) && unattempted(x))
      ? (["In turn"] as const)
      : []),
    ...(after.ended[0] &&
    togetherIn(free, 0) &&
    s.presented.some((x) => partOf(x) === 0 && unattempted(x))
      ? (["Submitted together"] as const)
      : []),
  ];
};

/**
 * The close a part's end runs over the parts `ended`: every shown member of an ended simultaneous
 * part with no attempt, and the member on screen of an ended individual linear part whose attempt
 * is in progress, each from its latest save, else with no response value.
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state the close reads, its presentations the move's.
 * @param ended - The parts ended.
 */
const closedOf = (free: boolean, s: PartsState, ended: readonly [boolean, boolean]) => {
  const shown = shownOf(s);
  const inProgress = (m: number) =>
    (s.attempts[m] ?? 0) === 0 || (unlimitedIn(free, m) && (s.savedSince[m] ?? false));
  const submitted = new Set(
    s.presented.filter((m) =>
      togetherIn(free, partOf(m))
        ? ended[partOf(m)] && (s.attempts[m] ?? 0) === 0
        : m === shown && ended[partOf(m)] && inProgress(m),
    ),
  );

  return {
    ...s,
    attempts: s.attempts.map((held, m) => (submitted.has(m) ? held + 1 : held)),
    ended,
    savedSince: s.savedSince.map((held, m) => !submitted.has(m) && held),
    valueless: s.valueless.map((held, m) =>
      submitted.has(m) && !(s.saved[m] ?? false) ? held + 1 : held,
    ),
  };
};

/**
 * The situations a refused presentation of `m` reaches.
 *
 * @param s - The state before it.
 * @param laws - The laws it breaks.
 * @param m - The member it presents.
 */
const refusedSituationsOf = (
  s: PartsState,
  laws: readonly LedgerLawName[],
  m: number,
): readonly PartsSituation[] => {
  const shown = shownOf(s);
  const [only] = laws;
  const alone = laws.length === 1;

  return [
    ...(laws.includes("Parts in turn") ? (["refused: Parts in turn"] as const) : []),
    ...(laws.includes("Ended part never presented")
      ? (["refused: Ended part never presented"] as const)
      : []),
    ...(laws.includes("Ended part never presented") &&
    shown !== undefined &&
    partOf(shown) === 1 &&
    partOf(m) === 0
      ? (["refused: a back-step from the second part into the first"] as const)
      : []),
    ...(alone && only === "Linear never back" && partOf(m) === 1
      ? (["refused: Linear never back inside the second part"] as const)
      : []),
    ...(alone && only === "Submitted together"
      ? (["refused: Submitted together, a simultaneous part left with no finish"] as const)
      : []),
  ];
};

/**
 * A move into an ended part, refused by the one law of that part's end: the move writes nothing
 * beyond itself, so no other law's premise stands.
 *
 * @param s - The state, unchanged.
 * @param law - The law.
 * @param reached - The situations it reaches.
 */
const refusedAloneStep = (
  s: PartsState,
  law: EndedPartLaw,
  reached: readonly PartsSituation[],
): PartsStep => [{ kind: "refusedAlone", law }, s, reached];

/**
 * Whether an answer or a skip of `m`, the member on screen, is a move into an ended part and that
 * alone: in an open candidate session, of a member shown whose part has ended, moving on to no
 * member of an ended part.
 *
 * @param s - The state.
 * @param m - The member on screen.
 * @param next - The member it moves on to, none where it stays.
 */
const intoEndedPart = (s: PartsState, m: number, next: Option.Option<number>): boolean =>
  s.open &&
  s.ended[partOf(m)] &&
  s.presented.includes(m) &&
  !Option.exists(next, (n) => s.ended[partOf(n)]);

/**
 * The situation a presentation into an ended part reaches, by its fixture and whether the finish
 * follows it.
 *
 * @param free - Whether the run's test is the free one.
 * @param finished - Whether the finish follows it.
 */
const intoEndedPresentation = (free: boolean, finished: boolean): PartsSituation => {
  if (finished) {
    return free
      ? "into an ended part, refused by its law alone: a presentation with its finish, the first part simultaneous"
      : "into an ended part, refused by its law alone: a presentation with its finish, both parts linear";
  }

  return free
    ? "into an ended part, refused by its law alone: a presentation, the first part simultaneous"
    : "into an ended part, refused by its law alone: a presentation, both parts linear";
};

/**
 * Whether a refusal names exactly one law, `law`, and no other.
 *
 * @param refused - The refusal.
 * @param law - The law.
 * @returns Whether it names that law alone.
 */
const refusedAlone = (refused: BrokenLaws, law: LedgerLawName) => {
  const laws = refusedLawsOf(refused);

  return laws.length > 0 && laws.every((broken) => broken.law.entry.name === law);
};

/**
 * Whether a move's outcome is what the model says it must be.
 *
 * @param want - What it must do.
 * @param accepted - The kind of a write that succeeded, none where it failed.
 * @param refusal - The laws that refused it, none where none did.
 * @returns Whether they agree.
 */
const wantHeld = (
  want: PartsWant,
  accepted: Option.Option<string>,
  refusal: Option.Option<BrokenLaws>,
): boolean => {
  switch (want.kind) {
    case "refused": {
      return Option.exists(refusal, (refused) => refusedBy(refused, want.laws));
    }
    case "refusedAlone": {
      return Option.exists(refusal, (refused) => refusedAlone(refused, want.law));
    }
    case "accepted":
    case "unchanged": {
      return Option.contains(accepted, want.kind);
    }
  }
};

/**
 * What a move must do, in words.
 *
 * @param want - What it must do.
 */
const wantText = (want: PartsWant): string => {
  switch (want.kind) {
    case "refused": {
      return `refused by one of ${want.laws.join(", ")}`;
    }
    case "refusedAlone": {
      return `refused by ${want.law} alone`;
    }
    case "accepted":
    case "unchanged": {
      return want.kind;
    }
  }
};

/**
 * A finish that ends no part and closes nothing: it grades every attempt of the sitting awaiting
 * its response processing (`#ledger/finish.ts`, `gradeAttemptOf`), and else writes nothing.
 *
 * @param s - The state.
 * @param unchanged - The situations it reaches where it writes nothing.
 */
const finishAloneStep = (s: PartsState, unchanged: readonly PartsSituation[]): PartsStep =>
  s.pending
    ? [
        { kind: "accepted" },
        { ...s, pending: false },
        ["a finish that ends no part grades the attempts awaiting their processing"],
      ]
    : [{ kind: "unchanged" }, s, unchanged];

/**
 * A move that writes nothing.
 *
 * @param s - The state, unchanged.
 */
const unchangedStep = (s: PartsState): PartsStep => [{ kind: "unchanged" }, s, []];

/**
 * A move refused naming one of `laws`.
 *
 * @param s - The state, unchanged.
 * @param laws - The laws.
 * @param reached - The situations it reaches.
 */
const refusedStep = (
  s: PartsState,
  laws: readonly LedgerLawName[],
  reached: readonly PartsSituation[],
): PartsStep => [{ kind: "refused", laws }, s, reached];

/**
 * A start at `at`: once, at an entry no law refuses.
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 * @param at - The member.
 */
const startStepOf = (free: boolean, s: PartsState, at: number): PartsStep => {
  if (s.started) {
    return unchangedStep(s);
  }

  const laws = presentationLawsOf(free, s, at, s, false);

  return laws.length > 0
    ? refusedStep(s, laws, refusedSituationsOf(s, laws, at))
    : [{ kind: "accepted" }, { ...s, open: true, presented: [at], started: true }, []];
};

/**
 * A presentation of `at`, ending the parts it leaves, and with the finish after it where
 * `finished`.
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 * @param at - The member.
 * @param finished - Whether the finish follows it.
 */
const presentStepOf = (free: boolean, s: PartsState, at: number, finished: boolean): PartsStep => {
  if (!s.open) {
    return finished ? finishAloneStep(s, []) : unchangedStep(s);
  }

  if (s.ended[partOf(at)]) {
    return refusedAloneStep(s, "Ended part never presented", [
      ...refusedSituationsOf(s, ["Ended part never presented"], at),
      intoEndedPresentation(free, finished),
    ]);
  }

  const crosses = partOf(at) === 1 && !s.ended[0];
  const ended: readonly [boolean, boolean] = crosses ? [true, s.ended[1]] : s.ended;
  const moved = { ...s, ended, presented: [...s.presented, at] };
  const after = finished ? { ...closedOf(free, moved, ended), pending: false } : moved;
  const laws = presentationLawsOf(free, s, at, after, true);
  if (laws.length > 0) {
    return refusedStep(s, laws, refusedSituationsOf(s, laws, at));
  }

  const shown = shownOf(s);

  return [
    { kind: "accepted" },
    after,
    [
      ...(crosses ? (["a move enters the next part with nothing between"] as const) : []),
      ...(crosses && free && finished
        ? ([
            "the move out of a simultaneous part with its finish submits its shown members",
          ] as const)
        : []),
      ...(free && partOf(at) === 0 && shown !== undefined && at > shown + 1
        ? (["a forward jump inside a nonlinear first part"] as const)
        : []),
    ],
  ];
};

/**
 * A save of `at`, with a value: of a member shown, in an open candidate session, its part not
 * ended; a member closed by its one attempt takes none.
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 * @param at - The member.
 */
const saveStepOf = (free: boolean, s: PartsState, at: number): PartsStep => {
  if ((s.attempts[at] ?? 0) > 0 && !unlimitedIn(free, at)) {
    return unchangedStep(s);
  }

  const laws: readonly LedgerLawName[] = [
    ...(s.presented.includes(at) ? [] : (["Shown before saved"] as const)),
    ...(s.open ? [] : (["Test snapshot of its session"] as const)),
    ...(s.ended[partOf(at)] ? (["Ended part never saved"] as const) : []),
  ];
  if (laws.length > 0) {
    const [only] = laws;

    return refusedStep(
      s,
      laws,
      laws.length === 1 && only === "Ended part never saved"
        ? ["refused: Ended part never saved"]
        : [],
    );
  }

  return [
    { kind: "accepted" },
    {
      ...s,
      saved: replacedAt(s.saved, at, true),
      savedSince: replacedAt(s.savedSince, at, true),
    },
    [],
  ];
};

/**
 * An answer or a skip of the member on screen, moving on to the member after it where `moveOn`.
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 * @param skip - Whether it is a skip.
 * @param moveOn - Whether it moves on.
 */
/**
 * The laws an attempt of `m` breaks: one outside an open candidate session, of a member never
 * shown, of an ended part, or of a simultaneous part before its end. Past the sitting's end its
 * outcome is final (every member attempted, each processed), so the attempt, pending its
 * processing, breaks "Final settled" too, and grizzle names the one law PostgreSQL meets first
 * among them.
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 * @param m - The member.
 */
const attemptLawsOf = (free: boolean, s: PartsState, m: number): readonly LedgerLawName[] => {
  const ended = s.ended[partOf(m)];

  return [
    ...(s.open ? [] : (["Test snapshot of its session", "Final settled"] as const)),
    ...(s.presented.includes(m) ? [] : (["In turn"] as const)),
    ...(ended ? (["Ended part never saved"] as const) : []),
    ...(!ended && togetherIn(free, partOf(m)) ? (["Submitted together"] as const) : []),
  ];
};

/**
 * The situations an accepted answer or skip of `m` reaches.
 *
 * @param crosses - Whether its move ends the first part.
 * @param skip - Whether it is a skip.
 * @param m - The member answered.
 */
const answerSituationsOf = (
  crosses: boolean,
  skip: boolean,
  m: number,
): readonly PartsSituation[] => {
  if (!crosses) {
    return [];
  }

  return skip && m === 2
    ? [
        "a move enters the next part with nothing between",
        "a part's last member skipped on into the next part: the skip its one attempt with no response",
      ]
    : ["a move enters the next part with nothing between"];
};

/**
 * An answer or a skip of the member on screen, moving on to the member after it where `moveOn`.
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 * @param skip - Whether it is a skip.
 * @param moveOn - Whether it moves on.
 */
const answerStepOf = (free: boolean, s: PartsState, skip: boolean, moveOn: boolean): PartsStep => {
  const m = shownOf(s) ?? 0;
  if ((s.attempts[m] ?? 0) > 0 && !unlimitedIn(free, m)) {
    return unchangedStep(s);
  }

  const attempts = replacedAt(s.attempts, m, (s.attempts[m] ?? 0) + 1);
  const next = moveOn && m + 1 < partPlaces && s.open ? Option.some(m + 1) : Option.none();
  if (intoEndedPart(s, m, next)) {
    return refusedAloneStep(s, "Ended part never saved", [
      skip
        ? "into an ended part, refused by its law alone: a skip of its member on screen"
        : "into an ended part, refused by its law alone: an answer of its member on screen",
    ]);
  }

  const crosses = Option.exists(
    next,
    (n) => partOf(n) === 1 && !s.ended[0] && !togetherIn(free, partOf(m)),
  );
  const ended: readonly [boolean, boolean] = crosses ? [true, s.ended[1]] : s.ended;
  const laws = [
    ...attemptLawsOf(free, s, m),
    ...Option.match(next, {
      onNone: () => [],
      onSome: (n) => presentationLawsOf(free, s, n, { attempts, ended }, crosses),
    }),
  ];
  if (laws.length > 0) {
    const leaving =
      togetherIn(free, partOf(m)) && Option.exists(next, (n) => partOf(n) === 1) && !s.ended[0];

    return refusedStep(s, laws, [
      ...Option.match(next, { onNone: () => [], onSome: (n) => refusedSituationsOf(s, laws, n) }),
      ...(leaving
        ? ([
            "refused: an answer in a simultaneous part, moving on into the next part, submits nothing alone",
          ] as const)
        : []),
    ]);
  }

  return [
    { kind: "accepted" },
    {
      ...s,
      attempts,
      ended,
      pending: true,
      presented: [...s.presented, ...Option.toArray(next)],
      savedSince: replacedAt(s.savedSince, m, false),
      valueless: skip ? replacedAt(s.valueless, m, (s.valueless[m] ?? 0) + 1) : s.valueless,
    },
    answerSituationsOf(crosses, skip, m),
  ];
};

/**
 * The end through the first part or the last, with its finish.
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 * @param last - Whether it ends through the last part.
 */
const finishStepOf = (free: boolean, s: PartsState, last: boolean): PartsStep => {
  const ending = s.open ? [0, 1].filter((p) => (p === 0 || last) && !(s.ended[p] ?? false)) : [];
  if (ending.length === 0) {
    return finishAloneStep(
      s,
      s.open && s.ended[0] ? ["into an ended part: an end through it writes nothing"] : [],
    );
  }

  const ended: readonly [boolean, boolean] = [true, last || s.ended[1]];
  const after = closedOf(free, s, ended);
  const shown = shownOf(s);
  const lastUnanswered =
    ended[1] &&
    shown === partPlaces - 1 &&
    (after.valueless[shown] ?? 0) > (s.valueless[shown] ?? 0);

  return [
    { kind: "accepted" },
    { ...after, open: !ended[1], pending: false },
    [
      ...(ending.length === 2 ? (["a forced end ends every remaining part at once"] as const) : []),
      ...(lastUnanswered
        ? (["the test's last member ended unanswered: its one attempt with no response"] as const)
        : []),
    ],
  ];
};

/**
 * The resumption where the candidate left it: the member on screen where its part has not ended,
 * else the next part's first member.
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 */
const resumeStepOf = (free: boolean, s: PartsState): PartsStep => {
  const shown = shownOf(s);
  if (!s.started || s.open || s.ended[1] || shown === undefined) {
    return unchangedStep(s);
  }

  const entry = s.ended[partOf(shown)] ? 3 : shown;
  const laws = presentationLawsOf(free, s, entry, s, false);

  return laws.length > 0
    ? refusedStep(s, laws, refusedSituationsOf(s, laws, entry))
    : [
        { kind: "accepted" },
        { ...s, open: true, presented: [...s.presented, entry] },
        entry === shown
          ? []
          : ["a resumption after a part's end enters the next part's first member"],
      ];
};

/**
 * The model of a two-part sitting, one move: from QTI 3.0.1's normative text, written apart from
 * the code: one sequence from the first part's first item to the last part's last (§5.98, reading
 * `parts-in-order`), so a move into a later part ends every part it leaves and an entry into a part
 * before the one before it ends is refused; in a linear part each item in turn, never back (Table
 * 5.159.4); an item of an individual linear part closed when the candidate moves on from it, a
 * skip its one attempt with no response (Tables 7.19.1, 7.19.6, §5.115, reading
 * `linear-individual-move-on-closes`); a simultaneous part's attempts only with its end, which
 * submits every member of it shown (Table 5.159.5); nothing of an ended part presented or saved
 * (§5.79, Table 7.19.3, reading `part-end-closes`); a save or an attempt only of a member shown and
 * inside an open candidate session; and the end of the last part the sitting's, its outcome
 * processing run then and only then (§5.102, reading `outcome-once-at-sitting-end`).
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 * @param move - The move.
 */
const partsStepOf = (free: boolean, s: PartsState, move: PartsMove): PartsStep => {
  switch (move.kind) {
    case "start": {
      return startStepOf(free, s, move.at);
    }
    case "present":
    case "presentFinished": {
      return presentStepOf(free, s, move.at, move.kind === "presentFinished");
    }
    case "save": {
      return saveStepOf(free, s, move.at);
    }
    case "answer":
    case "skip": {
      return answerStepOf(free, s, move.kind === "skip", move.moveOn);
    }
    case "finish": {
      return finishStepOf(free, s, move.last);
    }
    case "suspend": {
      return s.open ? [{ kind: "accepted" }, { ...s, open: false }, []] : unchangedStep(s);
    }
    case "resume": {
      return resumeStepOf(free, s);
    }
  }
};

/**
 * A two-part sitting before its take.
 */
const partsInitial: PartsState = {
  attempts: Arr.makeBy(partPlaces, () => 0),
  ended: [false, false],
  open: false,
  pending: false,
  presented: [],
  saved: Arr.makeBy(partPlaces, () => false),
  savedSince: Arr.makeBy(partPlaces, () => false),
  started: false,
  valueless: Arr.makeBy(partPlaces, () => 0),
};

/**
 * A run's moves held to the model: each move's want, the situations they reach, and the sitting
 * after the last.
 *
 * @param run - The run.
 */
const partsExpectedOf = (run: PartsRun) => {
  const reached: PartsSituation[] = [];
  const wants: PartsWant[] = [];
  let state = partsInitial;
  for (const move of run.moves) {
    const [want, after, stepReached] = partsStepOf(run.free, state, move);

    wants.push(want);
    for (const situation of stepReached) {
      reached.push(situation);
    }
    state = after;
  }

  return { reached, state, wants } as const;
};

/**
 * A finish drawn by where the candidate stands, now and then: through the first part while a
 * member of it is on screen, so moves into the ended part follow it; and through the last part
 * while its last member is on screen, so that member may end unanswered.
 *
 * @param s - The state.
 * @param shown - The member on screen.
 * @param source - The draw's source.
 * @returns The finish, or none, the move then drawn by its weights.
 */
const endingMoveOf = (
  s: PartsState,
  shown: number | undefined,
  source: Parameters<Gen<PartsMove>>[0],
): PartsMove | undefined => {
  if (!s.open || shown === undefined || int(0, 4)(source) > 0) {
    return undefined;
  }

  if (partOf(shown) === 0 && !s.ended[0]) {
    return { kind: "finish", last: false };
  }

  return shown === partPlaces - 1 && !s.ended[1] ? { kind: "finish", last: true } : undefined;
};

/**
 * One move a run draws in a state: a start first; a resumption, mostly, where the sitting is
 * suspended; else a move of an open session, each kind by its weight.
 *
 * @param s - The state.
 */
const partsMoveOf =
  (s: PartsState): Gen<PartsMove> =>
  (source) => {
    const shown = shownOf(s);
    const member = (lean: number) =>
      int(0, 2)(source) > 0 ? lean : int(0, partPlaces - 1)(source);
    if (!s.started) {
      return { at: member(0), kind: "start" };
    }

    if (!s.open && !s.ended[1] && int(0, 4)(source) > 0) {
      return { kind: "resume" };
    }

    const ending = endingMoveOf(s, shown, source);
    if (ending !== undefined) {
      return ending;
    }

    const next = shown === undefined ? 0 : Math.min(shown + 1, partPlaces - 1);
    const pick = int(0, 15)(source);
    if (pick < 8) {
      return pick < 7
        ? { kind: pick < 5 ? "answer" : "skip", moveOn: true }
        : { kind: "answer", moveOn: false };
    }

    if (pick < 11) {
      const back = Math.max((shown ?? 0) - 1, 0);

      return {
        at: int(0, 3)(source) === 0 ? back : member(next),
        kind: pick < 9 ? "present" : "presentFinished",
      };
    }

    if (pick < 14) {
      return pick < 12
        ? { at: member(shown ?? 0), kind: "save" }
        : { kind: "finish", last: boolean(source) };
    }

    return { kind: "suspend" };
  };

/**
 * The two-part runs: the test, then two to ten moves, each drawn by weights that follow the
 * model's state ({@link partsMoveOf}), so a run reaches the boundary and past it as a child does,
 * and every move is still drawn from every kind.
 */
const partsRuns: Gen<PartsRun> = (source) => {
  const free = boolean(source);
  const length = int(2, 10)(source);
  const moves: PartsMove[] = [];
  let state = partsInitial;
  while (moves.length < length) {
    const move = partsMoveOf(state)(source);

    moves.push(move);
    [, state] = partsStepOf(free, state, move);
  }

  return { free, moves };
};

/**
 * A run of `free`'s test that begins with `prefix` and goes on by the drawn moves
 * ({@link partsMoveOf}) for up to four more: an aim at a situation the prefix reaches.
 *
 * @param free - Whether the run's test is the free one.
 * @param prefix - The moves it begins with.
 */
const continuedFrom =
  (free: boolean, prefix: readonly PartsMove[]): Gen<PartsRun> =>
  (source) => {
    const length = prefix.length + int(0, 4)(source);
    const moves: PartsMove[] = [];
    let state = partsInitial;
    for (const move of prefix) {
      moves.push(move);
      [, state] = partsStepOf(free, state, move);
    }

    while (moves.length < length) {
      const move = partsMoveOf(state)(source);

      moves.push(move);
      [, state] = partsStepOf(free, state, move);
    }

    return { free, moves };
  };

/**
 * The runs aimed at the situations a draw of every kind of move reaches seldom: each the shortest
 * way there, then drawn moves.
 */
const partsAims = [
  [
    "a forward jump inside a nonlinear first part",
    continuedFrom(true, [
      { at: 0, kind: "start" },
      { at: 2, kind: "present" },
    ]),
  ],
  [
    "refused: Linear never back inside the second part",
    continuedFrom(false, [
      { at: 0, kind: "start" },
      { kind: "answer", moveOn: true },
      { kind: "answer", moveOn: true },
      { kind: "answer", moveOn: true },
      { kind: "answer", moveOn: true },
      { at: 3, kind: "present" },
    ]),
  ],
  [
    "into an ended part, refused by its law alone: a skip of its member on screen",
    continuedFrom(false, [
      { at: 0, kind: "start" },
      { kind: "answer", moveOn: true },
      { kind: "finish", last: false },
      { kind: "skip", moveOn: false },
    ]),
  ],
  [
    "refused: Ended part never saved",
    continuedFrom(false, [
      { at: 0, kind: "start" },
      { kind: "answer", moveOn: true },
      { kind: "finish", last: false },
      { at: 1, kind: "save" },
    ]),
  ],
] as const;

/**
 * A two-part test's member, by its item ref's identifier.
 */
type PartRef = (typeof partMembers)[number]["ref"];

/**
 * The item ref of each two-part member's item document.
 */
const partRefOf: ReadonlyMap<string, PartRef> = new Map(
  partMembers.map(({ path, ref }) => [path, ref]),
);

/**
 * The item ref of the member at `m`.
 *
 * @param m - The member's place.
 */
const partRefAt = (m: number): PartRef => partMembers[m]?.ref ?? "part-a";

/**
 * A text response to the member at `m`, its value naming the member and `how`.
 *
 * @param m - The member's place.
 * @param how - What gave it, a save or an answer.
 */
const partTextOf = (m: number, how: string) =>
  responseParamsOf({
    RESPONSE: {
      baseType: "string",
      cardinality: "single",
      values: [{ baseType: "string", value: `${partRefAt(m)} ${how}` }],
    },
  });

/**
 * One two-part run: a fresh child's sitting of its test, taken by the test runtime's own take, each
 * move held to what the model says it must do, then the sitting held to the model's: each member's
 * attempts and those with no response value, its presentations in order, and whether it is final
 * with its test's outcome processing run, none before its end ("Run after the end").
 *
 * @param run - The run.
 * @param child - The run's fresh child.
 * @param note - Records the situation the run reaches.
 */
const holdParts = (run: PartsRun, child: string, note: (situation: PartsSituation) => void) =>
  Effect.gen(function* hold() {
    const expected = partsExpectedOf(run);
    for (const situation of expected.reached) {
      note(situation);
    }

    const { suite } = yield* SuiteLogin;
    const db = yield* Db.open(suite.roles.result_runner, {});
    const sitting = { child, stage: 1n };
    const test = run.free ? PARTS_FREE_TEST : PARTS_TEST;
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: test, seed: DECISION },
    });
    assert.strictEqual(taken.kind, "accepted", `${test}: the sitting, as the take writes it`);

    const moveOf = (move: PartsMove, s: PartsState) =>
      Effect.gen(function* moved() {
        const shown = shownOf(s) ?? 0;
        const next =
          (move.kind === "answer" || move.kind === "skip") && move.moveOn && shown + 1 < partPlaces
            ? [{ item: partRefAt(shown + 1) }]
            : [];
        switch (move.kind) {
          case "start": {
            return yield* db.workload.startTest.once({
              facts: {},
              params: { ...sitting, item: partRefAt(move.at) },
            });
          }
          case "present": {
            return yield* db.workload.presentItem.once({
              facts: {},
              params: { ...sitting, item: partRefAt(move.at) },
            });
          }
          case "presentFinished": {
            return yield* db.workload.presentFinished.once({
              facts: {},
              params: { ...sitting, item: partRefAt(move.at) },
            });
          }
          case "save": {
            const values = yield* partTextOf(move.at, "saved");

            return yield* db.workload.saveTestItem.once({
              facts: {},
              params: {
                ...sitting,
                given: BrowserReading(1n),
                item: partRefAt(move.at),
                ...values,
              },
            });
          }
          case "skip": {
            const values = yield* responseParamsOf({});

            return yield* db.workload.skipTestItem.once({
              facts: {},
              params: {
                ...sitting,
                given: BrowserReading(1n),
                item: partRefAt(shown),
                next,
                ...values,
              },
            });
          }
          case "answer": {
            const values = yield* partTextOf(shown, "answered");

            return yield* db.workload.answerTestItem.once({
              facts: {},
              params: {
                ...sitting,
                given: BrowserReading(1n),
                item: partRefAt(shown),
                next,
                ...values,
              },
            });
          }
          case "finish": {
            return yield* db.workload.finishTest.once({
              facts: {},
              params: { ...sitting, part: move.last ? "second" : "first" },
            });
          }
          case "suspend": {
            return yield* db.workload.suspendTest.once({ facts: {}, params: sitting });
          }
          case "resume": {
            return yield* db.workload.resumeLastTest.once({ facts: {}, params: sitting });
          }
        }
      });

    yield* Effect.reduce(
      Arr.zip(run.moves, expected.wants),
      () => partsInitial,
      (s, [move, want], i) =>
        Effect.gen(function* checked() {
          const what = `${test}: move ${String(i + 1)}, ${JSON.stringify(move)}`;
          const outcome = yield* Effect.result(moveOf(move, s));

          assert.isTrue(
            wantHeld(
              want,
              Result.isSuccess(outcome) ? Option.some(outcome.success.kind) : Option.none(),
              Result.isFailure(outcome) && outcome.failure.kind === "refused"
                ? Option.some(outcome.failure.refused)
                : Option.none(),
            ),
            `${what}: ${wantText(want)}, got ${Formatter.format(outcome)}`,
          );

          return partsStepOf(run.free, s, move)[1];
        }),
    );

    const attempts = Arr.fromIterable(
      yield* db.workload.attemptsOf.once({ facts: {}, params: { child } }),
    ).filter((row) => row.package === PACKAGE);
    const strings = Arr.fromIterable(
      yield* db.workload.snapshotStringsOf.once({ facts: {}, params: { child } }),
    );
    const counted = Arr.makeBy(partPlaces, (m) =>
      attempts.filter((row) => partRefOf.get(row.path) === partRefAt(m)),
    );
    const presented = Arr.sort(
      Arr.fromIterable(yield* db.workload.presentationsOf.once({ facts: {}, params: { child } })),
      Order.mapInput(Order.BigInt, (row: Readonly<{ at: bigint }>) => row.at),
    ).map((row) => partRefOf.get(row.path) ?? row.path);
    const finals = Arr.fromIterable(
      yield* db.workload.finalsOf.once({ facts: {}, params: { child } }),
    );
    const runs = Arr.fromIterable(
      yield* db.workload.testRunsOf.once({ facts: {}, params: { child } }),
    );
    const valued = (row: Readonly<{ at: bigint; n: bigint; path: string }>) =>
      strings.some(
        (value) =>
          value.path === row.path &&
          value.n === row.n &&
          value.at === row.at &&
          value.variable === "RESPONSE",
      );

    assert.deepStrictEqual<unknown>(
      {
        attempts: counted.map((rows) => rows.length),
        final: finals.length > 0,
        presented,
        ran: runs.length > 0,
        valueless: counted.map((rows) => rows.filter((row) => !valued(row)).length),
      },
      {
        attempts: expected.state.attempts,
        final: expected.state.ended[1],
        presented: expected.state.presented.map(partRefAt),
        ran: expected.state.ended[1],
        valueless: expected.state.valueless,
      },
      `${test}: the sitting after its moves`,
    );
  });

/**
 * The application's addresses as a host gives them, for the served pair: each file at
 * `media/<the hex of its SHA-256>`, and its frame page with the digest `framePage` gives it in
 * this build.
 */
const servedHost = Effect.map(
  framePage.pipe(Effect.provide(DigestService.layerWebCrypto)),
  (framed) => ({
    mediaUrlOf: (digest: { readonly toHex: () => string }) => `media/${digest.toHex()}`,
    pciFrame: { digest: framed.digest, loader: "/pci/frame.html" },
  }),
);

/**
 * The served pair at the boundary of the linear two-part test: each member's item opened as the
 * delivery opens it (`servedItemOf`, `openServedItem`), the companion materials it lists, held to
 * its document's: the first part's members list none, its first an empty
 * `qti-companion-materials-info` (reading `companion-materials-empty`), and the second part's each
 * a scientific calculator, so a host that shows a calculator exactly while the served item lists
 * one (`#plate/ui/item/contents/companion-materials.tsx`) shows item k, the first part's last,
 * without it and item k + 1, the second part's first, with it, and nothing between them.
 */
const servedPair = Effect.gen(function* served() {
  const host = yield* servedHost;
  const { suite } = yield* SuiteLogin;
  const db = yield* Db.open(suite.roles.result_runner, {});
  const listed = yield* Effect.forEach(partMembers, ({ path, ref }) =>
    Effect.gen(function* open() {
      const found = yield* db.workload.servedItemOf.once({
        facts: {},
        params: { package: PACKAGE, path },
      });
      const rows = Option.getOrThrowWith(
        Option.fromUndefinedOr(Arr.fromIterable(found)[0]?.item[0]),
        () => new Error(`${ref}: no item read`),
      );
      const opened = yield* openServedItem(rows, "seed", { readAloud: false }, host);

      return [
        ref,
        opened.item.item.content["qti-companion-materials-info"].flatMap((node) =>
          node.materials.map((material) =>
            material.kind === "calculator"
              ? `calculator ${material.calculatorType}`
              : material.kind,
          ),
        ),
      ] as const;
    }),
  );
  assert.deepStrictEqual<unknown>(
    Object.fromEntries(listed),
    {
      "part-a": [],
      "part-b": [],
      "part-c": ["calculator scientific"],
      "part-d": ["calculator scientific"],
      "part-u": [],
    },
    "each served member lists its own companion materials: none in the first part, a scientific calculator in the second",
  );
});

describe.skipIf(Option.isNone(lease))(
  "an AI-graded essay's result relations, a templated item's take and an adaptive item's attempts, on the runner's database",
  () => {
    layer(movedSuiteLayer.pipe(Layer.provideMerge(suiteLayerOf("results"))), {
      excludeTestServices: true,
    })(
      "waiting, grading in the write after which nothing waits, operands, status, values and credit under a composition with rubric-score's grader",
      (it) => {
        it.effect(
          "publishes the essay, and holds every case of every family to the oracle",
          (ctx) =>
            Effect.gen(function* holdEveryCase() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const exhausted = yield* searched(
                ctx,
                exhaust(
                  {
                    box: "every case of the essay, history and bounds families, each on a fresh child",
                    caseHang,
                    coverage: requiredInSpace<Situation>(situations),
                    generator: space,
                    literal: (c: Case) => c.name,
                    oracle: {
                      kind: "specification",
                      name: "expectedOf, the rule table: Results Reporting 2.7.7, ASI 5.37 and 5.42, rubric-score's contract, the owner's credit, grading in the write's own transaction",
                    },
                    suite: "ledger/results/essay",
                  },
                  (row, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdCase(row, `user_ledger${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              );
              yield* Effect.log(
                `the essay's result relations held over ${String(exhausted.cases)} cases`,
              );
            }).pipe(Effect.orDie),
        );

        it.effect(
          "demands a draw only an earlier draw's value reaches in a later wave, and holds each wave",
          (ctx) =>
            Effect.gen(function* holdEveryWave() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const exhausted = yield* searched(
                ctx,
                exhaust(
                  {
                    box: "every pair of replies of the wave's two draws, each on a fresh child",
                    caseHang,
                    coverage: requiredInSpace<WaveSituation>(waveSituations),
                    generator: waveSpace,
                    literal: (c: WaveCase) => c.name,
                    oracle: {
                      kind: "specification",
                      name: "the wave's rule: a recorded application is demanded when the run reaches it, so the second draw only after the first's reply reaches it",
                    },
                    suite: "ledger/results/wave",
                  },
                  (row, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdWave(row, `user_wave${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              );
              yield* Effect.log(`the waves held over ${String(exhausted.cases)} cases`);
            }).pipe(Effect.orDie),
        );

        it.effect(
          "takes the templated item under any seed, and holds what the take stored to its run",
          (ctx) =>
            Effect.gen(function* holdEveryTake() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const explored = yield* searched(
                ctx,
                explore(
                  {
                    caseHang,
                    coverage: required<TakeSituation>(takeSituations, {
                      cases: takeRuns,
                      sense: notesOnly,
                    }),
                    draw: drawnBy(takeSpace),
                    kept: [],
                    literal: (c) => c.name,
                    oracle: {
                      kind: "specification",
                      name: "takeExpectedOf, the take's table: what template processing set (QTI 3.0.1 §2.2.1) and nothing declared, T the machine's own run's",
                    },
                    runs: takeRuns,
                    shrink: completeShrink,
                    steerEvery: 8,
                    suite: "ledger/results/take",
                  },
                  (row, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdTake(row, `user_ledgertake${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              );
              yield* Effect.log(`the take held over ${String(explored.cases)} seeds`);
            }).pipe(Effect.orDie),
        );

        it.effect(
          "grades the operators item through the ledger's own grading, its operators given the registry's tables",
          (ctx) =>
            Effect.gen(function* holdEveryOperatorsCase() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const exhausted = yield* searched(
                ctx,
                exhaust(
                  {
                    box: "each MATH answer with each PHRASE answer, each on a fresh child",
                    caseHang,
                    coverage: requiredInSpace<OperatorsSituation>(operatorsSituations),
                    generator: operatorsSpace,
                    literal: (c: OperatorsCase) => c.name,
                    oracle: {
                      kind: "specification",
                      name: "operatorsExpectedOf: math-canonical's form against the key's, phrase-distance at 0 under the seed's irregular-plurals table in its plurals role, the owner's credit",
                    },
                    suite: "ledger/results/operators",
                  },
                  (row, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdOperators(row, `user_ledgerops${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              );
              yield* Effect.log(`the operators item held over ${String(exhausted.cases)} cases`);
            }).pipe(Effect.orDie),
        );

        it.effect(
          "grades a braced pattern by the run's own declarations: an item's, a located template's, and a name declared nowhere",
          (ctx) =>
            Effect.gen(function* holdEveryPatternsCase() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const exhausted = yield* searched(
                ctx,
                exhaust(
                  {
                    box: "each patterns item with each answer, each on a fresh child",
                    caseHang,
                    coverage: requiredInSpace<PatternsSituation>(patternsSituations),
                    generator: patternsSpace,
                    literal: (c: PatternsCase) => c.name,
                    oracle: {
                      kind: "specification",
                      name: "patternsExpectedOf: QTI 3.0.1 §9.3.4's StringOrVariableRef, a braced name a declared variable's value, else the string itself, §5.104.1's Appendix F match",
                    },
                    suite: "ledger/results/patterns",
                  },
                  (row, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdPatterns(row, `user_ledgerpat${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              );
              yield* Effect.log(`the patterns items held over ${String(exhausted.cases)} cases`);
            }).pipe(Effect.orDie),
        );

        it.effect(
          "grades the draw item's attempts, adaptive and not, and holds every case to the oracle",
          (ctx) =>
            Effect.gen(function* holdEveryDrawCase() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const explored = yield* searched(
                ctx,
                explore(
                  {
                    caseHang,
                    coverage: required<DrawSituation>(drawSituations, {
                      cases: mostCases,
                      sense: notesOnly,
                    }),
                    draw: drawnBy(drawSpace),
                    kept: [],
                    literal: (c) => JSON.stringify(c),
                    oracle: {
                      kind: "specification",
                      name: "drawExpectedOf: info §2.2.2.3 (an adaptive item's outcomes retained, a non-adaptive item's at their defaults), ASI Table 4.5's defaults, the draw item's response processing, qti-match over a multiple container (Table 6.9.21)",
                    },
                    runs: 48,
                    shrink: completeShrink,
                    steerEvery: 16,
                    suite: "ledger/results/adaptive",
                  },
                  (row, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdDrawCase(row, `user_ledgerdraw${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              );
              yield* Effect.log(
                `the draw item's outcomes held over ${String(explored.cases)} cases`,
              );
            }).pipe(Effect.orDie),
        );

        it.effect(
          "reads a sitting's item sessions each at its latest attempt, as it stands, with its credit and marks, an essay waiting for a person among them",
          (ctx) =>
            Effect.gen(function* holdEveryReview() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const explored = yield* searched(
                ctx,
                explore(
                  {
                    caseHang,
                    coverage: required<ReviewSituation>(reviewSituations, {
                      cases: mostCases,
                      sense: notesOnly,
                    }),
                    draw: drawnBy(reviewSpace),
                    kept: [],
                    literal: (c) => JSON.stringify(c),
                    oracle: {
                      kind: "specification",
                      name: "reviewExpectedOf: Results Reporting reports an item session at its last attempt (Table 2.7.7, pendingResponseProcessing's responses alone), info §2.2.2.3, the owner's credit, a mark right on a given value the correct response holds, wrong on one it does not and missed on one no given value took",
                    },
                    runs: 12,
                    shrink: completeShrink,
                    steerEvery: 4,
                    suite: "ledger/results/review",
                  },
                  (row, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdReview(row, `user_ledgerreview${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              );
              yield* Effect.log(`the review read held over ${String(explored.cases)} cases`);
            }).pipe(Effect.orDie),
        );

        it.effect(
          "holds a test's responses to its candidate sessions and its time, and reads back each move's standing",
          (ctx) =>
            Effect.gen(function* holdEveryResponse() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const explored = yield* onMovedClock(
                searched(
                  ctx,
                  explore(
                    {
                      caseHang,
                      coverage: required<ResponseSituation>(responseSituations, {
                        cases: mostCases,
                        sense: notesOnly,
                      }),
                      draw: drawnBy(responseSpace),
                      kept: [],
                      literal: (c) => JSON.stringify(c),
                      oracle: {
                        kind: "specification",
                        name: "responseExpectedOf: inside a candidate session (QTI 3.0.1 §2.2.1), of a member shown (§2.3), arriving, by the database's stamp, within its time and the in-flight grace unless the test allows late submission (Table 7.40.3), the browser's reading deciding nothing",
                      },
                      runs: 32,
                      shrink: completeShrink,
                      steerEvery: 8,
                      suite: "ledger/results/responses",
                    },
                    (row, c) =>
                      Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                        Effect.flatMap((k) =>
                          holdResponse(row, `user_ledgerresp${String(k)}`, (situation) => {
                            c.note(situation);
                          }),
                        ),
                        Effect.orDie,
                      ),
                  ),
                ),
              );
              yield* Effect.log(`the responses held over ${String(explored.cases)} cases`);
            }).pipe(Effect.orDie),
        );

        it.effect(
          "submits the latest save admitted by the database's clock, a later one within the in-flight grace and none past it",
          (ctx) =>
            Effect.gen(function* holdEverySupersedeCase() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const exhausted = yield* onMovedClock(
                searched(
                  ctx,
                  exhaust(
                    {
                      box: "an in-time save, then a later one at each microsecond of the deadline's edge and the in-flight grace's edge and every odd second from one to one short of twice the grace past the deadline, 16 cases, each on a fresh child",
                      caseHang,
                      coverage: requiredInSpace<SupersedeSituation>(supersedeSituations),
                      generator: supersedeSpace,
                      literal: (c: SupersedeCase) => c.name,
                      oracle: {
                        kind: "specification",
                        name: "supersedeExpectedOf: the database is the clock; what arrives by the deadline and the in-flight grace is admitted, the latest save winning, and the end submits it (Table 7.40.3, §2.2.4)",
                      },
                      suite: "ledger/results/supersede",
                    },
                    (row, c) =>
                      Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                        Effect.flatMap((k) =>
                          holdSupersede(row, `user_ledgersup${String(k)}`, (situation) => {
                            c.note(situation);
                          }),
                        ),
                        Effect.orDie,
                      ),
                  ),
                ),
              );
              yield* Effect.log(`the supersedes held over ${String(exhausted.cases)} cases`);
            }).pipe(Effect.orDie),
        );

        it.effect(
          "charges a candidate session up to its last sign of presence, never a closed tab's time",
          (ctx) =>
            Effect.gen(function* holdEveryPresenceCase() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const explored = yield* onMovedClock(
                searched(
                  ctx,
                  explore(
                    {
                      caseHang,
                      coverage: required<PresenceSituation>(presenceSituations, {
                        cases: mostCases,
                        sense: notesOnly,
                      }),
                      draw: drawnBy(presenceSpace),
                      kept: [],
                      literal: (c) => JSON.stringify(c),
                      oracle: {
                        kind: "specification",
                        name: "presenceExpectedOf: a candidate session is charged up to its last sign of presence (H10), and one whose last sign is past its deadline is refused its suspension (Table 7.40)",
                      },
                      runs: 24,
                      shrink: completeShrink,
                      steerEvery: 8,
                      suite: "ledger/results/presence",
                    },
                    (row, c) =>
                      Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                        Effect.flatMap((k) =>
                          holdPresence(row, `user_ledgerpres${String(k)}`, (situation) => {
                            c.note(situation);
                          }),
                        ),
                        Effect.orDie,
                      ),
                  ),
                ),
              );
              yield* Effect.log(`the presences held over ${String(explored.cases)} cases`);
            }).pipe(Effect.orDie),
        );

        it.effect(
          "keeps one presence window a stretch of beacons, refuses an overlap, and credits each visit from the first beacon to the last",
          (ctx) =>
            Effect.gen(function* holdEveryWindowCase() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const explored = yield* onMovedClock(
                searched(
                  ctx,
                  explore(
                    {
                      caseHang,
                      coverage: required<WindowSituation>(windowSituations, {
                        cases: mostCases,
                        sense: notesOnly,
                      }),
                      draw: drawnBy(windowSpace),
                      kept: [],
                      literal: (c) => JSON.stringify(c),
                      oracle: {
                        kind: "specification",
                        name: "windowExpectedOf: the owner's presence design (2026-11-23), a window grown within 3 s, `[first, last + 1 µs)`, no two overlapping, only an open session's beacon putting one, each visit credited from a window's first beacon to its last within its span, cut at the sitting's next moment",
                      },
                      runs: 32,
                      shrink: completeShrink,
                      steerEvery: 8,
                      suite: "ledger/results/windows",
                    },
                    (row, c) =>
                      Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                        Effect.flatMap((k) =>
                          holdWindow(row, `user_ledgerwin${String(k)}`, (situation) => {
                            c.note(situation);
                          }),
                        ),
                        Effect.orDie,
                      ),
                  ),
                ),
              );
              yield* Effect.log(`the windows held over ${String(explored.cases)} cases`);
            }).pipe(Effect.orDie),
        );

        it.effect(
          "puts the windows the serial reference gives for any run of beacons, in any order, and credits them by UTC day",
          (ctx) =>
            Effect.gen(function* holdEveryBeaconRun() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              yield* onMovedClock(
                searched(
                  ctx,
                  explore(
                    {
                      caseHang,
                      coverage: required<BeaconSituation>(beaconSituations, {
                        cases: mostCases,
                        sense: notesOnly,
                      }),
                      draw: drawnBy(beaconRuns),
                      kept: [],
                      literal: (run) => JSON.stringify(run),
                      oracle: {
                        kind: "second-implementation",
                        name: "windowsOfReadings and creditByDayOf: the readings sorted, each run whose gaps are within the grace one window, credited first beacon to last and split at UTC midnights",
                      },
                      runs: 64,
                      shrink: completeShrink,
                      steerEvery: 16,
                      suite: "ledger/results/beacons",
                    },
                    (run, c) =>
                      Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                        Effect.flatMap((k) =>
                          holdBeacons(run, `user_ledgerrun${String(k)}`, (situation) => {
                            c.note(situation);
                          }),
                        ),
                        Effect.orDie,
                      ),
                  ),
                ),
              );
            }).pipe(Effect.orDie),
        );

        it.effect(
          "delivers item-session controls on an individual part's item refs alone, and holds every answer, presentation and end to them",
          (ctx) =>
            Effect.gen(function* holdEveryControlsCase() {
              yield* Effect.scoped(published);

              const { suite } = yield* SuiteLogin;
              const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
              const delivered = new Set(
                Arr.fromIterable(
                  yield* db.workload.deliveredTestsOf.once({
                    facts: {},
                    params: { package: PACKAGE },
                  }),
                ).map((row) => row.path),
              );
              assert.deepStrictEqual<unknown>(
                [
                  CONTROLS_TEST,
                  SIMULTANEOUS_VALIDATED_TEST,
                  SIMULTANEOUS_UNLIMITED_TEST,
                  PART_VALIDATED_TEST,
                ].map((path) => [path, delivered.has(path)]),
                [
                  [CONTROLS_TEST, true],
                  [SIMULTANEOUS_VALIDATED_TEST, false],
                  [SIMULTANEOUS_UNLIMITED_TEST, false],
                  [PART_VALIDATED_TEST, false],
                ],
                'validate-responses and max-attempts 0 delivered on an individual part\'s item ref alone (Table 7.19.7: "only applicable when the item is in a qti-test-part with individual submission mode")',
              );

              const runs = yield* Ref.make(0);
              const explored = yield* searched(
                ctx,
                explore(
                  {
                    caseHang,
                    coverage: required<ControlsSituation>(controlsSituations, {
                      cases: controlsSteered,
                      sense: notesOnly,
                    }),
                    draw: aimed(controlsSpace, controlsAims),
                    kept: [],
                    literal: (c) => JSON.stringify(c),
                    oracle: {
                      kind: "specification",
                      name: "controlsExpectedOf: validate-responses holds the candidate's answer alone to the word minimum its pattern-mask states (Table 7.19.7, §2.2.4), max-attempts 0 takes an attempt after each (Table 7.19.1), the end submits every presented member in progress unvalidated and none never presented (Tables 7.19.6, 5.115)",
                    },
                    runs: controlsRuns,
                    shrink: completeShrink,
                    steerEvery: 8,
                    suite: "ledger/results/controls",
                  },
                  (row, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdControls(row, `user_ledgerctl${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              );
              yield* Effect.log(`the controls held over ${String(explored.cases)} cases`);
            }).pipe(Effect.orDie),
        );

        it.effect(
          "derives each item session's control from its stage or the nearest scope of its test, and what it takes and shows from its state",
          (ctx) =>
            Effect.gen(function* holdEveryShowingCase() {
              yield* Effect.scoped(published);

              const { suite } = yield* SuiteLogin;
              const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
              const delivered = new Set(
                Arr.fromIterable(
                  yield* db.workload.deliveredTestsOf.once({
                    facts: {},
                    params: { package: PACKAGE },
                  }),
                ).map((row) => row.path),
              );
              assert.isTrue(
                delivered.has(SHOWING_TEST),
                "show-feedback and show-solution at a part, a section and an item ref delivered",
              );

              const runs = yield* Ref.make(0);
              const exhausted = yield* searched(
                ctx,
                exhaust(
                  {
                    box: "every item stage of the text entry and the adaptive draw item under every control of max-attempts 1 to 3, show-feedback and show-solution, attempted as far as the rule lets it, and every sitting of the showing and untimed tests with any of its members answered in document order, ended or not: 64 cases, each on a fresh child",
                    caseHang,
                    coverage: requiredInSpace<ShowingSituation>(showingSituations),
                    generator: showingSpace,
                    literal: (c: ShowingCase) => c.name,
                    oracle: {
                      kind: "specification",
                      name: "showingCheckpointsOf and showsOfWant, the showing rule: each setting the nearest scope's, else QTI's default (§7.19); open while attempts remain, closed at a non-adaptive item's last under max-attempts above 0, at an adaptive item's completion whatever its max-attempts, or at the end, which ends every presented member's attempt (Table 7.19.1, §2.2.4); feedback while open, else show-feedback; marks once feedback shows or closed; the solution once closed under show-solution (Tables 7.19.2, 7.19.3)",
                    },
                    suite: "ledger/results/showing",
                  },
                  (row, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdShowing(row, `user_ledgershow${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              );
              yield* Effect.log(`the showings held over ${String(exhausted.cases)} cases`);
            }).pipe(Effect.orDie),
        );

        it.effect(
          "refuses a save of a member never shown, submits every shown member at a simultaneous part's end, and holds a shown human-scored essay for its score",
          (ctx) =>
            Effect.gen(function* holdEveryShownCase() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const exhausted = yield* searched(
                ctx,
                exhaust(
                  {
                    box: "every run of none to three presentations and saves of the shown test's human-scored essay, then its end, 15 cases, each on a fresh child",
                    caseHang,
                    coverage: requiredInSpace<ShownSituation>(shownSituations),
                    generator: shownSpace,
                    literal: (c: ShownCase) => c.name,
                    oracle: {
                      kind: "specification",
                      name: "shownExpectedOf: a save is of a member shown (§2.2.1, §2.3), the end of a simultaneous part submits every shown member and none never shown (Tables 5.159.5, 7.19.6, 5.115), and an attempt of a human-scored outcome is pendingExternalScoring (Results Reporting Table 2.7.7), its sitting awaiting evaluation (ended and not final) exactly where it holds an attempt not final",
                    },
                    suite: "ledger/results/shown",
                  },
                  (row, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdShown(row, `user_ledgershown${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              );
              yield* Effect.log(`the shown members held over ${String(exhausted.cases)} cases`);
            }).pipe(Effect.orDie),
        );

        it.effect(
          "presents the member an entry names, any in a nonlinear part and the one the candidate is on in a linear part",
          (ctx) =>
            Effect.gen(function* holdEveryEntryCase() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const exhausted = yield* searched(
                ctx,
                exhaust(
                  {
                    box: "every walk of up to three entries of the shown test and the linear tests, each at one of its members, at no member or where its candidate left it, ending at the first the rule does not accept, a suspension between each two, then a save of the member entered at: 116 cases, each on a fresh child",
                    caseHang,
                    coverage: requiredInSpace<EntrySituation>(entrySituations),
                    generator: entrySpace,
                    literal: (c: EntryCase) => c.name,
                    oracle: {
                      kind: "specification",
                      name: "entryExpectedOf: an entry presents the member it names, any in a nonlinear part (Table 5.159.4: free to navigate to any item), in a linear part only in member order (Table 5.159.4: each item in turn), moving on submitting in an individual part alone (Table 5.159.5), and a save of it is accepted (§2.2.1, §2.3)",
                    },
                    suite: "ledger/results/entries",
                  },
                  (row, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdEntry(row, `user_ledgerentry${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              );
              yield* Effect.log(`the entries held over ${String(exhausted.cases)} cases`);
            }).pipe(Effect.orDie),
        );

        it.effect(
          "delivers a shuffling section of item refs in its sitting's own drawn order, the same at every resumption, and no other shuffle",
          (ctx) =>
            Effect.gen(function* holdEveryShuffleRun() {
              yield* Effect.scoped(published);

              const { suite } = yield* SuiteLogin;
              const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
              const delivered = new Set(
                Arr.fromIterable(
                  yield* db.workload.deliveredTestsOf.once({
                    facts: {},
                    params: { package: PACKAGE },
                  }),
                ).map((row) => row.path),
              );
              assert.deepStrictEqual<unknown>(
                [
                  SHUFFLED_TEST,
                  SHUFFLED_INDIVIDUAL_TEST,
                  SHUFFLED_MIXED_TEST,
                  SHUFFLED_FREE_TEST,
                  SHUFFLED_LOOSE_TEST,
                  SHUFFLED_NESTED_TEST,
                  SHUFFLED_FIXED_TEST,
                  SHUFFLED_EXTENDED_TEST,
                  SHUFFLED_MARKUP_TEST,
                ].map((path) => [path, delivered.has(path)]),
                [
                  [SHUFFLED_TEST, true],
                  [SHUFFLED_INDIVIDUAL_TEST, true],
                  [SHUFFLED_MIXED_TEST, true],
                  [SHUFFLED_FREE_TEST, true],
                  [SHUFFLED_LOOSE_TEST, true],
                  [SHUFFLED_NESTED_TEST, false],
                  [SHUFFLED_FIXED_TEST, false],
                  [SHUFFLED_EXTENDED_TEST, false],
                  [SHUFFLED_MARKUP_TEST, false],
                ],
                "a shuffle delivered over a section of item refs alone, none fixed, its ordering extended by no element (§5.98)",
              );

              const runs = yield* Ref.make(0);
              yield* searched(
                ctx,
                explore(
                  {
                    caseHang,
                    coverage: required<ShuffleSituation>(shuffleSituations, {
                      cases: 24,
                      sense: notesOnly,
                    }),
                    draw: drawnBy(shuffleRuns),
                    kept: [],
                    literal: (run) => JSON.stringify(run),
                    oracle: {
                      kind: "specification",
                      name: "shuffledOrderOf: a shuffling section presents its members in ascending HMAC-SHA-256 under the sitting's decision seed over ordering, package and item ref (§5.98.1, plate's keyed digest), in turn and never back (Table 5.159.4, §2.8.2)",
                    },
                    runs: 24,
                    shrink: completeShrink,
                    steerEvery: 8,
                    suite: "ledger/results/shuffle",
                  },
                  (run, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdShuffle(run, `user_ledgershuffle${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              );
            }).pipe(Effect.orDie),
        );

        it.effect(
          "takes a test's sitting whose taken sittings the application guards, every write of it under the guard read once",
          (ctx) =>
            Effect.gen(function* holdEveryGuardedTake() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const exhausted = yield* searched(
                ctx,
                exhaust(
                  {
                    box: "a guarded take of the untimed test, once, and twice, its guard true and then false, each on a fresh child",
                    caseHang,
                    coverage: requiredInSpace<GuardedTakeSituation>(guardedTakeSituations),
                    generator: guardedTakeSpace,
                    literal: (c: GuardedTakeCase) => c.name,
                    oracle: {
                      kind: "specification",
                      name: "the take writes what its taken named when it began: an item session in the initial state per member (§2.2.1), each with its start record (Start of every session); the application's guard decides only whether it takes",
                    },
                    suite: "ledger/results/guarded-take",
                  },
                  (row, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdGuardedTake(row, `user_ledgerguard${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              );
              yield* Effect.log(`the guarded takes held over ${String(exhausted.cases)} cases`);
            }).pipe(Effect.orDie),
        );

        it.effect(
          "reads any test's members' declared bounds through qti-outcome-maximum and qti-outcome-minimum, weighted, and NULL where a member declares no maximum",
          (ctx) =>
            Effect.gen(function* holdEveryOutcomeBoundsCase() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const explored = yield* searched(
                ctx,
                explore(
                  {
                    caseHang,
                    coverage: required<OutcomeBoundsSituation>(outcomeBoundsSituations, {
                      cases: outcomeBoundsRuns,
                      sense: notesOnly,
                    }),
                    draw: drawnBy(outcomeBoundsSpace),
                    kept: [],
                    literal: (c) => c.name,
                    oracle: {
                      kind: "specification",
                      name: "outcomeBoundsExpectedOf: each member's declared bound times its item ref's weight, 1.0 where it names none (Tables 6.9.63, 6.9.64, 7.28, 7.47.2), NULL where a member declares no maximum (Table 6.9.64)",
                    },
                    runs: outcomeBoundsRuns,
                    shrink: completeShrink,
                    steerEvery: 8,
                    suite: "ledger/results/outcome-bounds",
                  },
                  (row, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdOutcomeBounds(
                          row,
                          `user_ledgeroutcomebounds${String(k)}`,
                          (situation) => {
                            c.note(situation);
                          },
                        ),
                      ),
                      Effect.orDie,
                    ),
                ),
              );
              yield* Effect.log(`the outcome bounds held over ${String(explored.cases)} cases`);
            }).pipe(Effect.orDie),
        );

        it.effect(
          "delivers a test of two parts in document order: each part ended in turn by the move out of it, its members closed with it, a linear part never stepped back in, and the calculator served on the second part's items alone",
          (ctx) =>
            Effect.gen(function* holdEveryPartsCase() {
              yield* Effect.scoped(published);

              const { suite } = yield* SuiteLogin;
              const db = yield* Db.open(suite.roles.result_runner, {});
              const delivered = new Set(
                Arr.fromIterable(
                  yield* db.workload.deliveredTestsOf.once({
                    facts: {},
                    params: { package: PACKAGE },
                  }),
                ).map((row) => row.path),
              );
              assert.deepStrictEqual<unknown>(
                [PARTS_TEST, PARTS_FREE_TEST].map((path) => [path, delivered.has(path)]),
                [
                  [PARTS_TEST, true],
                  [PARTS_FREE_TEST, true],
                ],
                'a test of two parts delivered, its parts in document order (§5.98: "The sequence starts with the first item of the first section of the first test part")',
              );
              yield* servedPair;

              const runs = yield* Ref.make(0);
              yield* searched(
                ctx,
                explore(
                  {
                    caseHang,
                    coverage: required<PartsSituation>(partsSituations, {
                      cases: mostCases,
                      sense: notesOnly,
                    }),
                    draw: aimed(partsRuns, partsAims),
                    kept: [],
                    literal: (run) => JSON.stringify(run),
                    oracle: {
                      kind: "specification",
                      name: "partsModelOf: one sequence of parts in document order (§5.98), each item in turn and never back in a linear part (Table 5.159.4), an individual linear part's item closed at its move on and a skip its one attempt with no response (Tables 7.19.1, 7.19.6, §5.115), a simultaneous part's shown items submitted at its end (Table 5.159.5), nothing of an ended part presented or saved (§5.79, Table 7.19.3), outcome processing once the sitting has ended (§5.102)",
                    },
                    runs: mostCases,
                    shrink: completeShrink,
                    steerEvery: 16,
                    suite: "ledger/results/parts",
                  },
                  (run, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdParts(run, `user_ledgerparts${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              );
            }).pipe(Effect.orDie),
        );
      },
    );
  },
);
