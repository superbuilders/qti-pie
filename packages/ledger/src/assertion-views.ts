/**
 * What an outcome's assertions make of an attempt, derived and never stored, at the Delivery level
 * over the ledger: which outcomes an item scores externally, which of an attempt's are still
 * waiting for their score, which assertion is in force, and every variable's value in force after
 * the attempt; and the two laws that read pantry's views beside the ledger's assertions. The stored
 * assertions are the ledger's (`#ledger.ts`, `OutcomeAssertion`, its assessor a cell, and its
 * values).
 *
 * QTI 3.0.1 information model, Table 4.5.10, `external-scored`: "This identifies whether or not the
 * value for this outcome is produced by human or by machine scoring", of `ExternalScoredEnum`
 * (Table 8.21), multiplicity [0..1]. An outcome's value is otherwise "set either from a default
 * given in the declaration itself or by a responseRule during responseProcessing" (§4.5, Table
 * 4.5's description), so an assertion is admitted for exactly the outcomes QTI exempts. Results
 * Reporting, Table 2.7.7: `pendingExternalScoring` is "The value to use when the response
 * processing rules are processed, but the score is NOT final because the 'external-scored' property
 * for the outcome variable was set", and `final` "the values at the end of an attempt after
 * response processing has taken place".
 *
 * - **ExternallyScored**: each outcome a document declares `external-scored`, by its package, the
 *   document's path (which keys an item, SV-KEY-01) and the outcome's identifier, with its
 *   cardinality and the kind of scoring it names (`ExternalScoring`, the declaration's token).
 *   pantry's name view `DeclarationName` beside the declaration's own `external-scored` attribute,
 *   matched by the declaration's place, as `ItemVariable` matches it (`#ledger.ts`).
 * - **InForceAssertion**: each asserted outcome of an attempt with its latest assertion's instant,
 *   the one in force (the owner's ruling, 2026-11-19: "the latest wins"). An assertion's clock is
 *   the outcome's of the attempt, so the latest is the last committed.
 * - **PendingExternalScoring**: each external-scored outcome of an attempt that no assertion has
 *   scored yet, with the kind its declaration names: Results Reporting's `pendingExternalScoring`,
 *   per outcome. An attempt with a row here is not final; one with none is, whether or not its item
 *   scores anything externally.
 * - **AwaitingHumanEvaluation**: each rubric group of an attempt its run asked a person for
 *   (`HumanDemand`), which no person's value (`HumanOperatorValue`) answers yet: what the deferred
 *   response processing waits on, and what the operator's `essays` offers a person (review M6,
 *   route 1).
 * - **OutcomeInForceSingle**: each single variable's value after the attempt, a cell, as Results
 *   Reporting reports it: the value response processing left (`SnapshotSingle`), unless an
 *   assertion scored the variable, and then its latest assertion's value (`AssertedSingle`); no row
 *   is NULL, an asserted NULL among them. Its heading is `SnapshotSingle`'s, so a reader of an
 *   attempt's values reads it in that relation's place. A response is never asserted (only an
 *   outcome is declared `external-scored`), so its row is the attempt's. A variable of another
 *   cardinality is never asserted either (below), so its value in force is its
 *   `Snapshot<Multiple|Ordered|Record>` rows, read there.
 *
 * Laws:
 *
 * - **The assertion is of its declaration's kind** (the owner's ruling, 2026-11-19: "a law ties each
 *   assertion to an outcome its item declares external-scored with the same kind"): every
 *   assertion's package, path, outcome and kind is an `ExternallyScored` row's. So an outcome
 *   response processing sets is never asserted, a response, a template variable and a built-in
 *   never are, and a human never asserts an `externalMachine` outcome nor a machine a `human` one:
 *   the kind and the token are one roster.
 *
 * What it does not hold: an assertion of an outcome of another cardinality than `single`. Each
 * asserted value is a single, a cell (`AssertedSingle`), and AlphaTest's
 * converter writes `external-scored` on single outcomes alone (`qti-port/registry/response.md`: no
 * served item declares `external-scored`; conversion C-EXT-HUMAN writes `SCORE`, single float,
 * `human`). Such a declaration is valid QTI ("external-scored" has no cardinality condition, Table
 * 4.5.10), so nothing refuses it: the QTI database is an importer that "must be able to ignore or
 * remove the unsupported data" and never refuses a valid package (QTI 3.0 Conformance §3; the
 * lead's ruling J1, 2026-11-20). Its declaration stands in `ExternallyScored` with its cardinality,
 * which is how the "gradable" verdict leaves its item unserved for credit, so no attempt of it ever
 * waits for a score nobody can give.
 */
import { contained, derived, Logic, Num, on, query, Type, v } from "@bjornpagen/grizzle";
import type { Rule } from "@bjornpagen/grizzle";
import type { LedgerLevel } from "#ledger/delivery.ts";
import { named } from "#ledger/laws.ts";
import { ExternalScoring } from "#ledger/ledger.ts";
import { QtiFloat, QtiValue } from "#ledger/scalars.ts";

/**
 * The outcomes a document declares with `external-scored` spelling `mode`, by the declaration's
 * place: its name and cardinality (`DeclarationName`, of kind `qti-outcome-declaration`,
 * "external-scored" being an attribute of the OutcomeDeclaration class alone, Table 4.5.10), by the
 * document's path, which keys an item (SV-KEY-01). The attribute restricts `xs:string` to its two
 * enumerations with white space preserved (the XSD's `external-scored`), so its value spells a
 * token as written, and the rule states the token it reads once, as the roster's handle.
 */
const scoredAs =
  (ledger: LedgerLevel, mode: (typeof ExternalScoring.handles)[number]) =>
  (r: Rule<LedgerLevel>) => {
    const { Attribute, DeclarationName } = ledger.relations;
    const {
      package: pkg,
      path,
      start,
      identifier,
      cardinality,
    } = v(DeclarationName, "declaration");

    return r
      .match(DeclarationName, {
        cardinality,
        declarationKind: "qti-outcome-declaration",
        identifier,
        package: pkg,
        path,
        start,
      })
      .match(Attribute, {
        kind: "qti-outcome-declaration",
        name: "external-scored",
        package: pkg,
        path,
        start,
        value: mode,
      })
      .find({ cardinality, identifier, mode: ExternalScoring.handle(mode), package: pkg, path });
  };

/**
 * The external-scored outcomes, every document's, by both tokens: each outcome a document declares
 * `external-scored`, `{ package, path, identifier, cardinality, mode }`. The one statement of what
 * QTI exempts from response processing, which `ExternallyScored` names at the Delivery level and
 * IMPL-GRADABLE's servable verdict reads inline: a derived relation reads only the levels below its
 * own, so a relation of the Delivery level reads this query, never the derived relation beside it.
 *
 * @param ledger - The ledger level.
 * @returns The query.
 */
export const externallyScoredOf = (ledger: LedgerLevel) =>
  query(ledger).rule(scoredAs(ledger, "externalMachine")).rule(scoredAs(ledger, "human"));

/**
 * Each rubric group of an attempt that waits for a person's value, with its item session's stage
 * (dependent, for the sitting that holds it): a group the attempt's run asked a person for
 * (`HumanDemand`: every `rubric-score` application of the group the processing reached declined,
 * with no person's value), which no `HumanOperatorValue` answers yet. A fact pair, as an
 * application's demand and its evaluation are (`#ledger/results.ts` PendingApplication), so the
 * one definition the deferred response processing, the operator's `essays` and `evaluate` and the
 * evaluator's read-back read holds no probe of the item's content (COMPILE-AT-PUBLISH H). Which
 * group needs a person is the processing's own decision: a group it never reaches (an essay its own
 * rule finds empty, which it scores 0) holds no demand and never waits, and a group with an
 * application still in flight is not asked for until the run that reads its evaluation. Response
 * processing runs once no group of the attempt waits and no application is in flight: Results
 * Reporting, Table 2.7.7, `pendingResponseProcessing`, "the item variables represent the values of
 * the response variables after submission but before response processing has taken place". Every
 * decline counts, `refused` and `unreadable` alike, so an essay whose every draw declined is a
 * person's to score, never scored wrong; an attempt whose response processing has run
 * (`ProcessedAttempt`) waits for no one, history imported with its outcomes among them.
 *
 * @param ledger - The ledger level.
 * @returns The query, `(child, stage, package, path, at, rubric)`.
 */
export const awaitingHumanEvaluationsOf = (ledger: LedgerLevel) => {
  const { HumanDemand, HumanOperatorValue, ProcessedAttempt } = ledger.relations;

  return query(ledger).rule((r) => {
    const { child, package: pkg, path, stage, at, rubric } = v(HumanDemand, "awaitingDemand");

    return r
      .match(HumanDemand, { at, child, package: pkg, path, rubric, stage })
      .where(
        r.not(ProcessedAttempt, { at, child, package: pkg, path, stage }),
        r.not(HumanOperatorValue, { at, child, package: pkg, path, rubric, stage }),
      )
      .find({ at, child, package: pkg, path, rubric, stage });
  });
};

/**
 * The magnitude up to which every integer is a double exactly: 2^53, IEEE 754 binary64's
 * significand being 53 bits.
 */
const exactDoubleIntegers = 2n ** 53n;

/**
 * The values in force of the item sessions `sessions` names, each a query over that relation
 * parameter (the item session's key, `child`, `stage`, `package` and `path`; an instant is the
 * database's clock's alone, so no parameter holds an attempt's `at`), every rule of each matching
 * the bound sessions first, so a reader that names one session reads that session's rows alone:
 *
 * - **Assertion**: each asserted outcome of a session's attempt with its latest assertion's instant,
 *   the one in force (the owner's ruling, 2026-11-19: "the latest wins"). An assertion's clock is
 *   the outcome's of the attempt, so the latest is the last committed.
 * - **Single**: each single variable's value after a session's attempt, a cell with its base type, as
 *   Results Reporting reports it: the value response processing left (`SnapshotSingle`), unless an
 *   assertion scored the variable, and then its latest assertion's value (`AssertedSingle`).
 *
 * Unrestricted, each is bound to every item session: {@link assertionViewsOf}'s `InForceAssertion`
 * and `OutcomeInForceSingle`, which the relations of the Delivery level and every other reader
 * read. The grade's readers (`#ledger/grade.ts`, over the Delivery level) read the same definition
 * bound to the sessions they read, the generator's copy of this function's text over the Delivery
 * level (`tools/gen/grade/members.ts`): a grizzle query is written over one level, and the grade's
 * builders hold the Delivery level alone.
 *
 * @param ledger - The level the queries are written over.
 * @returns The single values in force and the assertions in force.
 */
export const valuesInForceOf = (ledger: LedgerLevel) => {
  const { AssertedSingle, OutcomeAssertion, ResponseSnapshot, SnapshotSingle } = ledger.relations;

  /**
   * The item sessions a reader names, by their key.
   */
  const sessionHeading = {
    child: ResponseSnapshot.fields.child,
    package: ResponseSnapshot.fields.package,
    path: ResponseSnapshot.fields.path,
    stage: ResponseSnapshot.fields.stage,
  } as const;

  const inForceAssertions = query(ledger).rule((r) => {
    const sessions = r.relation("sessions", sessionHeading);
    const { child, package: pkg, path, stage } = v(sessions, "assertedSession");
    const { asserted, at, variable } = v(OutcomeAssertion, "assertion");

    return r
      .match(sessions, { child, package: pkg, path, stage })
      .match(OutcomeAssertion, { asserted, at, child, package: pkg, path, stage, variable })
      .find({ asserted: r.max(asserted), at, child, package: pkg, path, stage, variable });
  });

  const singleInForce = query(ledger)
    .rule((r) => {
      const sessions = r.relation("sessions", sessionHeading);
      const {
        at,
        baseType,
        child,
        package: pkg,
        path,
        stage,
        value,
        variable,
      } = v(SnapshotSingle, "processed");

      return r
        .match(sessions, { child, package: pkg, path, stage })
        .match(SnapshotSingle, { at, baseType, child, package: pkg, path, stage, value, variable })
        .match(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
        .where(r.not(OutcomeAssertion, { at, child, package: pkg, path, stage, variable }))
        .find({ at, baseType, child, package: pkg, path, stage, value, variable });
    })
    .rule((r) => {
      const inForce = inForceAssertions.bind({
        sessions: r.relation("sessions", sessionHeading),
      });
      const { child, package: pkg, path, stage, at, variable, asserted } = v(inForce, "inForce");
      const { baseType, value } = v(AssertedSingle, "asserted");

      return r
        .match(inForce, { asserted, at, child, package: pkg, path, stage, variable })
        .match(AssertedSingle, {
          asserted,
          at,
          baseType,
          child,
          package: pkg,
          path,
          stage,
          value,
          variable,
        })
        .find({ at, baseType, child, package: pkg, path, stage, value, variable });
    });

  return { Assertion: inForceAssertions, Single: singleInForce } as const;
};

/**
 * The Delivery level's relations and laws of outcomes' assertions over the ledger `ledger`, for the
 * level to spread.
 *
 * @param ledger - The ledger level.
 * @returns The derived relations and the laws.
 */
export const assertionViewsOf = (ledger: LedgerLevel) => {
  const { ItemSession, OutcomeAssertion, ResponseSnapshot } = ledger.relations;

  const externallyScored = externallyScoredOf(ledger);

  const ExternallyScored = derived("ExternallyScored", externallyScored);

  /**
   * The values in force ({@link valuesInForceOf}) over every item session, which the relations of
   * this level and the readers of the derived relations below read.
   */
  const inForce = valuesInForceOf(ledger);
  const everySession = query(ledger).rule((r) => {
    const { child, package: pkg, path, stage } = v(ItemSession, "everySession");

    return r
      .match(ItemSession, { child, package: pkg, path, stage })
      .find({ child, package: pkg, path, stage });
  });

  const InForceAssertion = derived(
    "InForceAssertion",
    query(ledger).rule((r) => {
      const every = inForce.Assertion.bind({ sessions: everySession });
      const { asserted, at, child, package: pkg, path, stage, variable } = v(every, "inForce");

      return r
        .match(every, { asserted, at, child, package: pkg, path, stage, variable })
        .find({ asserted, at, child, package: pkg, path, stage, variable });
    }),
  );

  /**
   * Each external-scored outcome of an attempt that no assertion has scored yet, as
   * `PendingExternalScoring` names it: the plain query, for the relations of this level that read
   * it.
   */
  const pendingExternalScorings = query(ledger).rule((r) => {
    const { child, package: pkg, path, stage, at } = v(ResponseSnapshot, "attempt");
    const { identifier: variable, mode } = v(externallyScored, "scored");

    return r
      .match(ResponseSnapshot, { at, child, kind: "attempt", package: pkg, path, stage })
      .match(externallyScored, { identifier: variable, mode, package: pkg, path })
      .where(r.not(OutcomeAssertion, { at, child, package: pkg, path, stage, variable }))
      .find({ at, child, mode, package: pkg, path, stage, variable });
  });

  const PendingExternalScoring = derived("PendingExternalScoring", pendingExternalScorings);

  const OutcomeInForceSingle = derived(
    "OutcomeInForceSingle",
    query(ledger).rule((r) => {
      const every = inForce.Single.bind({ sessions: everySession });
      const {
        at,
        baseType,
        child,
        package: pkg,
        path,
        stage,
        value,
        variable,
      } = v(every, "inForce");

      return r
        .match(every, { at, baseType, child, package: pkg, path, stage, value, variable })
        .find({ at, baseType, child, package: pkg, path, stage, value, variable });
    }),
  );

  /**
   * An attempt's numeric outcome in force, as a plain query: each single float in force as itself,
   * and each single integer in force as its double where that double is the integer exactly, so no
   * number is rounded, each read through its cell's arm (`QtiValue.arm`, a row only where the cell
   * is a value of that arm). QTI 3.0.1 states no
   * range for the integer base type, so the ledger holds one unbounded (`QtiInteger`); every
   * integer of magnitude at most 2^53 is a double exactly (IEEE 754's binary64 has a 53-bit
   * significand), and a wider one has no number here, as a value of any other base type has none:
   * no value is coerced. What credit reads (`AttemptCredit`, `#credit-relations.ts`) of SCORE and
   * MAXSCORE whatever base type the item declares them with, since no normative rule of QTI 3.0.1
   * types either (PANTRY-CONFORM's J1 ruling).
   */
  const outcomeInForceNumber = query(ledger)
    .rule((r) => {
      const floatInForce = inForce.Single.bind({ sessions: everySession });
      const {
        child,
        package: pkg,
        path,
        stage,
        at,
        variable,
        value: cell,
      } = v(floatInForce, "float");
      const float = QtiValue.arm(cell, "float");
      const { value } = v(float, "number");

      return r
        .match(floatInForce, { at, child, package: pkg, path, stage, value: cell, variable })
        .match(float, { value })
        .find({ at, child, package: pkg, path, stage, value, variable });
    })
    .rule((r) => {
      const integerInForce = inForce.Single.bind({ sessions: everySession });
      const {
        child,
        package: pkg,
        path,
        stage,
        at,
        variable,
        value: cell,
      } = v(integerInForce, "integer");
      const integral = QtiValue.arm(cell, "integer");
      const { value: integer } = v(integral, "number");

      return r
        .match(integerInForce, { at, child, package: pkg, path, stage, value: cell, variable })
        .match(integral, { value: integer })
        .where(Num.within(integer, -exactDoubleIntegers, exactDoubleIntegers))
        .find({
          at,
          child,
          package: pkg,
          path,
          stage,
          value: Logic.when(
            Num.within(integer, -exactDoubleIntegers, exactDoubleIntegers),
            (exact) => Type.cast(exact, QtiFloat),
            Number.NaN,
          ),
          variable,
        });
    });

  const AwaitingHumanEvaluation = derived(
    "AwaitingHumanEvaluation",
    awaitingHumanEvaluationsOf(ledger),
  );

  const relations = [
    ExternallyScored,
    InForceAssertion,
    PendingExternalScoring,
    AwaitingHumanEvaluation,
    OutcomeInForceSingle,
  ] as const;

  const laws = [
    named(
      "Assertion scoring",
      contained(
        on(OutcomeAssertion, "package", "path", "variable", "by"),
        on(ExternallyScored, "package", "path", "identifier", "mode"),
      ),
    ),
  ] as const;

  return { laws, outcomeInForceNumber, pendingExternalScorings, relations };
};
