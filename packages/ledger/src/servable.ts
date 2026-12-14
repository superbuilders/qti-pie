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
 * whole is never served for credit: neither refused at admission (pantry refuses only what its
 * strict subset names, a PCI whose modules are not files of its package among them: rules
 * `pci-entry-module`, `pci-module-location` and `pci-configuration-location`) nor scored with a
 * part of it left out, which would report outcomes the item's rules never compute (SPEC-AUDIT
 * SV-APP-05).
 *
 * An item is {@link servableOf}'s `Servable` where its compile's verdict, stored at its publication
 * (`CompileVerdict`, `#ledger/publication.ts`), is `compiled`: `@qti-pie/processing`'s
 * `compileItem` gave its program, the one the grade runs, and refused none of it; and where its
 * document holds no row of:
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
 *   holds its module, or pantry refuses it at admission.
 *
 * One verdict decides what runs: the compile's, never a second statement of it here. An item with
 * no verdict (a package published without its verdicts, which "Compiled at publication" refuses) is
 * none of `Servable`'s.
 *
 * A test's own `external-scored` declarations bar nothing here: no clause of the delivery level
 * reads them, so a test holding an adaptive section, whose engine scores the test outcomes it
 * feeds, needs no amendment.
 */



import type { testLawsOf } from "#ledger/test-laws.ts";

/**
 * The sitting laws' relations and laws (`#ledger/test-laws.ts`).
 */
export export * from "./servable.schema.ts"

type TestLaws = ReturnType<typeof testLawsOf>;


