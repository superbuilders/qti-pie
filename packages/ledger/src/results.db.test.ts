/**
 * The test runtime's result relations on a migrated database, under a composition that registers
 * rubric-score's grader (`#ledger/test/result-level.ts`), every answer, end and evaluation graded
 * in TypeScript in its own write (`#ledger/test/graded-calls.ts`: the clocked read, the pure grade
 * of `@qti-pie/processing`, and one graded write), each held to a decision table written apart from
 * the code. It runs wherever a lane names its lease (pantry's `QTI_PIE_PG_*`), on the lease's
 * result database, where the ledger's global setup generates and installs the composition
 * (`#ledger/test/result-install.ts`), and is skipped elsewhere, as every database suite is.
 *
 * An AI-graded essay ({@link essaySpace}): its answer graded pending on its draws' evaluations
 * (`ApplicationDemand`, `PendingApplication`), each draw's reply recorded by the evaluator's write,
 * which completes the grade in the same statement once nothing waits, and a decline, which is no
 * input, leaving the attempt pending (2026-11-26).
 *
 * A test's responses (`startTest`, `saveTestItem`, `suspendTest`, and the end), held to their table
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
 * And a test's item-session controls (the graded presentation `present`, `saveTestItem`, an answer,
 * and the end), held to their rule ({@link controlsExpectedOf}) over each member's own run of
 * moves, the runs interleaved: validate-responses and max-attempts 0 are delivered on an individual
 * part's item ref alone ("only applicable when the item is in a qti-test-part with individual
 * submission mode", Table 7.19.7), never on a simultaneous part's ref or a part's own control; a
 * validated member refuses its candidate's invalid answer, and nothing else is held to it (no other
 * member's answer, no save, no presentation, not the end, §2.2.4); an unlimited member takes an
 * attempt after each (Table 7.19.1); and the end submits, unvalidated, every presented member whose
 * attempt is in progress, and none never presented (Tables 7.19.6, 5.115).
 *
 * And a simultaneous part's shown members (the graded presentation, `saveTestItem`, the end), held
 * to their rule ({@link shownExpectedOf}) over every run of up to three moves: a save of a member
 * never presented is refused by "Shown before saved" and stores nothing (§2.2.1, §2.3), the end
 * submits every presented member from its latest save or at its defaults and none never presented,
 * each attempt graded in the end's own write, so the sitting is final at its end.
 *
 * And a shuffling section's sittings (`takeSitting`, `startFirstTest`, `resumeLastTest`,
 * the graded `present`, `suspendTest`),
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
import { allOf, assertThat, isSortedBy, multisetOf } from "@bjornpagen/testing/matcher";
import type { SittingKeyValue } from "#ledger/keys.ts";
import * as gCompile from "@bjornpagen/grizzle/compile";
import * as g from "@bjornpagen/grizzle";
import * as gRuntime from "@bjornpagen/grizzle/runtime";
import { aimed, drawn as drawnBy, exhaust, explore } from "@bjornpagen/testing/explore";
import { required, requiredInSpace } from "@bjornpagen/testing/features";
import type { Gen } from "@bjornpagen/testing/gen";
import {
  array,
  boolean,
  constant,
  element,
  int,
  map,
  oneOf,
  shuffled,
  weighted,
} from "@bjornpagen/testing/gen";
import { notesOnly } from "@bjornpagen/testing/sense";
import { completeShrink } from "@bjornpagen/testing/shrink";
import { searched } from "@bjornpagen/testing/vitest";
import { assert, describe, layer } from "@effect/vitest";
import { createHash, createHmac } from "node:crypto";
import { publicationRowsOf } from "#ledger/publication.ts";
import { readPackage } from "@qti-pie/pantry/import/read.ts";
import {
  Array as Arr,
  Duration,
  Effect,
  FileSystem,
  Formatter,
  Layer,
  Option,
  Order,
  Ref,
  Result,
} from "effect";
import { toReplyScore } from "#ledger/evaluations.ts";
import { toDecisionSeed, toSittingKey } from "#ledger/keys.ts";
import { operatorTagPrefix } from "#ledger/registry/operators.ts";
import {
  openServedItem,
  openTestRubrics,
  reviewShowsOf,
  sessionFactsOf,
} from "#ledger/served-item.ts";
import type { ReviewShows, ServedRubric, SessionControl } from "#ledger/served-item.ts";
import { saveSitting } from "#ledger/grading/save.ts";
import { gradedCallsOf, programsOfPackage, saveAnchorOf } from "#ledger/test/graded-calls.ts";
import { endPartGraded } from "#ledger/grading/end.ts";
import { rowsOf as cellRowsOf, valuesOf } from "#ledger/value-cells.ts";
import { textValue } from "@qti-pie/processing/value.ts";
import type { Value } from "@qti-pie/processing/value.ts";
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

const PACKAGE = "ledger-result-proof";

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
 * The tests of test and part rubric, reading `test-rubric-on-entry`: two this runtime delivers and
 * serves ({@link rubricTestXml}, {@link rubricScorerRootTestXml}), a section's rubric block and a
 * printed variable in a part's, which it does not ({@link rubricSectionTestXmlOf},
 * {@link rubricPrintedTestXmlOf}), and each of those two's twin, the same test without the one
 * construct, which it delivers.
 */
const RUBRIC_TEST = "rubric.xml";

const RUBRIC_SCORER_ROOT_TEST = "rubric-scorer-root.xml";

const RUBRIC_ROOT_ONLY_TEST = "rubric-root-only.xml";

const RUBRIC_OTHER_VIEWS_TEST = "rubric-other-views.xml";

const RUBRIC_SECTION_TEST = "rubric-section.xml";

const RUBRIC_SECTION_TWIN = "rubric-section-twin.xml";

const RUBRIC_PRINTED_TEST = "rubric-printed.xml";

const RUBRIC_PRINTED_TWIN = "rubric-printed-twin.xml";

/**
 * The files the rubric test's root block shows: a picture the media policy serves (`.png`) and one
 * it withholds (`.bmp`), each with its bytes.
 */
const RUBRIC_PICTURE = "images/rule.png";

const RUBRIC_WITHHELD = "images/rule.bmp";

const rubricFiles: ReadonlyMap<string, string> = new Map([
  [RUBRIC_PICTURE, "the rule's picture"],
  [RUBRIC_WITHHELD, "the rule's old picture"],
]);

/**
 * The AI-graded essay's document ({@link essayXml}), and its tests: an individual part's, where an
 * answer grades it, and a simultaneous part's, where the end does.
 */
const ESSAY = "items/essay.xml";

const ESSAY_ANSWERED_TEST = "essay-answered.xml";

const ESSAY_ENDED_TEST = "essay-ended.xml";

/**
 * The essay's item ref, its item's own identifier.
 */
const ESSAY_ITEM = "essay";

/**
 * The essay's MAXSCORE default, every draw's `maximum` operand.
 */
const essayMaximum = 2;

/**
 * The essay's rubric group: the `id` of its scorer rubric block, which both draws name.
 */
const RUBRIC = "RUBRIC";

/**
 * `rubric-score`'s definition, the registered class every draw applies.
 */
const rubricScore = "tag:superbuilders.school,2026:qti/custom-operator/rubric-score";

/**
 * A draw of the essay: its `DRAW_n` record set to `rubric-score` over the response, the rubric
 * group, MAXSCORE's default and the draw's number.
 *
 * @param n - The draw's number.
 */
const draw = (n: number) =>
  `<qti-set-outcome-value identifier="DRAW_${String(n)}"><qti-custom-operator class="rubric-score" definition="${rubricScore}"><qti-variable identifier="RESPONSE"/><qti-base-value base-type="identifier">${RUBRIC}</qti-base-value><qti-default identifier="MAXSCORE"/><qti-base-value base-type="integer">${String(n)}</qti-base-value></qti-custom-operator></qti-set-outcome-value>`;

/**
 * The AI-graded essay: an extended-text response its own rule scores 0 where it is blank, else the
 * greater of two `rubric-score` draws, SCORE against MAXSCORE 2.
 */
const essayXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${ESSAY_ITEM}" title="${ESSAY_ITEM}" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-outcome-declaration identifier="MAXSCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>${String(essayMaximum)}</qti-value></qti-default-value></qti-outcome-declaration><qti-outcome-declaration identifier="DRAW_1" cardinality="record" view="author"/><qti-outcome-declaration identifier="DRAW_2" cardinality="record" view="author"/><qti-item-body><qti-rubric-block use="${rubricUse}" view="scorer" id="${RUBRIC}"><qti-content-body><p>Award 2 for a force named with its direction.</p></qti-content-body></qti-rubric-block><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body><qti-response-processing><qti-response-condition><qti-response-if><qti-is-null><qti-custom-operator class="normalize-space" definition="${operatorTagPrefix}normalize-space"><qti-custom-operator class="markup-text" definition="${operatorTagPrefix}markup-text"><qti-variable identifier="RESPONSE"/></qti-custom-operator></qti-custom-operator></qti-is-null><qti-set-outcome-value identifier="SCORE"><qti-base-value base-type="float">0</qti-base-value></qti-set-outcome-value></qti-response-if><qti-response-else>${draw(1)}${draw(2)}<qti-set-outcome-value identifier="SCORE"><qti-max><qti-multiple><qti-field-value field-identifier="score"><qti-variable identifier="DRAW_1"/></qti-field-value><qti-field-value field-identifier="score"><qti-variable identifier="DRAW_2"/></qti-field-value></qti-multiple></qti-max></qti-set-outcome-value></qti-response-else></qti-response-condition></qti-response-processing>
</qti-assessment-item>`;

/**
 * The open essay's document ({@link openXml}).
 */
const OPEN = "items/open.xml";

/**
 * The item ref the shown test names its open essay by, and that item's own identifier.
 */
const OPEN_REF = "open";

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
 * A text entry's declarations and scoring: its response, correct at `yes`, scored by
 * `match_correct`, as every item that scores a response declares its scoring (processing's
 * `no-response-processing`, QTI 3.0.1 §5.113, reading `declared-maximum`).
 */
const textEntryScoring = `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"><qti-correct-response><qti-value>yes</qti-value></qti-correct-response></qti-response-declaration><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float" normal-maximum="1"/>`;

/**
 * A text entry's response processing ({@link textEntryScoring}).
 */
const textEntryProcessing = `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct"/>`;

/**
 * A text entry, which a save records and its scoring grades: each test's members.
 *
 * @param identifier - The item's identifier.
 */
const textEntryXml = (identifier: string) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false" xml:lang="en">
${textEntryScoring}<qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body>${textEntryProcessing}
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
 * The open essay: an extended-text response with a SCORE no response processing of its own sets,
 * so its attempt is processed with every outcome at its default.
 */
const openXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${OPEN_REF}" title="${OPEN_REF}" adaptive="false" time-dependent="false" xml:lang="en">
<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="string"/><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/><qti-item-body><qti-extended-text-interaction response-identifier="RESPONSE"/></qti-item-body>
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
 * A test rubric block for the views `view` names, its content one paragraph.
 *
 * @param view - The block's `view`.
 * @param text - Its paragraph's content.
 */
const rubricXml = (view: string, text: string) =>
  `<qti-rubric-block view="${view}" use="instructions"><qti-content-body><p>${text}</p></qti-content-body></qti-rubric-block>`;

/**
 * A nonlinear, simultaneous part of a test of rubric, its rubric blocks then one section of one
 * member.
 *
 * @param identifier - The part's identifier, its section's that with an `S` before it.
 * @param rubric - Its rubric blocks.
 * @param ref - Its member's item ref, its item's identifier.
 * @param href - Its member's item's document.
 */
const rubricPartXml = (identifier: string, rubric: string, ref: string, href: string) =>
  `<qti-test-part identifier="${identifier}" navigation-mode="nonlinear" submission-mode="simultaneous">${rubric}<qti-assessment-section identifier="S${identifier}" title="S${identifier}" visible="true">${refXml(ref, href, "")}</qti-assessment-section></qti-test-part>`;

/**
 * The test of test and part rubric: three parts whose identifiers run against document order, Z,
 * M then A, so document order is no order of their names. The test holds a candidate's block
 * showing {@link RUBRIC_PICTURE} and {@link RUBRIC_WITHHELD}; Z two candidate's blocks and a
 * scorer's between them; M a proctor's alone; A one for the candidate and the tutor. So the
 * candidate is shown, on entering each structure, the test's block, Z's two and A's
 * (implementation guide §4.6.1, "as indicated by the rubric block’s "view" attribute"), and on
 * entering M nothing.
 */
const rubricTestXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="rubric" title="rubric">${rubricXml("candidate", `The test's rules. <img src="${RUBRIC_PICTURE}" alt="the rule"/><img src="${RUBRIC_WITHHELD}" alt="the old rule"/>`)}${rubricPartXml("Z", `${rubricXml("candidate", "The first part.")}${rubricXml("scorer", "The first part's scoring.")}${rubricXml("candidate", "The first part, again.")}`, MEMBER, SHORT)}${rubricPartXml("M", rubricXml("proctor", "The break."), SAVED, OTHER)}${rubricPartXml("A", rubricXml("candidate tutor", "The third part."), MEMBER_REF, MEMBER_MIN)}
</qti-assessment-test>`;

/**
 * A test whose root holds a scorer's block alone and whose two parts, B then C, each a
 * candidate's: the test shows the candidate no block of its own.
 */
const rubricScorerRootTestXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="rubric-scorer-root" title="rubric-scorer-root">${rubricXml("scorer", "The test's scoring.")}${rubricPartXml("B", rubricXml("candidate", "The first part."), MEMBER, SHORT)}${rubricPartXml("C", rubricXml("candidate", "The second part."), SAVED, OTHER)}
</qti-assessment-test>`;

/**
 * A test whose root alone holds a candidate's block, its two parts none: the test's own block is
 * the only rubric it shows the candidate.
 */
const rubricRootOnlyTestXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="rubric-root-only" title="rubric-root-only">${rubricXml("candidate", "The test's rules.")}${rubricPartXml("B", "", MEMBER, SHORT)}${rubricPartXml("C", "", SAVED, OTHER)}
</qti-assessment-test>`;

/**
 * A test whose blocks are all for other views, its root's the scorer's and its part's the
 * proctor's: it shows the candidate no rubric.
 */
const rubricOtherViewsTestXml = `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="rubric-other-views" title="rubric-other-views">${rubricXml("scorer", "The test's scoring.")}${rubricPartXml("B", rubricXml("proctor", "The break."), MEMBER, SHORT)}
</qti-assessment-test>`;

/**
 * A test whose one section holds `rubric`: a candidate's block, which no page shows, or, in its
 * twin, nothing, a test that shows the candidate no rubric at all.
 *
 * @param identifier - The test's identifier.
 * @param rubric - The section's rubric blocks.
 */
const rubricSectionTestXmlOf = (identifier: string, rubric: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}"><qti-test-part identifier="part" navigation-mode="nonlinear" submission-mode="simultaneous"><qti-assessment-section identifier="section" title="section" visible="true">${rubric}${refXml(MEMBER, SHORT, "")}</qti-assessment-section></qti-test-part>
</qti-assessment-test>`;

/**
 * A test whose one part's candidate rubric block ends in `printed`: the block's own printed
 * variable of the test's SCORE, a reader of a test outcome during the test, or, in its twin,
 * nothing.
 *
 * @param identifier - The test's identifier.
 * @param printed - The block's last child.
 */
const rubricPrintedTestXmlOf = (identifier: string, printed: string) =>
  `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}"><qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>${rubricPartXml("part", `<qti-rubric-block view="candidate"><qti-content-body><p>Your score so far:</p></qti-content-body>${printed}</qti-rubric-block>`, MEMBER, SHORT)}
</qti-assessment-test>`;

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
  { path: OPEN, ref: OPEN_REF },
] as const;

/**
 * The item resources every test over the six members depends on.
 */
const sixMembers = ["short", "other", "member-min", "draft-min", "essay-min", OPEN_REF] as const;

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
 * {@link OPEN_REF}.
 */
const mixedMembers = [
  { block: undefined, path: SHORT, ref: MEMBER },
  { block: "first", path: OTHER, ref: SAVED },
  { block: "first", path: MEMBER_MIN, ref: MEMBER_REF },
  { block: "second", path: DRAFT_MIN, ref: DRAFT_REF },
  { block: "second", path: ESSAY_MIN, ref: ESSAY_REF },
  { block: undefined, path: OPEN, ref: OPEN_REF },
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
<qti-assessment-test xmlns="${asi}" identifier="${identifier}" title="${identifier}"><qti-test-part identifier="part" navigation-mode="${navigation}" submission-mode="simultaneous"><qti-assessment-section identifier="top" title="top" visible="true">${refXml(MEMBER, SHORT, "")}<qti-assessment-section identifier="first" title="first" visible="true"><qti-ordering shuffle="true"/>${refXml(SAVED, OTHER, "")}${refXml(MEMBER_REF, MEMBER_MIN, "")}</qti-assessment-section><qti-assessment-section identifier="middle" title="middle" visible="true"><qti-assessment-section identifier="second" title="second" visible="true"><qti-ordering shuffle="true"/>${refXml(DRAFT_REF, DRAFT_MIN, "")}${refXml(ESSAY_REF, ESSAY_MIN, "")}</qti-assessment-section>${refXml(OPEN_REF, OPEN, "")}</qti-assessment-section></qti-assessment-section></qti-test-part>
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
 * start presents, then the open essay {@link OPEN_REF}.
 */
const shownTestXml = controlledTestXml(
  "shown",
  "simultaneous",
  "",
  `${refXml(MEMBER, SHORT, "")}${refXml(OPEN_REF, OPEN, "")}`,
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
 * /**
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
 * A two-part test's member's item: a text entry ({@link textEntryScoring}), its companion
 * materials before its body.
 *
 * @param identifier - The item's identifier, its ref's.
 * @param materials - Its `qti-companion-materials-info`, or nothing.
 */
const partItemXml = (
  identifier: string,
  materials: string,
) => `<?xml version="1.0" encoding="UTF-8"?>
<qti-assessment-item xmlns="${asi}" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false" xml:lang="en">
${textEntryScoring}${materials}<qti-item-body><p><qti-text-entry-interaction response-identifier="RESPONSE"/></p></qti-item-body>${textEntryProcessing}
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
<manifest xmlns="http://www.imsglobal.org/xsd/qti/qtiv3p0/imscp_v1p1" identifier="${PACKAGE}"><metadata><schema>QTI Package</schema><schemaversion>3.0.1</schemaversion></metadata><organizations/><resources><resource identifier="short" type="imsqti_item_xmlv3p0" href="${SHORT}"><file href="${SHORT}"/></resource><resource identifier="other" type="imsqti_item_xmlv3p0" href="${OTHER}"><file href="${OTHER}"/></resource>${[ESSAY_MIN, MEMBER_MIN, DRAFT_MIN, OPEN, ESSAY].map(itemResource).join("")}${[ESSAY_ANSWERED_TEST, ESSAY_ENDED_TEST].map((path) => testResource(path, [ESSAY_ITEM])).join("")}${tests.map(([path]) => testResource(path, ["short", "other"])).join("")}${controlTests.map(([path]) => testResource(path, ["essay-min", "member-min", "draft-min", "other"])).join("")}${testResource(SHOWING_TEST, ["short", "other", "member-min", "draft-min"])}${testResource(SHOWN_TEST, ["short", OPEN_REF])}${testResource(LINEAR_TEST, ["short", "other"])}${testResource(LINEAR_TOGETHER_TEST, ["short", "other"])}${[SHUFFLED_TEST, SHUFFLED_INDIVIDUAL_TEST, SHUFFLED_MIXED_TEST, SHUFFLED_FREE_TEST].map((path) => testResource(path, sixMembers)).join("")}${[SHUFFLED_LOOSE_TEST, SHUFFLED_NESTED_TEST, SHUFFLED_FIXED_TEST, SHUFFLED_EXTENDED_TEST, SHUFFLED_MARKUP_TEST].map((path) => testResource(path, ["short", "other"])).join("")}<resource identifier="rubric" type="imsqti_test_xmlv3p0" href="${RUBRIC_TEST}"><file href="${RUBRIC_TEST}"/>${[...rubricFiles.keys()].map((file) => `<file href="${file}"/>`).join("")}<dependency identifierref="short"/><dependency identifierref="other"/><dependency identifierref="member-min"/></resource>${[RUBRIC_SCORER_ROOT_TEST, RUBRIC_ROOT_ONLY_TEST].map((path) => testResource(path, ["short", "other"])).join("")}${testResource(RUBRIC_OTHER_VIEWS_TEST, ["short"])}${[RUBRIC_SECTION_TEST, RUBRIC_SECTION_TWIN, RUBRIC_PRINTED_TEST, RUBRIC_PRINTED_TWIN].map((path) => testResource(path, ["short"])).join("")}${partMembers.map(({ path }) => itemResource(path)).join("")}${[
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
 * The package's documents, each its source text by its path: the text-entry items, the minimal
 * items of the item-session controls, the open essay, and the tests over them. What the publish
 * writes and the graded calls' programs compile from.
 */
const documents: ReadonlyMap<string, string> = new Map([
  [SHORT, textEntryXml(MEMBER)],
  [OTHER, textEntryXml(SAVED)],
  ...controlsMembers
    .filter((member) => member.path !== OTHER)
    .map(({ path, ref }) => [path, minimumXml(ref)] as const),
  [OPEN, openXml],
  [ESSAY, essayXml],
  [
    ESSAY_ANSWERED_TEST,
    controlledTestXml("essay-answered", "individual", "", refXml(ESSAY_ITEM, ESSAY, "")),
  ],
  [
    ESSAY_ENDED_TEST,
    controlledTestXml("essay-ended", "simultaneous", "", refXml(ESSAY_ITEM, ESSAY, "")),
  ],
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
  [RUBRIC_TEST, rubricTestXml],
  [RUBRIC_SCORER_ROOT_TEST, rubricScorerRootTestXml],
  [RUBRIC_ROOT_ONLY_TEST, rubricRootOnlyTestXml],
  [RUBRIC_OTHER_VIEWS_TEST, rubricOtherViewsTestXml],
  [
    RUBRIC_SECTION_TEST,
    rubricSectionTestXmlOf("rubric-section", rubricXml("candidate", "The section.")),
  ],
  [RUBRIC_SECTION_TWIN, rubricSectionTestXmlOf("rubric-section-twin", "")],
  [
    RUBRIC_PRINTED_TEST,
    rubricPrintedTestXmlOf("rubric-printed", '<qti-printed-variable identifier="SCORE"/>'),
  ],
  [RUBRIC_PRINTED_TWIN, rubricPrintedTestXmlOf("rubric-printed-twin", "")],
  ...partMembers.map(({ materials, path, ref }) => [path, partItemXml(ref, materials)] as const),
  [PARTS_TEST, partsTestXmlOf("parts", ["linear", "individual"])],
  [PARTS_FREE_TEST, partsTestXmlOf("parts-free", ["nonlinear", "simultaneous"])],
]);

/**
 * The one package's {@link documents} as the import reads them, the tree its publish stores and its
 * programs compile from, each element at the `start` it is stored at.
 */
const suiteRead = Effect.scoped(
  Effect.gen(function* read() {
    const fs = yield* FileSystem.FileSystem;
    const dir = yield* fs.makeTempDirectoryScoped({ prefix: `${PACKAGE}-` });
    yield* fs.makeDirectory(`${dir}/items`, { recursive: true });
    yield* fs.writeFileString(`${dir}/imsmanifest.xml`, manifest);
    for (const [path, xml] of documents) {
      yield* fs.writeFileString(`${dir}/${path}`, xml);
    }
    yield* fs.makeDirectory(`${dir}/images`, { recursive: true });
    for (const [path, bytes] of rubricFiles) {
      yield* fs.writeFileString(`${dir}/${path}`, bytes);
    }

    return yield* readPackage(dir, PACKAGE);
  }),
);

/**
 * The one package's {@link documents}, published through the suite's login.
 */
const published = Effect.gen(function* publish() {
  const { suite } = yield* SuiteLogin;
  const rows = yield* publicationRowsOf(yield* suiteRead);
  const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
  const outcome = yield* db.workload.publish.once({
    facts: { insert: rows.insert },
    params: { package: rows.package },
  });
  assert.include(["accepted", "unchanged"], outcome._tag, `${PACKAGE}: published`);
});

/**
 * The instant whose snapshot holds an attempt's values: the save it submitted (`SubmittedSave`),
 * which an end's attempt names in place of copying it, else the attempt's own.
 *
 * @param saves - The child's submitted saves.
 * @param attempt - The attempt.
 * @returns The instant.
 */
const submittedAtOf = (
  saves: readonly Readonly<{ at: bigint; path: string; saved: bigint; stage: bigint }>[],
  attempt: Readonly<{ at: bigint; path: string; stage: bigint }>,
) =>
  Option.match(
    Arr.findFirst(
      saves,
      (save) =>
        save.path === attempt.path && save.stage === attempt.stage && save.at === attempt.at,
    ),
    { onNone: () => attempt.at, onSome: ({ saved }) => saved },
  );

/**
 * A text entry's posted response: `RESPONSE` the string given, NULL where it is empty.
 *
 * @param text - The string.
 * @returns The response's value, by its identifier.
 */
const stringResponse = (text: string): ReadonlyMap<string, Value> =>
  new Map([["RESPONSE", textValue("string", text)]]);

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
 * The decision seed of every sitting the suite takes through the test runtime's take, from which
 * its members' processing seeds derive (the machine's `processing_seed`).
 */
const DECISION = toDecisionSeed("7d3c2a4e-58b1-4f6a-9c0d-2b8e5f1a6c34");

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
const refusedBy = (refused: g.BrokenLaws, names: readonly LedgerLawName[]) =>
  refusedLawsOf(refused).some(({ law }) => names.some((name) => law.entry.name === name));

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
 * An evaluator's call of an essay case, on one of its two draws: a reply of a score, or a decline.
 */
type EssayEvaluation =
  | Readonly<{ draw: 1 | 2; kind: "reply"; score: number }>
  | Readonly<{ draw: 1 | 2; kind: "decline" }>;

/**
 * An essay case: a fresh child's sitting of an essay test, the essay graded where `mode` says (its
 * answer in an individual part, the end after a save in a simultaneous one) on its `response`, then
 * the evaluator's calls in order, each one evaluation.
 */
type EssayCase = Readonly<{
  name: string;
  mode: "answer" | "submit";
  response: string;
  evaluations: readonly EssayEvaluation[];
}>;

/**
 * The responses an essay case gives, from the values the item's rule branches on: blank ones, which
 * its `is-null(normalize-space(markup-text(RESPONSE)))` finds empty (whitespace alone, and markup
 * holding only whitespace), and ones with text, which reach both draws.
 */
const essayResponses = ["  ", "<p> </p>", "A push.", "A push to the left."] as const;

/**
 * The scores a reply gives a draw: from none to MAXSCORE, each inside rubric-score's contract
 * ("`score` is in [0, maximum]").
 */
const essayScores = [0, 0.5, 1, essayMaximum] as const;

/**
 * One evaluation of one of the essay's draws: a reply of a score, or a decline.
 */
const essayEvaluation: Gen<EssayEvaluation> = (source) => {
  const which = source.draw(boolean) ? 2 : 1;

  return source.draw(int(0, 3)) === 0
    ? { draw: which, kind: "decline" }
    : { draw: which, kind: "reply", score: source.draw(element(essayScores)) };
};

/**
 * Whether an essay's response is blank as its rule reads it: nothing but whitespace once its
 * markup's tags are read out, a scanner over its characters.
 *
 * @param response - The response.
 */
const blankEssay = (response: string) => {
  let inTag = false;
  for (const character of response) {
    if (character === "<") {
      inTag = true;
    } else if (character === ">") {
      inTag = false;
    } else if (!inTag && character.trim() !== "") {
      return false;
    }
  }

  return true;
};

/**
 * Every essay case: answered or ended, on any of {@link essayResponses}; a blank one, which
 * demands no draw, takes no evaluation, and any other up to four evaluator's calls of its draws,
 * none after both are replied, since the grade is then complete.
 */
const essaySpace: Gen<EssayCase> = (source) => {
  const mode = source.draw(boolean) ? "submit" : "answer";
  const response = source.draw(element(essayResponses));
  const evaluations: EssayEvaluation[] = [];
  const replied = new Set<1 | 2>();
  const calls = blankEssay(response) ? 0 : source.draw(int(0, 4));
  while (evaluations.length < calls && replied.size < 2) {
    const evaluation = source.draw(essayEvaluation);
    evaluations.push(evaluation);
    if (evaluation.kind === "reply") {
      replied.add(evaluation.draw);
    }
  }

  return {
    evaluations,
    mode,
    name: `${mode === "answer" ? "answered" : "ended"} on ${JSON.stringify(response)}, ${JSON.stringify(evaluations)}`,
    response,
  };
};

/**
 * What the essay table holds once a case's calls stand: the draws still pending, by number; the
 * attempt's status; its SCORE and credit kind where it is processed; and whether its sitting is
 * final, an ended one's alone.
 */
type EssayExpected = Readonly<{
  pending: readonly (1 | 2)[];
  status: "final" | "pendingResponseProcessing";
  score: Option.Option<number>;
  credit: Option.Option<"full" | "none" | "partial">;
  final: boolean;
}>;

/**
 * The credit kind of a SCORE against MAXSCORE 2 (the owner's rule: none at or below 0, full at or
 * past the maximum, partial between).
 *
 * @param score - SCORE.
 */
const essayCreditOf = (score: number): "full" | "none" | "partial" => {
  if (score <= 0) {
    return "none";
  }

  return score >= essayMaximum ? "full" : "partial";
};

/**
 * The essay table, the ruling's (metis main, 2026-11-28; `#ledger/grading/unscored.test.ts`): a
 * draw is open until a reply or a decline is recorded of it, a reply its answer and a draw declined
 * and never replied every draw of it declined. While a draw is open the attempt waits, each draw
 * with no reply pending (`PendingApplication`: a declined draw still reads pending while its
 * attempt waits); once none is open it is final, its SCORE the best reply, or, every draw
 * declined, unscored: no SCORE and no credit, never a default 0. A reply or a decline after that
 * changes nothing: the completion graded it, and a processed attempt is never graded again; and a
 * draw's first reply stands, the evaluator's write recording a reply or a decline only of a draw
 * still pending (`#ledger/evaluation-programs.ts`: "a redelivered reply finds nothing").
 *
 * @param c - The case.
 */
const essayExpectedOf = (c: EssayCase): EssayExpected => {
  if (blankEssay(c.response)) {
    return {
      credit: Option.some("none"),
      final: c.mode === "submit",
      pending: [],
      score: Option.some(0),
      status: "final",
    };
  }

  const replied = new Map<1 | 2, number>();
  const declined = new Set<1 | 2>();
  const openNow = () => ([1, 2] as const).filter((n) => !replied.has(n) && !declined.has(n));
  for (const evaluation of c.evaluations) {
    if (openNow().length === 0) {
      break;
    }

    if (replied.has(evaluation.draw)) {
      continue;
    }

    if (evaluation.kind === "reply") {
      replied.set(evaluation.draw, evaluation.score);
    } else {
      declined.add(evaluation.draw);
    }
  }
  const open = openNow();
  if (open.length > 0) {
    return {
      credit: Option.none(),
      final: false,
      pending: ([1, 2] as const).filter((n) => !replied.has(n)),
      score: Option.none(),
      status: "pendingResponseProcessing",
    };
  }

  const score =
    replied.size > 0
      ? Option.some(Arr.reduce([...replied.values()], 0, (best, each) => Math.max(best, each)))
      : Option.none();

  return {
    credit: score.pipe(Option.map((value) => essayCreditOf(value))),
    final: c.mode === "submit",
    pending: [],
    score,
    status: "final",
  };
};

/**
 * The situations the essay space must reach.
 */
const essaySituations = [
  "a blank essay scored with no draw",
  "an essay waiting on its draws",
  "a reply completing the grade",
  "a decline leaving its draw pending",
  "every draw declined, unscored and final",
  "an ended sitting final once nothing waits",
] as const;

type EssaySituation = (typeof essaySituations)[number];

/**
 * One essay case: a fresh child's sitting of the essay's test, taken and entered at the essay; the
 * essay answered (an individual part's answer, graded in its write) or saved and the sitting ended
 * (the end graded in its write); then each evaluation through the evaluator's call
 * (`#ledger/test/graded-calls.ts` evaluate), its draw named by the operator its grade demanded, in
 * document order; then the pending applications, the attempt's status, its SCORE and credit, and
 * whether the sitting is final held to {@link essayExpectedOf}.
 *
 * @param c - The case.
 * @param child - The run's fresh child.
 * @param note - Records the situation the case reaches.
 */
const holdEssay = (c: EssayCase, child: string, note: (situation: EssaySituation) => void) =>
  Effect.gen(function* hold() {
    const expected = essayExpectedOf(c);
    const { suite } = yield* SuiteLogin;
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const calls = yield* gradedCallsOf(yield* suiteRead);
    const sitting = { child, stage: toSittingKey(1n) };
    const test = c.mode === "answer" ? ESSAY_ANSWERED_TEST : ESSAY_ENDED_TEST;
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: test, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the take`);

    const entered = yield* db.workload.startTest.once({
      facts: {},
      params: { ...sitting, item: ESSAY_ITEM },
    });
    assert.strictEqual(entered._tag, "accepted", `${c.name}: the entry`);

    const given = toBrowserReading(
      Option.getOrThrow(Arr.head(Arr.fromIterable(entered.reads.entered))).at,
    );
    const response = stringResponse(c.response);
    if (c.mode === "answer") {
      const answered = yield* calls.answer(
        { ...sitting, given, item: ESSAY_ITEM, next: [] },
        { kind: "posted", values: response },
      );
      assert.strictEqual(answered._tag, "accepted", `${c.name}: the answer, graded`);
    } else {
      const saved = yield* db.workload.saveTestItem.once({
        facts: {},
        params: {
          ...sitting,
          given,
          item: ESSAY_ITEM,
          ...(yield* cellRowsOf(response)),
          ...(yield* saveAnchorOf(
            db.workload.answerInputs.once({
              facts: {},
              params: { child: sitting.child, item: ESSAY_ITEM, stage: sitting.stage },
            }),
          )),
        },
      });
      assert.strictEqual(saved._tag, "accepted", `${c.name}: the save`);

      const ended = yield* calls.endPart({ ...sitting, part: "part" });
      assert.strictEqual(ended._tag, "accepted", `${c.name}: the end, graded`);
    }

    const pendingNow = Effect.map(
      db.workload.applicationsOf.once({ facts: {}, params: { child } }),
      (rows) =>
        Arr.sort(
          Arr.fromIterable(rows),
          Order.mapInput(Order.BigInt, (row: Readonly<{ operator: bigint }>) => row.operator),
        ),
    );
    const demanded = yield* pendingNow;
    const operatorOf = new Map(demanded.map((row, k) => [k + 1, row] as const));
    if (demanded.length > 0) {
      note("an essay waiting on its draws");
    }

    for (const [k, evaluation] of c.evaluations.entries()) {
      const application = Option.getOrThrow(Option.fromNullishOr(operatorOf.get(evaluation.draw)));
      const row = {
        at: application.at,
        child,
        grader: grader.version,
        operator: application.operator,
        package: PACKAGE,
        path: ESSAY,
        request: g.Sha256.ofBytes(new TextEncoder().encode(`${child} ${String(k)}`)),
        stage: sitting.stage,
      };
      const evaluated = yield* calls.evaluate(
        sitting,
        evaluation.kind === "reply"
          ? {
              declines: [],
              feedbacks: [],
              replies: [{ ...row, score: toReplyScore(evaluation.score) }],
            }
          : { declines: [{ ...row, reason: "refused" }], feedbacks: [], replies: [] },
      );
      assert.include(
        ["accepted", "unchanged"],
        evaluated._tag,
        `${c.name}: evaluation ${String(k + 1)}, the evaluator's call`,
      );
      if (evaluation.kind === "decline" && expected.status === "pendingResponseProcessing") {
        note("a decline leaving its draw pending");
      }
    }

    const pendingDraws = (yield* pendingNow).map((row) =>
      demanded.findIndex((each) => each.operator === row.operator) === 0 ? 1 : 2,
    );
    const statuses = Arr.fromIterable(
      yield* db.workload.statusesOf.once({ facts: {}, params: { child } }),
    ).filter((row) => row.path === ESSAY);
    const scores = Arr.fromIterable(
      yield* db.workload.snapshotSinglesOf.once({ facts: {}, params: { child } }),
    ).flatMap((row) =>
      row.path === ESSAY && row.variable === "SCORE" && row.value.tag === "float"
        ? [row.value.value]
        : [],
    );
    const credits = Arr.fromIterable(
      yield* db.workload.creditsOf.once({
        facts: {},
        params: { child, package: PACKAGE, path: ESSAY, stage: sitting.stage },
      }),
    ).map((row) => row.kind);
    const finals = Arr.fromIterable(
      yield* db.workload.finalsOf.once({ facts: {}, params: { child } }),
    );
    assert.deepStrictEqual<unknown>(
      {
        credit: Arr.head(credits),
        final: finals.some((row) => row.stage === sitting.stage),
        pending: pendingDraws,
        score: Arr.head(scores),
        status: statuses.map((row) => row.status),
      },
      {
        credit: expected.credit,
        final: expected.final,
        pending: expected.pending,
        score: expected.score,
        status: [expected.status],
      },
      `${c.name}: what waits, the attempt's status, its SCORE and credit, and whether the sitting is final`,
    );
    if (demanded.length === 0) {
      note("a blank essay scored with no draw");
    }

    if (Option.isSome(expected.score) && demanded.length > 0) {
      note("a reply completing the grade");
    }

    if (Option.isNone(expected.score) && expected.status === "final") {
      note("every draw declined, unscored and final");
    }

    if (expected.final) {
      note("an ended sitting final once nothing waits");
    }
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
 * An end through a part over a case's moved Db, graded, as the suite's end makes it
 * (`#ledger/test/graded-calls.ts` endPart), each call at the instant the case last stated.
 *
 * @param db - The case's runner Db over the moved clock.
 * @param programs - The compiled programs of the package's documents.
 * @param sitting - The sitting and the part its end ends through (its `qti-test-part` identifier).
 */
const movedEndPart = (
  db: ClockedDb["db"],
  programs: ReturnType<typeof programsOfPackage>,
  sitting: Readonly<{ child: string; part: string; stage: SittingKeyValue }>,
) =>
  endPartGraded(
    {
      read: Effect.flatMap(db.workload.endInputs.once({ facts: {}, params: sitting }), (rows) =>
        Option.match(Arr.head(Arr.fromIterable(rows)), {
          onNone: () => Effect.die(`no sitting of ${sitting.child}`),
          onSome: (row) => Effect.succeed(Option.some(row)),
        }),
      ),
      write: (params) =>
        db.workload.endPartGraded.once({ facts: {}, params: { ...sitting, ...params, next: [] } }),
    },
    programs,
  );

/**
 * A presentation over a case's moved Db, graded, as the suite's presentation makes it
 * (`#ledger/test/graded-calls.ts` present): the move and the ends of every part it leaves, none in
 * a test of one part, each call at the instant the case last stated.
 *
 * @param db - The case's runner Db over the moved clock.
 * @param programs - The compiled programs of the package's documents.
 * @param sitting - The sitting and the member's item ref.
 */
const movedPresent = (
  db: ClockedDb["db"],
  programs: ReturnType<typeof programsOfPackage>,
  sitting: Readonly<{ child: string; item: string; stage: SittingKeyValue }>,
) =>
  endPartGraded(
    {
      read: Effect.flatMap(db.workload.moveEnding.once({ facts: {}, params: sitting }), (ending) =>
        Arr.isReadonlyArrayEmpty(Arr.fromIterable(ending))
          ? Effect.succeed(Option.none())
          : Effect.flatMap(db.workload.moveInputs.once({ facts: {}, params: sitting }), (rows) =>
              Option.match(Arr.head(Arr.fromIterable(rows)), {
                onNone: () => Effect.die(`no sitting of ${sitting.child}`),
                onSome: (row) => Effect.succeed(Option.some(row)),
              }),
            ),
      ),
      write: (params) =>
        db.workload.presentGraded.once({ facts: {}, params: { ...sitting, ...params, next: [] } }),
    },
    programs,
  );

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
 * (target `PresentedMember`), and the refusal names either. In the
 * open one, a save arriving, by the database's stamp, past its timed session's deadline and the
 * in-flight grace is refused by "Response in time", unless the test allows late submission (Table
 * 7.40.3: "The allow-late-submission attribute regulates whether a candidate's response that is
 * beyond the max-time should still be accepted"); the browser's reading `given` decides nothing, so
 * a save it reads past the deadline that arrives within the grace is accepted. Every other save is
 * accepted. A save after the end writes nothing: the end, graded, submitted the member it saves,
 * so its item session takes no other attempt (`responseTarget`), and the save has no row for a law
 * to refuse.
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
  "unchanged: a save after the end, its member submitted",
  "refused: before the sitting's first candidate session",
  "refused: Response in time",
  "refused a microsecond past the in-flight grace",
  "standing: open",
  "standing: suspended",
  "standing: final",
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
    const programs = programsOfPackage(yield* suiteRead);
    const sitting = { child, stage: toSittingKey(1n) };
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
        movedPresent(db, programs, { ...sitting, item: MEMBER }),
      );
      assert.strictEqual(shown._tag, "accepted", `${c.name}: the member presented`);

      const ended = yield* at(
        began + 3n * tenth,
        movedEndPart(db, programs, { ...sitting, part: "part" }),
      );
      assert.deepStrictEqual<unknown>(
        { kind: ended._tag, standing: "reads" in ended ? standingsOf(ended.reads) : [] },
        { kind: "accepted", standing: ["final"] },
        `${c.name}: the end, graded in the same write, the sitting final after it`,
      );
      note("standing: final");

      const again = yield* at(
        began + 4n * tenth,
        db.workload.suspendTest.once({ facts: {}, params: sitting }),
      );
      assert.deepStrictEqual<unknown>(
        { kind: again._tag, standing: standingsOf(again.reads) },
        { kind: "unchanged", standing: ["final"] },
        `${c.name}: a suspension of the final sitting writes nothing and reads back its standing`,
      );
      note("an unchanged move reads back its standing");
    }

    const values = yield* cellRowsOf(new Map());
    const given = toBrowserReading(began + BigInt(c.given));
    const saved = yield* Effect.result(
      at(
        began + BigInt(c.arrives),
        Effect.gen(function* anchored() {
          return yield* db.workload.saveTestItem.once({
            facts: {},
            params: {
              ...sitting,
              given,
              item: SAVED,
              ...values,
              ...(yield* saveAnchorOf(
                db.workload.answerInputs.once({
                  facts: {},
                  params: { child: sitting.child, item: SAVED, stage: sitting.stage },
                }),
              )),
            },
          });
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
          saved.failure._tag === "refused" &&
          refusedBy(saved.failure.refused, want.laws),
        `${c.name}: refused by one of ${want.laws.join(", ")}, got ${Formatter.format(saved)}`,
      );

      return;
    }

    if (want.kind === "unchanged") {
      assert.strictEqual(
        Result.isSuccess(saved) ? saved.success._tag : "failed",
        "unchanged",
        `${c.name}: a save after the end writes nothing, its member submitted`,
      );
      note("unchanged: a save after the end, its member submitted");

      return;
    }

    const outcome = Result.getOrThrow(saved);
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
const textDeclarations = [
  { type: { base: "string", cardinality: "single" }, variable: "RESPONSE" },
] as const;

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
 * The controls search's floor stream, a quarter of the 32 rotating cases it stated before its
 * rotating stream ran to its bound.
 */
const controlsFloor = 8;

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
 * What a controls move answers: a write accepted; a save of a session that takes no other attempt
 * writes nothing, `unchanged`; an answer to one reads no session, `closed`; and an answer its
 * validated member's admission refuses (§7.19.7), `refused`, each of the last two writing nothing.
 */
type ControlOutcome = "accepted" | "closed" | "refused" | "unchanged";

/**
 * What the rule gives a move: its outcome, and the situations of the rule it reaches.
 */
type ControlVerdict = Readonly<{
  verdict: ControlOutcome;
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
        verdict: move.kind === "save" ? "unchanged" : "closed",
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
        verdict: "refused",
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
 * presentation held to be the attempts before it; then the end, graded in its write (the graded
 * calls' `endPart`), and every member's attempts, in their order, held to the rule, each by the
 * string its snapshot holds, none where the end submitted it at its default.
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
    const calls = yield* gradedCallsOf(yield* suiteRead);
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
        const presented = yield* calls.present({ ...sitting, item: move.ref });
        assert.strictEqual(presented._tag, want, what);
        assert.strictEqual(yield* attemptCount, before, `${what}: submits nothing`);
      } else {
        const responses = stringResponse(controlTextOf(move.words));
        const given = toBrowserReading(began);
        const outcome =
          move.kind === "save"
            ? yield* db.workload.saveTestItem.once({
                facts: {},
                params: {
                  ...sitting,
                  given,
                  item: move.ref,
                  ...(yield* cellRowsOf(responses)),
                  ...(yield* saveAnchorOf(
                    db.workload.answerInputs.once({
                      facts: {},
                      params: { child: sitting.child, item: move.ref, stage: sitting.stage },
                    }),
                  )),
                },
              })
            : yield* calls.answer(
                { ...sitting, given, item: move.ref, next: [] },
                { kind: "posted", values: responses },
              );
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
            yield* valuesOf(textDeclarations, latest),
            responses,
            `${what}: its latest save reads back as it was saved (savedRowsOf)`,
          );
        }
      }
    }

    const ended = yield* calls.endPart({ ...sitting, part: "part" });
    assert.strictEqual(ended._tag, "accepted", `${c.name}: the engine's close, graded`);

    const attempts = Arr.fromIterable(
      yield* db.workload.attemptsOf.once({ facts: {}, params: { child } }),
    );
    const submittedSaves = Arr.fromIterable(
      yield* db.workload.submittedSavesOf.once({ facts: {}, params: { child } }),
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
              value.stage === row.stage &&
              value.at === submittedAtOf(submittedSaves, row) &&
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
 * A move of a shown case on the open essay, in the shown test's open candidate session:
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
  attempts: Readonly<Record<typeof MEMBER | typeof OPEN_REF, readonly ("saved" | "default")[]>>;
  statuses: Readonly<Record<typeof MEMBER | typeof OPEN_REF, readonly string[]>>;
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
 * - Every attempt the end writes is graded in the end's own write, so each is `final` (Results
 *   Reporting, Table 2.7.7): the essay's, whose processing sets nothing, and the member's alike. A
 *   sitting is final once ended with no attempt pending, so it is final at its end, and awaits no
 *   evaluation (ended and not final) then or before.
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
      [MEMBER]: ["default"],
      [OPEN_REF]: essay.presented ? [essay.saved ? "saved" : "default"] : [],
    },
    awaiting: false,
    final: true,
    moves,
    statuses: {
      [MEMBER]: ["final"],
      [OPEN_REF]: essay.presented ? ["final"] : [],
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
  "a member never presented has no attempt",
  "every attempt the end writes is graded with it, and its sitting is final and awaits no evaluation",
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

  const essay = expected.attempts[OPEN_REF];
  if (essay.includes("saved")) {
    reached.add("a presented member's save is submitted at the end");
  }

  if (essay.includes("default")) {
    reached.add("a presented member never saved is submitted at its defaults");
  }

  if (essay.length === 0) {
    reached.add("a member never presented has no attempt");
  }

  reached.add(
    "every attempt the end writes is graded with it, and its sitting is final and awaits no evaluation",
  );

  return [...reached];
};

/**
 * One shown case: a fresh child's sitting of the shown test, taken by the test runtime's own take
 * (`takeSitting`), entered, which presents {@link MEMBER}; then each move on the essay through the
 * test runtime's own programs (the graded `present`, `saveTestItem`), its outcome held to the rule,
 * a refused save to name "Shown before saved" and to leave the essay with no save; then the end,
 * graded in its write (the graded calls' `endPart`), and each member's attempts, their statuses,
 * the sitting's finality and whether it awaits evaluation (`AwaitingEvaluation`, held to the
 * complement of `SettledSitting` on the ended sitting) held to the rule.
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
    const calls = yield* gradedCallsOf(yield* suiteRead);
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
          .filter(({ path }) => path === OPEN),
    );

    for (const [i, move] of c.moves.entries()) {
      const want = expected.moves[i];
      const what = `${c.name}: move ${String(i + 1)}, ${move} the essay`;
      if (move === "present") {
        const presented = yield* calls.present({ ...sitting, item: OPEN_REF });
        assert.strictEqual(presented._tag, want, what);
      } else {
        const values = yield* cellRowsOf(stringResponse(shownText));
        const anchorRows = yield* saveAnchorOf(
          db.workload.answerInputs.once({
            facts: {},
            params: { child: sitting.child, item: OPEN_REF, stage: sitting.stage },
          }),
        );
        const outcome = yield* Effect.result(
          db.workload.saveTestItem.once({
            facts: {},
            params: {
              ...sitting,
              given: toBrowserReading(began),
              item: OPEN_REF,
              ...values,
              ...anchorRows,
            },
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
      db.workload.settledSittingsOf.once({ facts: {}, params: { child } }),
      (rows) => !Arr.fromIterable(rows).some((row) => row.stage === sitting.stage),
    );
    assert.isFalse(yield* awaitingNow, `${c.name}: an open sitting awaits no evaluation`);

    const ended = yield* calls.endPart({ ...sitting, part: "part" });
    assert.strictEqual(ended._tag, "accepted", `${c.name}: the engine's close, graded`);

    const attempts = Arr.fromIterable(
      yield* db.workload.attemptsOf.once({ facts: {}, params: { child } }),
    );
    const submittedSaves = Arr.fromIterable(
      yield* db.workload.submittedSavesOf.once({ facts: {}, params: { child } }),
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
              value.stage === row.stage &&
              value.at === submittedAtOf(submittedSaves, row) &&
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
        attempts: { [MEMBER]: submittedOf(SHORT), [OPEN_REF]: submittedOf(OPEN) },
        awaiting,
        final: finals.some((row) => row.stage === sitting.stage),
        statuses: { [MEMBER]: statusesAt(SHORT), [OPEN_REF]: statusesAt(OPEN) },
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
      `${c.name}: an ended sitting awaits evaluation exactly where it is not settled (SettledSitting: ended, no attempt not final)`,
    );
  });

/**
 * A test that names its members, in order: the shown test's, or a linear test's.
 */
type EntryTest = typeof SHOWN_TEST | typeof LINEAR_TEST | typeof LINEAR_TOGETHER_TEST;

/**
 * A member of an entry test, by its item ref.
 */
type EntryMember = typeof MEMBER | typeof SAVED | typeof OPEN_REF;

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
  [SHOWN_TEST]: [MEMBER, OPEN_REF],
} as const satisfies Record<EntryTest, readonly EntryMember[]>;

/**
 * Each entry test member's item document, its item session's path.
 */
const entryDocuments = {
  [MEMBER]: SHORT,
  [OPEN_REF]: OPEN,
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
    const values = yield* cellRowsOf(stringResponse(shownText));
    const saved = yield* db.workload.saveTestItem.once({
      facts: {},
      params: {
        ...sitting,
        given: toBrowserReading(0n),
        item,
        ...values,
        ...(yield* saveAnchorOf(
          db.workload.answerInputs.once({
            facts: {},
            params: { child: sitting.child, item, stage: sitting.stage },
          }),
        )),
      },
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
 * admitted (the close, `#ledger/sitting-queries.ts` closeReadsOf, graded in the end's write). The
 * browser's reading `given`, every save's its session's beginning here, decides nothing.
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
 * of the later text, held to the table; then, a second later, the end, graded, and the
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
    const programs = programsOfPackage(yield* suiteRead);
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
        const values = yield* cellRowsOf(stringResponse(text));
        const anchorRows = yield* saveAnchorOf(
          db.workload.answerInputs.once({
            facts: {},
            params: { child: sitting.child, item: MEMBER, stage: sitting.stage },
          }),
        );

        return yield* Effect.result(
          db.workload.saveTestItem.once({
            facts: {},
            params: {
              ...sitting,
              given: toBrowserReading(began),
              item: MEMBER,
              ...values,
              ...anchorRows,
            },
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
          later.failure._tag === "refused" &&
          refusedBy(later.failure.refused, ["Response in time"]),
        `${c.name}: the later save refused by "Response in time", got ${Formatter.format(later)}`,
      );
    }

    const ended = yield* at(
      arrives + oneSecond,
      movedEndPart(db, programs, { ...sitting, part: "part" }),
    );
    assert.strictEqual(ended._tag, "accepted", `${c.name}: the end, graded`);

    const attempts = Arr.fromIterable(
      yield* db.workload.attemptsOf.once({ facts: {}, params: { child } }),
    ).filter((row) => row.package === PACKAGE && row.path === SHORT);
    const submittedSaves = Arr.fromIterable(
      yield* db.workload.submittedSavesOf.once({ facts: {}, params: { child } }),
    );
    const strings = stringsOf(
      yield* db.workload.snapshotSinglesOf.once({ facts: {}, params: { child } }),
    );
    assert.deepStrictEqual<unknown>(
      attempts.map((row) =>
        strings
          .filter(
            (value) =>
              value.path === SHORT &&
              value.stage === row.stage &&
              value.at === submittedAtOf(submittedSaves, row) &&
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
              paused.failure._tag === "refused" &&
              refusedBy(paused.failure.refused, [want.law])
          : Result.isSuccess(paused) && paused.success._tag === "accepted",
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
              suspended.failure._tag === "refused" &&
              refusedBy(suspended.failure.refused, [want.law])
          : Result.isSuccess(suspended) && suspended.success._tag === "accepted",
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
 * checkpoint: the control it is delivered under, its attempts, whether it is closed, whether it is
 * a member of a simultaneous part of a sitting still being taken, and the attempts its max-attempts
 * leaves it, none under
 * 0 and for an adaptive item.
 */
type SessionWant = Readonly<{
  control: SessionControl;
  attempts: bigint;
  closed: boolean;
  during: boolean;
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
 * QTI's item-session control where no scope writes a setting (information model Tables 7.19.1,
 * 7.19.2 and 7.19.4): max-attempts 1 ("If it is unspecified it is treated as 1 for non-adaptive
 * items"), show-feedback false, show-solution false.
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
 * A showing case: a sitting of a showing test, taken and entered at its first member, then each
 * member of `answered` presented and answered, in document order, and ended where `ended`.
 */
type ShowingCase = Readonly<{
  name: string;
  test: ShowingTest;
  answered: readonly ShowingRef[];
  ended: boolean;
}>;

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
 *   completed, whether its sitting ended, and whether it is a member of a simultaneous part.
 */
const sessionWantOf = (
  session: Readonly<{
    control: SessionControl;
    attempts: bigint;
    adaptive: boolean;
    completed: boolean;
    ended: boolean;
    simultaneous: boolean;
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
    during: session.simultaneous && !session.ended,
    left: limits ? Option.some(session.control.maxAttempts - session.attempts) : Option.none(),
  };
};

/**
 * What a sitting's item sessions are at each checkpoint, by the rule: after the take, after each
 * answer, then after the end where the sitting ends; its members under the controls their scopes
 * give them ({@link inheritedControlOf}), each answered member with its one attempt, and at the end
 * every presented member's attempt ended too, its entry member's among them (§2.2.4; an attempt
 * begins at a member's first presentation), every member never presented with none.
 *
 * @param c - The case.
 */
const showingCheckpointsOf = (c: ShowingCase): readonly Checkpoint[] => {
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
        simultaneous: false,
      }),
    ]);

  return [
    ...Array.from({ length: c.answered.length + 1 }, (_, k) => at(c.answered.slice(0, k), false)),
    ...(c.ended ? [at(c.answered, true)] : []),
  ];
};

/**
 * A sitting of the showing family: the showing test or the untimed one, each of its members
 * answered or not, in document order, and ended or not.
 */
const showingSpace: Gen<ShowingCase> = (source) => {
  const test: ShowingTest = source.draw(boolean) ? UNTIMED_TEST : SHOWING_TEST;
  const answered = membersOfShowing(test).flatMap(({ ref }) => (source.draw(boolean) ? [ref] : []));
  const ended = source.draw(boolean);

  return {
    answered,
    ended,
    name: `${test}, ${answered.length === 0 ? "nothing answered" : `${answered.join(", ")} answered`}${ended ? ", then ended" : ""}`,
    test,
  };
};

/**
 * The situations the showing space must reach.
 */
const showingSituations = [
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
  "max-attempts 0 open after an attempt",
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
  const endAt = c.ended ? checkpoints.length - 1 : checkpoints.length;
  const ofCase: readonly ShowingSituation[] = [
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
        want.closed && !want.during && want.control.showFeedback,
        "feedback shown once closed under show-feedback true",
      ),
      ...whereHolds(
        want.closed && !want.during && want.control.showSolution,
        "the solution once closed under show-solution true",
      ),
      ...whereHolds(
        want.closed &&
          !want.during &&
          k < endAt &&
          want.attempts > 0n &&
          !want.control.showFeedback,
        "marks after the last attempt with feedback hidden",
      ),

      ...whereHolds(
        want.control.maxAttempts === 0n && want.attempts > 0n && !want.closed,
        "max-attempts 0 open after an attempt",
      ),
    ]),
  );

  return Arr.dedupe([...ofCase, ...ofSessions]);
};

/**
 * What a review of a session shows by the rule (§1 of BL-FINISH's Showing note): feedback while it
 * is open, else where its show-feedback is true; marks where feedback shows or it closed; the
 * solution once closed, where its show-solution is true; but no feedback, marks, verdict or
 * solution of a member of a simultaneous part of a sitting still being taken, until its last part
 * ends ("feedback cannot be seen during the test", QTI 3.0.1 information model Table
 * 5.159.5). The showing family's tests are individual, whose members it never withholds.
 *
 * @param want - The session's want.
 * @returns What its review shows.
 */
const showsOfWant = ({ closed, control, during }: SessionWant): ReviewShows => {
  const feedback = !during && (!closed || control.showFeedback);

  return {
    feedback,
    marks: !during && (feedback || closed),
    solution: !during && closed && control.showSolution,
  };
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
 * One showing case: a fresh child's sitting, taken by the test runtime's own take, entered at its
 * first member, then each answered member presented (the first already is) and answered, graded in
 * its write, then, where the case ends it, ended, graded in its write (the graded calls' `endPart`,
 * as the runtime submits); after the take, after each attempt or answer and after the end, every
 * item session of the child is read as every application reads it (`sessionsOf`, the ledger's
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
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const calls = yield* gradedCallsOf(yield* suiteRead);
    const sitting = { child, stage: toSittingKey(1n) };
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
              during: facts.session.during,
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

    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: c.test, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${c.name}: the sitting, as the take writes it`);
    yield* checkpoint(0);

    const first = showingEntryOf(c.test);
    const entered = yield* db.workload.startTest.once({
      facts: {},
      params: { ...sitting, item: first },
    });
    assert.strictEqual(entered._tag, "accepted", `${c.name}: the entry at ${first}`);

    const began = Option.getOrThrow(Arr.head(Arr.fromIterable(entered.reads.entered))).at;
    for (const [at, item] of c.answered.entries()) {
      if (item !== first) {
        const presented = yield* calls.present({ ...sitting, item });
        assert.strictEqual(presented._tag, "accepted", `${c.name}: the presentation of ${item}`);
      }

      const answered = yield* calls.answer(
        { ...sitting, given: toBrowserReading(began), item, next: [] },
        { kind: "posted", values: stringResponse(controlTexts.long) },
      );
      assert.strictEqual(answered._tag, "accepted", `${c.name}: the answer of ${item}`);
      yield* checkpoint(at + 1);
    }

    if (!c.ended) {
      return;
    }

    const ended = yield* calls.endPart({ ...sitting, part: "part" });
    assert.strictEqual(ended._tag, "accepted", `${c.name}: the end, graded`);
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
 * /**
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
  sitting: Readonly<{ child: string; stage: SittingKeyValue }>,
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
        over.failure._tag === "refused" &&
        refusedLawsOf(over.failure.refused).some(
          (refusal) => refusal.law.kind === "primaryKey" && refusal.law.relation === "Presence",
        ),
      `${c.name}: a window over its first refused by Presence's key, got ${Formatter.format(over)}`,
    );

    const [, latest] = Option.getOrThrow(Arr.last(want.windows));
    const adjacent = yield* windowAt([latest, latest + 1n]);
    assert.isTrue(
      Result.isSuccess(adjacent) && adjacent.success._tag === "accepted",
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
    const calls = yield* gradedCallsOf(yield* suiteRead);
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
          params: { ...sitting, package: PACKAGE, path: SHUFFLED_TEST, seed: toDecisionSeed(seed) },
        });
        assert.strictEqual(taken._tag, "accepted", `${seed}: the sitting, as the take writes it`);

        const started = yield* db.workload.startFirstTest.once({ facts: {}, params: sitting });
        assert.strictEqual(started._tag, "accepted", `${seed}: the start`);

        const at = (i: number) => Option.getOrThrow(Arr.get(order, i));
        const presentAt = (i: number) =>
          Effect.result(calls.present({ ...sitting, item: at(i).ref }));
        if (probe) {
          const ahead = yield* presentAt(2);
          assert.isTrue(
            Result.isFailure(ahead) &&
              ahead.failure._tag === "refused" &&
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
              behind.failure._tag === "refused" &&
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
          params: { ...sitting, package: PACKAGE, path: test, seed: toDecisionSeed(seed) },
        });
        assert.strictEqual(taken._tag, "accepted", `${test} ${seed}: the take`);

        const entered = yield* db.workload.startFirstTest.once({ facts: {}, params: sitting });
        assert.strictEqual(entered._tag, "accepted", `${test} ${seed}: the start`);

        return {
          places: Arr.fromIterable(
            yield* db.workload.placesOf.once({ facts: {}, params: { child: learner } }),
          ).map(({ path }) => path),
          present: (ref: string) => Effect.result(calls.present({ ...sitting, item: ref })),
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
        ahead.failure._tag === "refused" &&
        refusedBy(ahead.failure.refused, ["Linear in order"]),
      `${run.first}: the first section's second-ranked first, refused by "Linear in order", got ${Formatter.format(ahead)}`,
    );
    note("a shuffled member ahead of its section's first is refused");

    const past = yield* linear.present(OPEN_REF);
    assert.isTrue(
      Result.isFailure(past) &&
        past.failure._tag === "refused" &&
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
        back.failure._tag === "refused" &&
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
        farBack.failure._tag === "refused" &&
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
    for (const ref of [OPEN_REF, MEMBER, Option.getOrThrow(Arr.last(free)).ref]) {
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
    assertThat(
      days,
      allOf([
        isSortedBy(Order.mapInput(Order.String, ([day]: readonly [string, bigint]) => day)),
        multisetOf([...credit.entries()]),
      ]),
      "the present time by UTC day, in day order, against the serial reference",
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
  "a first take: an item session per member",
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
    const take = (stage: SittingKeyValue) =>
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

    note("a first take: an item session per member");

    if (!c.again) {
      return;
    }

    const again = yield* take(toSittingKey(2n));
    assert.strictEqual(again._tag, "unchanged", `${c.name}: the second take, guarded`);
    assert.deepStrictEqual<unknown>(yield* sessions, taken, `${c.name}: no item session added`);
    note("a take again: the child's unended sitting guards it, and it writes nothing");
  });

/**
 * A move of a two-part run, each through the test runtime's own programs on the run's sitting, the
 * member a move names by its place in the test's order (0 to 4, {@link partMembers}): a start at a
 * member (`startTest`); an answer or a skip of the member on screen, graded (the graded calls'
 * `answer`), moving on to the member after it or staying; a presentation of a member, graded with
 * the ends of the parts it leaves (the graded calls' `present`, every presentation's one path); a
 * save of a member with a value (`saveTestItem`); the end through the first part or the
 * last, graded (the graded calls' `endPart`); a suspension (`suspendTest`); and a resumption where
 * the candidate left it (`resumeLastTest`).
 */
type PartsMove =
  | Readonly<{ at: number; kind: "start" | "present" | "save" }>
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
 * whether it holds one since its last attempt. Every attempt is graded in the write that makes it
 * (an answer's, and each a part's end closes), so none awaits its response processing.
 */
interface PartsState {
  readonly attempts: readonly number[];
  readonly ended: readonly [boolean, boolean];
  readonly open: boolean;
  readonly presented: readonly number[];
  readonly saved: readonly boolean[];
  readonly savedSince: readonly boolean[];
  readonly started: boolean;
  readonly valueless: readonly number[];
}

/**
 * What a move must do: be accepted, write nothing, find no item session to answer (`closed`, an
 * answer of a member whose one attempt closed it), or be refused naming one of the laws.
 */
type PartsWant =
  | Readonly<{ kind: "accepted" | "closed" | "unchanged" }>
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
  "the move out of a simultaneous part submits its shown members, graded in its write",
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
  "into an ended part, refused by its law alone: an answer of its member on screen",
  "into an ended part, refused by its law alone: a skip of its member on screen",
  "into an ended part: an end through it writes nothing",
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
 * The situation a presentation into an ended part reaches, by its fixture.
 *
 * @param free - Whether the run's test is the free one.
 */
const intoEndedPresentation = (free: boolean): PartsSituation =>
  free
    ? "into an ended part, refused by its law alone: a presentation, the first part simultaneous"
    : "into an ended part, refused by its law alone: a presentation, both parts linear";

/**
 * Whether a refusal names exactly one law, `law`, and no other.
 *
 * @param refused - The refusal.
 * @param law - The law.
 * @returns Whether it names that law alone.
 */
const refusedAlone = (refused: g.BrokenLaws, law: LedgerLawName) => {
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
  refusal: Option.Option<g.BrokenLaws>,
): boolean => {
  switch (want.kind) {
    case "refused": {
      return Option.exists(refusal, (refused) => refusedBy(refused, want.laws));
    }
    case "refusedAlone": {
      return Option.exists(refusal, (refused) => refusedAlone(refused, want.law));
    }
    case "accepted":
    case "closed":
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
    case "closed":
    case "unchanged": {
      return want.kind;
    }
  }
};

/**
 * An end that ends no part and closes nothing: every attempt was graded in its own write, so it
 * writes nothing.
 *
 * @param s - The state.
 * @param unchanged - The situations it reaches.
 */
const finishAloneStep = (s: PartsState, unchanged: readonly PartsSituation[]): PartsStep => [
  { kind: "unchanged" },
  s,
  unchanged,
];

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
 * A presentation of `at`, graded: the move, the ends of the parts it leaves and what each of those
 * ends submits, in one write; a presentation that crosses no part is the move alone.
 *
 * @param free - Whether the run's test is the free one.
 * @param s - The state.
 * @param at - The member.
 */
const presentStepOf = (free: boolean, s: PartsState, at: number): PartsStep => {
  if (!s.open) {
    return unchangedStep(s);
  }

  if (s.ended[partOf(at)]) {
    return refusedAloneStep(s, "Ended part never presented", [
      ...refusedSituationsOf(s, ["Ended part never presented"], at),
      intoEndedPresentation(free),
    ]);
  }

  const crosses = partOf(at) === 1 && !s.ended[0];
  const ended: readonly [boolean, boolean] = crosses ? [true, s.ended[1]] : s.ended;
  const after = closedOf(free, { ...s, ended, presented: [...s.presented, at] }, ended);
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
      ...(crosses && free
        ? ([
            "the move out of a simultaneous part submits its shown members, graded in its write",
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
    return [{ kind: "closed" }, s, []];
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
      presented: [...s.presented, ...Option.toArray(next)],
      savedSince: replacedAt(s.savedSince, m, false),
      valueless: skip ? replacedAt(s.valueless, m, (s.valueless[m] ?? 0) + 1) : s.valueless,
    },
    answerSituationsOf(crosses, skip, m),
  ];
};

/**
 * The end through the first part or the last, graded in its write.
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
    { ...after, open: !ended[1] },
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
    case "present": {
      return presentStepOf(free, s, move.at);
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
        kind: "present",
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
 * way there, then drawn moves. A step back inside the linear second part is refused by "Linear
 * never back" alone only where the member on screen has its attempt, else "In turn" refuses it
 * too; so the aim answers the last member, staying, before it steps back.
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
      { kind: "answer", moveOn: false },
      { at: 3, kind: "present" },
    ]),
  ],
  [
    "a part's last member skipped on into the next part: the skip its one attempt with no response",
    continuedFrom(false, [
      { at: 0, kind: "start" },
      { kind: "answer", moveOn: true },
      { kind: "answer", moveOn: true },
      { kind: "skip", moveOn: true },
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
const partTextOf = (m: number, how: string) => stringResponse(`${partRefAt(m)} ${how}`);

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
    const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
    const calls = yield* gradedCallsOf(yield* suiteRead);
    const sitting = { child, stage: toSittingKey(1n) };
    const given = toBrowserReading(1n);
    const test = run.free ? PARTS_FREE_TEST : PARTS_TEST;
    const taken = yield* db.workload.takeSitting.once({
      facts: {},
      params: { ...sitting, package: PACKAGE, path: test, seed: DECISION },
    });
    assert.strictEqual(taken._tag, "accepted", `${test}: the sitting, as the take writes it`);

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
            return yield* calls.present({ ...sitting, item: partRefAt(move.at) });
          }
          case "save": {
            const item = partRefAt(move.at);

            return yield* db.workload.saveTestItem.once({
              facts: {},
              params: {
                ...sitting,
                given,
                item,
                ...(yield* cellRowsOf(partTextOf(move.at, "saved"))),
                ...(yield* saveAnchorOf(
                  db.workload.answerInputs.once({
                    facts: {},
                    params: { child: sitting.child, item, stage: sitting.stage },
                  }),
                )),
              },
            });
          }
          case "skip": {
            return yield* calls.answer(
              { ...sitting, given, item: partRefAt(shown), next },
              { kind: "default" },
            );
          }
          case "answer": {
            return yield* calls.answer(
              { ...sitting, given, item: partRefAt(shown), next },
              { kind: "posted", values: partTextOf(shown, "answered") },
            );
          }
          case "finish": {
            return yield* calls.endPart({ ...sitting, part: move.last ? "second" : "first" });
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
              Result.isSuccess(outcome) ? Option.some(outcome.success._tag) : Option.none(),
              Result.isFailure(outcome) && outcome.failure._tag === "refused"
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
    const submittedSaves = Arr.fromIterable(
      yield* db.workload.submittedSavesOf.once({ facts: {}, params: { child } }),
    );
    const strings = stringsOf(
      yield* db.workload.snapshotSinglesOf.once({ facts: {}, params: { child } }),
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
    const valued = (row: Readonly<{ at: bigint; path: string; stage: bigint }>) =>
      strings.some(
        (value) =>
          value.path === row.path &&
          value.stage === row.stage &&
          value.at === submittedAtOf(submittedSaves, row) &&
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
 * this build, and its recordings by their sentences' keys.
 */
const servedHost = Effect.map(
  framePage.pipe(Effect.provide(DigestService.layerWebCrypto)),
  (framed) => ({
    mediaUrlOf: (digest: { readonly toHex: () => string }) => `media/${digest.toHex()}`,
    pciFrame: { digest: framed.digest, loader: "/pci/frame.html" },
    speechUrlOf: (key: string) => `speech/${key}.webm`,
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
  const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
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
          "grades an AI-graded essay pending on its draws, completes it with their replies, a declined draw pending while another is open, every draw declined unscored and final",
          (ctx) =>
            Effect.gen(function* holdEveryEssay() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const explored = yield* searched(
                ctx,
                explore(
                  {
                    caseHang,
                    coverage: required<EssaySituation>(essaySituations, {
                      cases: mostCases,
                      sense: notesOnly,
                    }),
                    draw: drawnBy(essaySpace),
                    floor: 8,
                    kept: [],
                    literal: (c) => c.name,
                    oracle: {
                      kind: "specification",
                      name: "essayExpectedOf, the item's rules: rubric-score's contract, the owner's credit, a decline never an input",
                    },
                    shrink: completeShrink,
                    steerEvery: 8,
                    suite: "ledger/results/essay",
                  },
                  (row, c) =>
                    Ref.getAndUpdate(runs, (k) => k + 1).pipe(
                      Effect.flatMap((k) =>
                        holdEssay(row, `user_ledgeressay${String(k)}`, (situation) => {
                          c.note(situation);
                        }),
                      ),
                      Effect.orDie,
                    ),
                ),
              );
              yield* Effect.log(`the essay held over ${String(explored.cases)} cases`);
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
                      floor: 8,
                      kept: [],
                      literal: (c) => JSON.stringify(c),
                      oracle: {
                        kind: "specification",
                        name: "responseExpectedOf: inside a candidate session (QTI 3.0.1 §2.2.1), of a member shown (§2.3), arriving, by the database's stamp, within its time and the in-flight grace unless the test allows late submission (Table 7.40.3), the browser's reading deciding nothing",
                      },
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
                      floor: 6,
                      kept: [],
                      literal: (c) => JSON.stringify(c),
                      oracle: {
                        kind: "specification",
                        name: "presenceExpectedOf: a candidate session is charged up to its last sign of presence (H10), and one whose last sign is past its deadline is refused its suspension (Table 7.40)",
                      },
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
                      floor: 8,
                      kept: [],
                      literal: (c) => JSON.stringify(c),
                      oracle: {
                        kind: "specification",
                        name: "windowExpectedOf: the owner's presence design (2026-11-23), a window grown within 3 s, `[first, last + 1 µs)`, no two overlapping, only an open session's beacon putting one, each visit credited from a window's first beacon to its last within its span, cut at the sitting's next moment",
                      },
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
                      floor: 16,
                      kept: [],
                      literal: (run) => JSON.stringify(run),
                      oracle: {
                        kind: "second-implementation",
                        name: "windowsOfReadings and creditByDayOf: the readings sorted, each run whose gaps are within the grace one window, credited first beacon to last and split at UTC midnights",
                      },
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
                    floor: controlsFloor,
                    kept: [],
                    literal: (c) => JSON.stringify(c),
                    oracle: {
                      kind: "specification",
                      name: "controlsExpectedOf: validate-responses holds the candidate's answer alone to the word minimum its pattern-mask states (Table 7.19.7, §2.2.4), max-attempts 0 takes an attempt after each (Table 7.19.1), the end submits every presented member in progress unvalidated and none never presented (Tables 7.19.6, 5.115)",
                    },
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
                    box: "every sitting of the showing and untimed tests with any of its members answered in document order, ended or not: 20 cases, each on a fresh child",
                    caseHang,
                    coverage: requiredInSpace<ShowingSituation>(showingSituations),
                    generator: showingSpace,
                    literal: (c: ShowingCase) => c.name,
                    oracle: {
                      kind: "specification",
                      name: "showingCheckpointsOf and showsOfWant, the showing rule: each setting the nearest scope's, else QTI's default (§7.19); open while attempts remain, closed at an item's last under max-attempts above 0, or at the end, which ends every presented member's attempt (Table 7.19.1, §2.2.4); feedback while open, else show-feedback; marks once feedback shows or closed; the solution once closed under show-solution (Tables 7.19.2, 7.19.4); an individual part's members never withheld (Table 5.159.5)",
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
          "withholds a simultaneous part's results while a later part runs, never an individual part's or another sitting's, and shows them once the sitting's last part ends",
          () =>
            Effect.gen(function* holdResultsAfterTheTest() {
              yield* Effect.scoped(published);

              const { suite } = yield* SuiteLogin;
              const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
              const calls = yield* gradedCallsOf(yield* suiteRead);
              const child = "user_ledgerwithheld";
              const sitting = { child, stage: toSittingKey(1n) };
              const accepted = (outcome: { readonly _tag: string }, what: string) => {
                assert.strictEqual(outcome._tag, "accepted", `${PARTS_FREE_TEST}: ${what}`);
              };
              const readStage = (stage: bigint) =>
                Effect.gen(function* read() {
                  const rows = Arr.fromIterable(
                    yield* db.workload.sessionsOf.once({ facts: {}, params: { child } }),
                  ).filter((row) => row.stage === stage);
                  const facts = yield* Effect.all(
                    rows.map((row) =>
                      sessionFactsOf(row.control).pipe(Effect.map((f) => [row.path, f] as const)),
                    ),
                  );

                  return new Map(facts);
                });
              const read = readStage(sitting.stage);
              const ended = { child, stage: toSittingKey(2n) };

              accepted(
                yield* db.workload.takeSitting.once({
                  facts: {},
                  params: { ...ended, package: PACKAGE, path: PARTS_FREE_TEST, seed: DECISION },
                }),
                "an earlier sitting of the same child, taken",
              );
              accepted(
                yield* db.workload.startTest.once({
                  facts: {},
                  params: { ...ended, item: "part-a" },
                }),
                "the earlier sitting, started",
              );
              accepted(
                yield* calls.endPart({ ...ended, part: "second" }),
                "the earlier sitting, ended through its last part",
              );
              const first = partMembers.find(({ ref }) => ref === "part-a")?.path ?? "";

              accepted(
                yield* db.workload.takeSitting.once({
                  facts: {},
                  params: { ...sitting, package: PACKAGE, path: PARTS_FREE_TEST, seed: DECISION },
                }),
                "the take",
              );
              accepted(
                yield* db.workload.startTest.once({
                  facts: {},
                  params: { ...sitting, item: "part-a" },
                }),
                "the start at part-a",
              );
              accepted(
                yield* db.workload.saveTestItem.once({
                  facts: {},
                  params: {
                    ...sitting,
                    given: toBrowserReading(1n),
                    item: "part-a",
                    ...(yield* cellRowsOf(partTextOf(0, "saved"))),
                    ...(yield* saveAnchorOf(
                      db.workload.answerInputs.once({
                        facts: {},
                        params: { child, item: "part-a", stage: sitting.stage },
                      }),
                    )),
                  },
                }),
                "part-a saved in the simultaneous first part",
              );

              const open = (yield* read).get(first);
              assert.isTrue(
                open?.session.during ?? false,
                "part-a, open in its simultaneous part, waits for the test's end",
              );
              assert.deepStrictEqual(
                open === undefined ? undefined : reviewShowsOf(open),
                { feedback: false, marks: false, solution: false },
                "nothing of part-a's results, not even feedback, while its part is open",
              );
              accepted(yield* calls.endPart({ ...sitting, part: "first" }), "the first part's end");

              const during = yield* read;
              assertThat<Iterable<string>>(
                [...during].filter(([, facts]) => facts.session.during).map(([path]) => path),
                multisetOf<string>(
                  partMembers.filter(({ part }) => part === "first").map(({ path }) => path),
                ),
                "withheld exactly the members of the simultaneous first part",
              );
              for (const [path, facts] of during) {
                if (facts.session.during) {
                  assert.isTrue(facts.session.closed, `${path}: closed by its part's end`);
                  assert.deepStrictEqual(
                    reviewShowsOf(facts),
                    { feedback: false, marks: false, solution: false },
                    `${path}: nothing of its results while the second part is still to come`,
                  );
                }
              }
              const other = yield* readStage(ended.stage);
              assert.strictEqual(
                other.size,
                partMembers.length,
                "the other sitting's members read",
              );
              for (const [path, facts] of other) {
                assert.isFalse(
                  facts.session.during,
                  `${path}: the child's other sitting has ended, whatever this one does`,
                );
              }

              const item = { child, stage: toSittingKey(3n) };
              accepted(
                yield* db.workload.stageFacts.once({
                  facts: {
                    insert: {
                      ItemStage: rowsOf("ItemStage", [
                        { ...item, package: PACKAGE, path: first, seed: DECISION },
                      ]),
                      StageControl: rowsOf("StageControl", [
                        {
                          ...item,
                          maxAttempts: 1n,
                          showFeedback: false,
                          showSolution: false,
                          validateResponses: false,
                        },
                      ]),
                    },
                  },
                  params: {},
                }),
                "an item stage of part-a's document, begun while the sitting is taken",
              );
              const staged = yield* readStage(item.stage);
              assert.strictEqual(staged.size, 1, "the item stage's one session");
              assert.isTrue(staged.has(first), "the item stage's session, of part-a's document");
              const stagedFacts = staged.get(first);
              assert.isFalse(
                stagedFacts?.session.during ?? true,
                "an item stage is no test's member, whatever sitting of the same document runs",
              );
              assert.deepStrictEqual(
                stagedFacts === undefined ? undefined : reviewShowsOf(stagedFacts),
                { feedback: true, marks: true, solution: false },
                "the item stage, open before its first attempt, shows its feedback and marks as its control says (Table 7.19.1), none withheld",
              );

              accepted(
                yield* calls.endPart({ ...sitting, part: "second" }),
                "the last part's end, the sitting's",
              );

              const after = yield* read;
              assert.strictEqual(after.size, partMembers.length, "every member read after the end");
              for (const [path, facts] of after) {
                assert.isFalse(facts.session.during, `${path}: the sitting has ended`);
                assert.isTrue(facts.session.closed, `${path}: closed by the end`);
                assert.isTrue(
                  reviewShowsOf(facts).marks,
                  `${path}: its marks show once the sitting's last part has ended`,
                );
              }
              assert.isTrue(
                after.get(first)?.session.attempts === 1n,
                "part-a's save submitted at its part's end, its one attempt",
              );
            }).pipe(Effect.orDie),
        );

        it.effect(
          "refuses a save of a member never shown, and submits and grades every shown member at a simultaneous part's end",
          (ctx) =>
            Effect.gen(function* holdEveryShownCase() {
              yield* Effect.scoped(published);

              const runs = yield* Ref.make(0);
              const exhausted = yield* searched(
                ctx,
                exhaust(
                  {
                    box: "every run of none to three presentations and saves of the shown test's open essay, then its end, 15 cases, each on a fresh child",
                    caseHang,
                    coverage: requiredInSpace<ShownSituation>(shownSituations),
                    generator: shownSpace,
                    literal: (c: ShownCase) => c.name,
                    oracle: {
                      kind: "specification",
                      name: "shownExpectedOf: a save is of a member shown (§2.2.1, §2.3), the end of a simultaneous part submits every shown member and none never shown (Tables 5.159.5, 7.19.6, 5.115), and every attempt the end writes is graded in its write and final (Results Reporting Table 2.7.7), its sitting final and awaiting no evaluation (ended and not final)",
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
          'refuses an end that leaves its sitting settled with no SittingFinal row, naming "Unfinal ended" alone, and stores the graded end\'s',
          () =>
            Effect.gen(function* holdUnfinalEnd() {
              yield* Effect.scoped(published);

              const { suite } = yield* SuiteLogin;
              const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
              const programs = programsOfPackage(yield* suiteRead);
              const sitting = { child: "user_ledgerunfinal", stage: toSittingKey(1n) };
              const taken = yield* db.workload.takeSitting.once({
                facts: {},
                params: { ...sitting, package: PACKAGE, path: SHOWN_TEST, seed: DECISION },
              });
              assert.strictEqual(taken._tag, "accepted", "the sitting, as the take writes it");
              const entered = yield* db.workload.startTest.once({
                facts: {},
                params: { ...sitting, item: MEMBER },
              });
              assert.strictEqual(entered._tag, "accepted", "the entry");

              const call = { ...sitting, part: "part" };
              const read = Effect.flatMap(
                db.workload.endInputs.once({ facts: {}, params: call }),
                (rows) =>
                  Option.match(Arr.head(Arr.fromIterable(rows)), {
                    onNone: () => Effect.die("no sitting of user_ledgerunfinal"),
                    onSome: (row) => Effect.succeed(Option.some(row)),
                  }),
              );
              const unfinal = yield* Effect.flip(
                endPartGraded(
                  {
                    read,
                    write: (params) =>
                      db.workload.endPartUnfinal.once({
                        facts: {},
                        params: { ...call, ...params, next: [] },
                      }),
                  },
                  programs,
                ),
              );
              assert.isTrue(
                unfinal._tag === "refused" && refusedAlone(unfinal.refused, "Unfinal ended"),
                `the end with no final stratum: ${Formatter.format(unfinal)}`,
              );

              const ended = yield* endPartGraded(
                {
                  read,
                  write: (params) =>
                    db.workload.endPartGraded.once({
                      facts: {},
                      params: { ...call, ...params, next: [] },
                    }),
                },
                programs,
              );
              assert.strictEqual(
                ended._tag,
                "accepted",
                "the graded end, its final stratum with it",
              );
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
          "delivers a test's and its parts' rubric blocks, refusing a section's and a printed variable, and serves each structure's candidate blocks in document order",
          () =>
            Effect.gen(function* holdTestRubrics() {
              yield* Effect.scoped(published);

              const host = yield* servedHost;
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
                  RUBRIC_TEST,
                  RUBRIC_SCORER_ROOT_TEST,
                  RUBRIC_ROOT_ONLY_TEST,
                  RUBRIC_OTHER_VIEWS_TEST,
                  RUBRIC_SECTION_TEST,
                  RUBRIC_SECTION_TWIN,
                  RUBRIC_PRINTED_TEST,
                  RUBRIC_PRINTED_TWIN,
                ].map((path) => [path, delivered.has(path)]),
                [
                  [RUBRIC_TEST, true],
                  [RUBRIC_SCORER_ROOT_TEST, true],
                  [RUBRIC_ROOT_ONLY_TEST, true],
                  [RUBRIC_OTHER_VIEWS_TEST, true],
                  [RUBRIC_SECTION_TEST, false],
                  [RUBRIC_SECTION_TWIN, true],
                  [RUBRIC_PRINTED_TEST, false],
                  [RUBRIC_PRINTED_TWIN, true],
                ],
                "a test's and a part's rubric delivered; a section's, and a printed test outcome, refused, each twin without it delivered (reading test-rubric-on-entry)",
              );

              /**
               * The test the call names as opening its rubric reads it, none where it shows the
               * candidate no rubric block, and each structure's rubric opened from it.
               *
               * @param path - The test's document.
               * @param readAloud - Whether the candidate reads aloud.
               */
              const servedOf = (path: string, readAloud: boolean) =>
                Effect.gen(function* served() {
                  const found = yield* db.workload.servedTestOf.once({
                    facts: {},
                    params: { package: PACKAGE, path },
                  });
                  const rows = Arr.fromIterable(found).flatMap((row) => row.test);

                  return {
                    rows,
                    rubrics: (yield* Effect.forEach(rows, (row) =>
                      openTestRubrics(row, { readAloud }, host),
                    )).flat(),
                  };
                });
              /**
               * What each served structure is: its instance, its structure, its outcomes and its
               * document's path.
               *
               * @param rubrics - The served rubrics.
               */
              const shapeOf = (rubrics: readonly ServedRubric[]) =>
                rubrics.map(({ instance, outcomes, structure, test }) => ({
                  instance,
                  outcomes,
                  path: test.document,
                  structure,
                }));

              const rubric = yield* servedOf(RUBRIC_TEST, true);
              assert.deepStrictEqual<unknown>(
                shapeOf(rubric.rubrics),
                [
                  {
                    instance: "rubric.0",
                    outcomes: {},
                    path: RUBRIC_TEST,
                    structure: { kind: "test" },
                  },
                  {
                    instance: "rubric.1",
                    outcomes: {},
                    path: RUBRIC_TEST,
                    structure: { identifier: "Z", kind: "test-part" },
                  },
                  {
                    instance: "rubric.2",
                    outcomes: {},
                    path: RUBRIC_TEST,
                    structure: { identifier: "A", kind: "test-part" },
                  },
                ],
                "the test, then each part that shows the candidate a block, in document order, Z before A, Z once for its two blocks; M, whose one block is the proctor's, shows the candidate none (implementation guide §4.6.1, information model §5.160.1)",
              );
              const pictureAddress = `media/${createHash("sha256").update("the rule's picture").digest("hex")}`;
              assert.deepStrictEqual<unknown>(
                rubric.rubrics.map(({ configuration, supports }) => ({
                  assets: Object.fromEntries(configuration.assets),
                  catalog: [...supports.catalog],
                  readAloud: supports.readAloud,
                })),
                Array.from({ length: 3 }, () => ({
                  assets: {
                    [RUBRIC_PICTURE]: { address: pictureAddress, kind: "served" },
                    [RUBRIC_WITHHELD]: { kind: "withheld" },
                  },
                  catalog: [],
                  readAloud: Option.some("computer-read-aloud"),
                })),
                "the picture the policy serves addressed by the SHA-256 of its bytes, the one it withholds withheld, and a read-aloud candidate's computer-read-aloud reading type alone, no catalog support: read-aloud plays the host's speech of each said sentence, never a spoken card (AfA PNP, information model §5.29)",
              );

              const scorerRoot = (yield* servedOf(RUBRIC_SCORER_ROOT_TEST, false)).rubrics;
              assert.deepStrictEqual<unknown>(
                scorerRoot.map(({ supports }) => ({
                  catalog: [...supports.catalog],
                  readAloud: Option.isSome(supports.readAloud),
                })),
                Array.from({ length: 2 }, () => ({ catalog: [], readAloud: false })),
                "a candidate with no read-aloud need is served no spoken support",
              );
              assert.deepStrictEqual<unknown>(
                shapeOf(scorerRoot),
                [
                  {
                    instance: "rubric.0",
                    outcomes: {},
                    path: RUBRIC_SCORER_ROOT_TEST,
                    structure: { identifier: "B", kind: "test-part" },
                  },
                  {
                    instance: "rubric.1",
                    outcomes: {},
                    path: RUBRIC_SCORER_ROOT_TEST,
                    structure: { identifier: "C", kind: "test-part" },
                  },
                ],
                "a root that holds a scorer's block alone shows the candidate no test structure; its parts' candidate blocks are served",
              );

              assert.deepStrictEqual<unknown>(
                shapeOf((yield* servedOf(RUBRIC_ROOT_ONLY_TEST, false)).rubrics),
                [
                  {
                    instance: "rubric.0",
                    outcomes: {},
                    path: RUBRIC_ROOT_ONLY_TEST,
                    structure: { kind: "test" },
                  },
                ],
                "a test whose root alone shows the candidate a block is read and served that block",
              );
              const otherViews = yield* servedOf(RUBRIC_OTHER_VIEWS_TEST, false);
              assert.deepStrictEqual<unknown>(
                { read: otherViews.rows.length, rubrics: otherViews.rubrics },
                { read: 0, rubrics: [] },
                "a test whose blocks are all for other views reads no row of its document and serves nothing",
              );
              const none = yield* servedOf(RUBRIC_SECTION_TWIN, false);
              assert.deepStrictEqual<unknown>(
                { read: none.rows.length, rubrics: none.rubrics },
                { read: 0, rubrics: [] },
                "a delivered test that shows the candidate no rubric block reads no row of its document and serves nothing",
              );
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
                    floor: 6,
                    kept: [],
                    literal: (run) => JSON.stringify(run),
                    oracle: {
                      kind: "specification",
                      name: "shuffledOrderOf: a shuffling section presents its members in ascending HMAC-SHA-256 under the sitting's decision seed over ordering, package and item ref (§5.98.1, plate's keyed digest), in turn and never back (Table 5.159.4, §2.8.2)",
                    },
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
          "refuses a save whose session took an attempt since its admission read it, answered as stale and never admitted again; the save that skips the stale check is killed",
          () =>
            Effect.gen(function* holdStaleSave() {
              yield* Effect.scoped(published);

              const { suite } = yield* SuiteLogin;
              const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
              const read = yield* suiteRead;
              const calls = yield* gradedCallsOf(read);
              const programs = programsOfPackage(read);
              const given = toBrowserReading(1n);

              /**
               * A sitting of the controls test on a fresh child, entered at its unlimited member
               * (`max-attempts` 0), whose session takes an attempt after each.
               *
               * @param child - The child.
               * @returns The sitting.
               */
              const sittingOf = (child: string) =>
                Effect.gen(function* begin() {
                  const sitting = { child, stage: toSittingKey(1n) };
                  const taken = yield* db.workload.takeSitting.once({
                    facts: {},
                    params: { ...sitting, package: PACKAGE, path: CONTROLS_TEST, seed: DECISION },
                  });
                  assert.strictEqual(taken._tag, "accepted", `${child}: taken`);

                  const started = yield* db.workload.startTest.once({
                    facts: {},
                    params: { ...sitting, item: ESSAY_REF },
                  });
                  assert.strictEqual(
                    started._tag,
                    "accepted",
                    `${child}: started at the unlimited member`,
                  );

                  return sitting;
                });

              /**
               * A save whose first read is followed by an answer of the same member, as a
               * concurrent call commits it, and how many reads it took.
               *
               * @param child - The child.
               * @param anchorAtWrite - The mutant: anchor the write on a read made at the write,
               *   not on the read the admission judged.
               * @returns The save's outcome and its reads.
               */
              const interleaved = (child: string, anchorAtWrite: boolean) =>
                Effect.gen(function* interleave() {
                  const sitting = yield* sittingOf(child);
                  const reads = yield* Ref.make(0);
                  const answerRead = Effect.map(
                    db.workload.answerInputs.once({
                      facts: {},
                      params: { ...sitting, item: ESSAY_REF },
                    }),
                    (rows) => Arr.head(Arr.fromIterable(rows)),
                  );
                  const saved = yield* saveSitting(
                    {
                      read: Effect.tap(answerRead, () =>
                        Effect.flatMap(
                          Ref.getAndUpdate(reads, (k) => k + 1),
                          (k) =>
                            k === 0
                              ? Effect.map(
                                  calls.answer(
                                    { ...sitting, given, item: ESSAY_REF, next: [] },
                                    {
                                      kind: "posted",
                                      values: stringResponse("an answer of three words"),
                                    },
                                  ),
                                  (answered) => {
                                    assert.strictEqual(
                                      answered._tag,
                                      "accepted",
                                      `${child}: the concurrent answer, past the draft's word minimum`,
                                    );
                                  },
                                )
                              : Effect.void,
                        ),
                      ),
                      write: (params) =>
                        Effect.flatMap(
                          anchorAtWrite
                            ? saveAnchorOf(
                                db.workload.answerInputs.once({
                                  facts: {},
                                  params: { ...sitting, item: ESSAY_REF },
                                }),
                              )
                            : Effect.succeed({
                                savedFirst: params.savedFirst,
                                savedOn: params.savedOn,
                              }),
                          (anchor) =>
                            db.workload.saveTestItem.once({
                              facts: {},
                              params: { ...sitting, given, item: ESSAY_REF, ...params, ...anchor },
                            }),
                        ),
                    },
                    stringResponse("a draft"),
                    programs,
                  );

                  return { reads: yield* Ref.get(reads), saved } as const;
                });

              const expected = {
                laws: ["Saved on its session's latest attempt"],
                reads: 1,
                saved: "stale",
              };
              const verdictOf = (outcome: Effect.Success<ReturnType<typeof interleaved>>) => ({
                laws: outcome.saved._tag === "stale" ? outcome.saved.laws : [],
                reads: outcome.reads,
                saved: outcome.saved._tag,
              });
              const held = yield* interleaved("user_ledgerstalesave", false);
              assert.deepStrictEqual<unknown>(
                verdictOf(held),
                expected,
                "the save is refused as stale, answered as such after its one read, and never admitted again",
              );

              const mutant = yield* interleaved("user_ledgerstalesavemutant", true);
              assert.notDeepEqual<unknown>(
                verdictOf(mutant),
                expected,
                "the save that skips the stale check stores what its stale read admitted, and is killed",
              );
            }).pipe(Effect.orDie),
        );

        it.effect(
          "ends a sitting whose shown member was never answered in one write, the one end whoever ends it, and the sitting is final, awaiting no evaluation",
          () =>
            Effect.gen(function* holdEndUnanswered() {
              yield* Effect.scoped(published);

              const { suite } = yield* SuiteLogin;
              const db = yield* gRuntime.Db.open(suite.roles.result_runner, {});
              const calls = yield* gradedCallsOf(yield* suiteRead);
              const child = "user_ledgerendunanswered";
              const sitting = { child, stage: toSittingKey(1n) };
              const taken = yield* db.workload.takeSitting.once({
                facts: {},
                params: { ...sitting, package: PACKAGE, path: SHOWING_TEST, seed: DECISION },
              });
              assert.strictEqual(taken._tag, "accepted", "taken");

              const started = yield* db.workload.startTest.once({
                facts: {},
                params: { ...sitting, item: MEMBER },
              });
              assert.strictEqual(started._tag, "accepted", "started, its member shown");

              const ended = yield* calls.endPart({ ...sitting, part: "part" });
              assert.deepStrictEqual(
                { kind: ended._tag, standing: "reads" in ended ? standingsOf(ended.reads) : [] },
                { kind: "accepted", standing: ["final"] },
                "the end and its grade, one write, final",
              );

              const awaiting = Arr.fromIterable(
                yield* db.workload.awaitingEvaluationsOf.once({ facts: {}, params: { child } }),
              );
              assert.deepStrictEqual(awaiting, [], "nothing awaits evaluation");
            }).pipe(Effect.orDie),
        );

        it.effect(
          "delivers a test of two parts in document order: each part ended in turn by the move out of it, its members closed with it, a linear part never stepped back in, and the calculator served on the second part's items alone",
          (ctx) =>
            Effect.gen(function* holdEveryPartsCase() {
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
                    floor: Math.ceil(mostCases / 4),
                    kept: [],
                    literal: (run) => JSON.stringify(run),
                    oracle: {
                      kind: "specification",
                      name: "partsModelOf: one sequence of parts in document order (§5.98), each item in turn and never back in a linear part (Table 5.159.4), an individual linear part's item closed at its move on and a skip its one attempt with no response (Tables 7.19.1, 7.19.6, §5.115), a simultaneous part's shown items submitted at its end (Table 5.159.5), nothing of an ended part presented or saved (§5.79, Table 7.19.3), outcome processing once the sitting has ended (§5.102)",
                    },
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
