/**
 * Which items this deployment serves for credit: the delivery level's verdict, where what the
 * evaluator compiled meets what the registry admits and what the package holds. `Servable` is
 * stored (grizzle stores it, since its definition reads the item's own package's rows and closed
 * facts alone, unit-local in the sealed Package unit, and writes its rows at the COMMIT of the
 * write that founds the package), and pantry admits every valid item: an item outside the verdict
 * is stored as written and never served, which the law "Served for credit" holds (every item
 * session is of a servable item).
 *
 * QTI 3.0 Conformance and Certification §3: "All QTI 3.0 certified applications must be able to
 * operate without failure when features beyond the minimum required features are included in the
 * content ... While certified applications don't need to support, or even store the 'extra'
 * features/data, the applications must be able to ignore or remove the unsupported data"; §4.4:
 * "Applications that do not support specific features can leave the exchangeable materials
 * unaltered, but not implement the unsupported features". So an item the evaluator does not run
 * whole is never served for credit: neither refused at admission (pantry refuses no valid QTI
 * 3.0.1; the delivery's one law over content, "Module held", refuses only a publish whose PCI's
 * modules are not files the delivery serves, `#ledger/module-held.ts`) nor scored with a part of it
 * left out, which would report outcomes the item's rules never compute (SPEC-AUDIT SV-APP-05).
 *
 * An item is {@link servableOf}'s `Servable` where its compile's verdict, stored at its publication
 * (`CompileVerdict`, `#ledger/publication.ts`), is `compiled`: `@qti-pie/processing`'s
 * `compileItem` gave its program, the one the grade runs, and refused none of it; and where no
 * document of its assembly holds a row of:
 *
 * - `UnpackagedStimulus`: a stimulus ref whose href names no stimulus of the item's package;
 * - `ExternallyScored`: an outcome declared `external-scored` `human`, whose score no scorer records
 *   here (D9). An `externalMachine` one bars no item here: its score is an adaptive section's
 *   engine's (CAT 1.0 IG §4.3.2; reading `cat-engine-value-in-force`), and whether an engine scores
 *   it is a fact of a session, its place in its sitting, never of the item, which tests of any
 *   package may pool. "Scored by its engine" holds every session of such an item to its sitting's
 *   place of a pool item (`EngineScoredSession` into `PoolPlace`), so a take of it alone, or as a
 *   static member, is refused there, and the sessions served for credit are exactly those an
 *   item-level exception for pool items served;
 * - The registry's `OutsideProfile`: an element outside this deployment's profile, among them every
 *   custom operator no registered class defines. A portable custom interaction is none: its package
 *   holds its module, or it is refused at its publish ("Module held").
 *
 * One verdict decides what runs: the compile's, never a second statement of it here. An item with
 * no verdict (a package published without its verdicts, which "Compiled at publication" refuses) is
 * none of `Servable`'s.
 *
 * A test's own `external-scored` declarations bar nothing here: no clause of the delivery level
 * reads them, so a test holding an adaptive section, whose engine scores the test outcomes it
 * feeds, needs no amendment.
 */
import * as g from "@bjornpagen/grizzle";
import type { LedgerLevel } from "#ledger/delivery.ts";
import { named } from "#ledger/laws.ts";
import type { testLawsOf } from "#ledger/test-laws.ts";

/**
 * The sitting laws' relations and laws (`#ledger/test-laws.ts`).
 */
type TestLaws = ReturnType<typeof testLawsOf>;

/**
 * An item's document's root: `qti-assessment-item` (information model §4.1, AssessmentItem).
 */
const itemRoot = "qti-assessment-item";

/**
 * The relations of the delivery level that state which items are served for credit, and the queries
 * they are made of, which the level's own rules and statements match inline (a derived relation
 * reads only the levels below its own).
 *
 * @param ledger - The ledger level the delivery level extends.
 * @param poolPlace - Each sitting's place of a pool item of its test, by its item session
 *   (`#ledger/test-laws.ts` PoolPlace): the sessions an adaptive section's engine scores.
 * @returns The relations and laws the delivery level spreads, and the queries `servableItems` and
 *   `unservableItems`.
 */
export const servableOf = (ledger: LedgerLevel, poolPlace: TestLaws["PoolPlace"]) => {
  const {
    Attribute,
    CompileVerdict,
    DeclarationName,
    Document,
    Instance,
    ItemSession,
    ItemStage,
    MemberPlace,
    OutsideProfile,
    Reference,
  } = ledger.relations;

  /**
   * Each outcome a document declares `external-scored`, with its identifier and `scoredBy`, its
   * token as written: `human` or `externalMachine` (`ExternalScoredEnum`, an `xs:string`
   * enumeration, `whiteSpace` preserve, so a valid value is one of them exactly).
   */
  const externallyScored = g.query(ledger).rule((r) => {
    const { package: pkg, path, start, identifier } = g.v(DeclarationName, "declaration");
    const { value } = g.v(Attribute, "scoredBy");

    return r
      .match(DeclarationName, {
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
        value,
      })
      .find({ identifier, package: pkg, path, scoredBy: value });
  });

  /**
   * Every document of each item's assembly, by the item's document (`item`) and the document
   * (`path`): the item's own, and each document an include of the item places in it (pantry's
   * `Instance`, an assembly named by its head document's path; information model §2.12 and spec
   * reading `fragment-placement`: an included fragment is judged in place, as its merged document
   * holds it). What any of them holds is the item's.
   */
  const itemDocuments = g
    .query(ledger)
    .rule((r) => {
      const { package: pkg, path } = g.v(Document, "item");

      return r
        .match(Document, { package: pkg, path, rootKind: itemRoot })
        .find({ item: path, package: pkg, path });
    })
    .rule((r) => {
      const { package: pkg, path: item } = g.v(Document, "item");
      const { document } = g.v(Instance, "placed");

      return r
        .match(Document, { package: pkg, path: item, rootKind: itemRoot })
        .match(Instance, { assembly: item, document, package: pkg })
        .find({ item, package: pkg, path: document });
    });

  /**
   * Each stimulus ref of an item whose href names no stimulus of its package, by the item, its
   * document and its place: its `href`'s `Reference` row is not scoped `entry`, so it resolves
   * outside the package (`external`) or to the item's own document (`document`, an empty or
   * fragment-only href). An entry-scoped one names a stimulus document of the package by pantry's
   * law "Stimulus ref target".
   *
   * Information model Table 4.1.15 (`qti-assessment-stimulus-ref`): "Each identifier must resolve
   * to some AssessmentStimulus object that has been associated with the Item"; Table 7.6
   * (AssessmentStimulusRef): "The stimulus must be contained within its own instance", and Table
   * 7.6.2 (`href`): "The uri used to refer to the stimulus file (e.g. elsewhere in the same content
   * package)". Such an item is valid QTI pantry admits and stores (spec reading `absolute-hrefs`:
   * an external reference is stored as written and never fetched), and the delivery would present
   * it without its passage, so it is not served (IMPL-STIMULUS's clause, SPEC-AUDIT J1).
   */
  const unpackagedStimuli = g.query(ledger).rule((r) => {
    const { item, package: pkg, path } = g.v(itemDocuments, "document");
    const { scope, start } = g.v(Reference, "href");

    return r
      .match(itemDocuments, { item, package: pkg, path })
      .match(Reference, {
        kind: "qti-assessment-stimulus-ref",
        name: "href",
        package: pkg,
        path,
        scope,
        start,
      })
      .where(r.ne(scope, "entry"))
      .find({ item, package: pkg, path, start });
  });

  /**
   * Each outcome of an item declared `external-scored`, by the item, its document, the outcome's
   * identifier and its token (`scoredBy`). Information model Table 4.5.10 (`external-scored`):
   * "This identifies whether or not the value for this outcome is produced by human or by machine
   * scoring".
   */
  const itemExternallyScored = g.query(ledger).rule((r) => {
    const { item, package: pkg, path } = g.v(itemDocuments, "document");
    const { identifier, scoredBy } = g.v(externallyScored, "outcome");

    return r
      .match(itemDocuments, { item, package: pkg, path })
      .match(externallyScored, { identifier, package: pkg, path, scoredBy })
      .find({ identifier, item, package: pkg, path, scoredBy });
  });

  /**
   * Each external-scored outcome of an item whose score no scorer records here, by the item, its
   * document and the outcome's identifier, so the item is not served for credit: neither refused
   * nor left waiting for a score nobody can record. That is every `human` one (D9: no person
   * scores).
   *
   * An `externalMachine` one is an adaptive section's engine's to score: "If an outcome variable is
   * to be provided by the CAT engine then the outcome variable should be declared as
   * external-scored ... with a value of externalMachine" (CAT 1.0 IG §4.3.2), and the engine's
   * report feeds it (reading `cat-engine-value-in-force`). Whether an engine scores a session of
   * the item is the session's fact, its sitting's place of a pool item, not the item's: an item is
   * pooled by tests of any package (spec reading `package-item-ref`), which the item's own package,
   * sealed before them, cannot read. So it bars nothing here, and "Scored by its engine" bars every
   * session of such an item that no engine scores: a take of it alone, a static member's, or
   * another section's member, each refused naming that law. The sessions served for credit are the
   * same as when the item stood barred but for a pool item: a pool place's alone.
   */
  const externallyScoredOutcomes = g.query(ledger).rule((r) => {
    const { identifier, item, package: pkg, path } = g.v(itemExternallyScored, "human");

    return r
      .match(itemExternallyScored, { identifier, item, package: pkg, path, scoredBy: "human" })
      .find({ identifier, item, package: pkg, path });
  });

  /**
   * Each item that holds a reason it is not served for credit, by its document: an element of its
   * assembly that is {@link unpackagedStimuli}', {@link externallyScoredOutcomes}' or the
   * registry's `OutsideProfile`'s.
   */
  const unservableItems = g
    .query(ledger)
    .rule((r) => {
      const { item, package: pkg } = g.v(unpackagedStimuli, "stimulus");

      return r.match(unpackagedStimuli, { item, package: pkg }).find({ package: pkg, path: item });
    })
    .rule((r) => {
      const { item, package: pkg } = g.v(externallyScoredOutcomes, "outcome");

      return r
        .match(externallyScoredOutcomes, { item, package: pkg })
        .find({ package: pkg, path: item });
    })
    .rule((r) => {
      const { item, package: pkg, path } = g.v(itemDocuments, "document");

      return r
        .match(itemDocuments, { item, package: pkg, path })
        .match(OutsideProfile, { package: pkg, path })
        .find({ package: pkg, path: item });
    });

  /**
   * The items served for credit, by their document: every item document the compile's verdict
   * says compiled, of no {@link unservableItems} row.
   */
  const servableItems = g.query(ledger).rule((r) => {
    const { package: pkg, path } = g.v(Document, "item");

    return r
      .match(Document, { package: pkg, path, rootKind: itemRoot })
      .match(CompileVerdict, { package: pkg, path, verdict: "compiled" })
      .where(r.not(unservableItems, { package: pkg, path }))
      .find({ package: pkg, path });
  });

  /**
   * Each stimulus ref that names no stimulus of its item's package ({@link unpackagedStimuli}), by
   * its place.
   */
  const UnpackagedStimulus = g.derived(
    "UnpackagedStimulus",
    g.query(ledger).rule((r) => {
      const { package: pkg, path, start } = g.v(unpackagedStimuli, "stimulus");

      return r
        .match(unpackagedStimuli, { package: pkg, path, start })
        .find({ package: pkg, path, start });
    }),
  );

  /**
   * Each external-scored outcome that bars its item ({@link externallyScoredOutcomes}), by its
   * declaration's name.
   */
  const ExternallyScored = g.derived(
    "ExternallyScored",
    g.query(ledger).rule((r) => {
      const { identifier, package: pkg, path } = g.v(externallyScoredOutcomes, "outcome");

      return r
        .match(externallyScoredOutcomes, { identifier, package: pkg, path })
        .find({ identifier, package: pkg, path });
    }),
  );

  /**
   * The items served for credit ({@link servableItems}), by their document: what the delivery
   * serves and grades.
   */
  const Servable = g.derived("Servable", servableItems);

  /**
   * Served for credit: every item session is of an item served for credit, so an item outside the
   * verdict (one the compiler refused, an unpackaged stimulus, an external-scored outcome no
   * scorer records or an element outside the profile) is stored as written and never served
   * (Conformance §3, this module's header), and a session start on it, of any program, a take or a
   * test member's take alike, is refused naming this law.
   */
  const servedForCredit = named(
    "Served for credit",
    g.contained(g.on(ItemSession, "package", "path"), g.on(Servable, "package", "path")),
  );

  /**
   * Each item session of an item that declares an `externalMachine` outcome
   * ({@link itemExternallyScored}), by the session, where it is served: an item stage's one item,
   * or a sitting's placed member (`MemberPlace`), what only its pool's engine scores.
   *
   * It reads a session by the row that serves it, never by `ItemSession`, a derived relation: a
   * sitting's member names its item's own package, another than its test's for a `qti-package:`
   * item ref, and a stored relation of the learner reaches a sealed package's rows only through a
   * containment an ordinary relation states into it (grizzle's sealed reference;
   * `docs/grizzle-findings.md`, the last entry): an item stage's ("Item of the content") and a
   * place's ("Placed item of its package", `#ledger/sittings.ts`). So a static member's session
   * is held here from its place, which the take writes for every member before the test's first
   * adaptive section and the end of that section's session for those after it: a static member
   * that declares one is refused by the write that places it.
   */
  const EngineScoredSession = g.derived(
    "EngineScoredSession",
    g
      .query(ledger)
      .rule((r) => {
        const { child, stage, package: pkg, path } = g.v(ItemStage, "engineScoredStage");

        return r
          .match(ItemStage, { child, package: pkg, path, stage })
          .match(itemExternallyScored, { item: path, package: pkg, scoredBy: "externalMachine" })
          .find({ child, package: pkg, path, stage });
      })
      .rule((r) => {
        const { child, stage, package: pkg, path } = g.v(MemberPlace, "engineScoredPlace");

        return r
          .match(MemberPlace, { child, package: pkg, path, stage })
          .match(itemExternallyScored, { item: path, package: pkg, scoredBy: "externalMachine" })
          .find({ child, package: pkg, path, stage });
      }),
  );

  /**
   * Scored by its engine: every session of an item that declares an `externalMachine` outcome is
   * its sitting's place of a pool item of its test (`PoolPlace`, `#ledger/test-laws.ts`), the one
   * session the pool's engine scores. It is the one bar on such an item: `Servable` holds it
   * whatever pools it ({@link externallyScoredOutcomes}), so this law alone keeps it from every
   * session no engine scores: a take of it alone, or a sitting whose test holds it outside an
   * adaptive section's pool, a static member's among them, is refused naming this law (CAT 1.0 IG
   * §4.3.2; reading `cat-engine-value-in-force`).
   */
  const scoredByItsEngine = named(
    "Scored by its engine",
    g.contained(
      g.on(EngineScoredSession, "child", "stage", "package", "path"),
      g.on(poolPlace, "child", "stage", "package", "path"),
    ),
  );

  return {
    laws: [servedForCredit, scoredByItsEngine],
    relations: [UnpackagedStimulus, ExternallyScored, Servable, EngineScoredSession],
    servableItems,
    unservableItems,
  } as const;
};
