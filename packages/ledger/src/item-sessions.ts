/**
 * The Sessions level: a learner's item sessions, derived, never written, above the ledger's stored
 * relations and below the delivery level.
 *
 * - **ItemSession** `(child, stage, package, path)`: an item a sitting serves, QTI's item session: a
 *   test's sitting's (`TestSession`) one per member of its test, by the member's item, its own
 *   package and its document (`TestMember`'s `itemPackage` and `document`: the test's package, or
 *   another a `qti-package:` item ref names, spec reading `package-item-ref`; §2.2.1: "In effect,
 *   item sessions are created in the initial state for all items at the start of the test"), but an
 *   adaptive section's pool items (`AdaptivePoolItem`) each only once its sitting placed it
 *   (`MemberPlace`), which the write that first presents it does: an adaptive section's selected
 *   items are the items it presents, so a pool item never presented has no item session, no
 *   snapshot and no attempt (reading `cat-selected-presented`, "Adaptive members are presented");
 *   and an item stage's (`ItemStage`) its one item. What happens in a session (a snapshot, an
 *   attempt, a value its template processing set, the record it begins with) is stored, each keyed
 *   by it and contained in it.
 * - **SittingStage** `(child, stage) → test`: whether a stage is a test's sitting or an item stage,
 *   never both ("One sitting a stage").
 * - CAT 1.0's registrations' derived relations (`#ledger/cat/registrations.ts`):
 *   **CatSectionUsable**, the registration of an adaptive section a candidate session opens on, and
 *   the joins its laws read.
 *
 * None is a stored relation the take writes: the take writes a sitting's test session and the
 * places of its members it owes, and an item session's facts arrive only as its candidate acts.
 *
 * @module
 */



import type { ledgerOf } from "#ledger/ledger.ts";

/**
 * The Ledger level the Sessions level extends.
 */
export export * from "./item-sessions.schema.ts"

type StoredLevel = ReturnType<typeof ledgerOf>;


