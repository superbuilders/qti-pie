/**
 * The test facts (design.md §(a), "Test facts"): a test's root, every scope-owning element with
 * its one role, its parts ordered from 0, its sections and their nesting, its packaged members in
 * delivery order from 0, its time limits, attempts, late submission and item session controls, and
 * the test-local rules it breaks where the runtime does not deliver it.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { declared } from "#pantry/qti/law-entries.ts";
import { EntryPath, PackageName, QtiIdentifier, boundedText } from "#pantry/qti/limits.ts";
import { DeclarationName } from "#pantry/qti/declarations.ts";
import { Document } from "#pantry/qti/package.ts";
import { DocumentReference } from "#pantry/qti/references.ts";
import {
  AdaptiveRefRole,
  Chars,
  DocumentRoot,
  ItemTraitKind,
  NavigationMode,
  natural,
  ReferenceAttribute,
  ReferenceKind,
  SessionSetting,
  SubmissionMode,
  ScopeKind,
  UndeliveredRule,
} from "#pantry/qti/rosters.ts";
import { entryOf } from "#pantry/vocab/laws.ts";

/**
 * Each test document's root, by the document: the root element's position, `start`, its
 * `identifier`, `test`, which is its document's, and its count of parts, `parts`, at least one
 * (QTI 3.0.1 §5.98), so its last part is the one of ordinal `parts - 1`. Every test document has
 * one, and only a test's.
 */
export const TestRoot = g.law(
  entryOf("Test facts"),
  g.relation(
    "TestRoot",
    {
      package: PackageName,
      parts: natural,
      path: EntryPath,
      root: g.closedId(DocumentRoot, { only: ["test"] }),
      start: natural,
      test: QtiIdentifier,
    },
    ["package", "path"],
  ),
);

/**
 * Each scope-owning element of a document, by its position, with its one role: an item's root, a
 * test, a part, a section or a member. Time limits, session controls and rubric blocks name a
 * scope here, each by one plain containment.
 */
export const Scope = g.law(
  entryOf("Test facts"),
  g.relation(
    "Scope",
    { package: PackageName, path: EntryPath, scopeKind: g.closedId(ScopeKind), start: natural },
    ["package", "path", "start"],
  ),
);

/**
 * Each identifier a test's parts, sections and members are named by, with the element that holds
 * it: one key over all three, so no two of them share one (QTI 3.0.1, `qti-assessment-section`'s
 * and `qti-assessment-item-ref`'s identifier: "must be unique within the test and must not be the
 * identifier of any testPart"). Each part, section and member is contained here by its
 * identifier, role and position.
 */
export const TestIdentifier = g.law(
  entryOf("Test facts"),
  g.relation(
    "TestIdentifier",
    {
      identifier: QtiIdentifier,
      package: PackageName,
      path: EntryPath,
      scopeKind: g.closedId(ScopeKind, { only: ["part", "section", "member"] }),
      start: natural,
    },
    ["package", "path", "identifier"],
  ),
);

/**
 * Each test part, by its position (QTI 3.0.1 §5.159): its `identifier`, `part`, its `ordinal` among
 * the test's parts from 0 in document order with no gap, below `parts`, its test's count of parts
 * restated from its `TestRoot`, and its two modes, both required.
 */
export const TestPart = g.law(
  entryOf("Test facts"),
  g.relation(
    "TestPart",
    {
      navigation: g.closedId(NavigationMode),
      ordinal: natural,
      package: PackageName,
      part: QtiIdentifier,
      parts: natural,
      path: EntryPath,
      scopeKind: g.closedId(ScopeKind, { only: ["part"] }),
      start: natural,
      submission: g.closedId(SubmissionMode),
    },
    ["package", "path", "start"],
  ),
);

/**
 * Each titled test part's `title`. An untitled part has no row.
 */
export const TestPartTitle = g.law(
  entryOf("Test facts"),
  g.relation(
    "TestPartTitle",
    {
      package: PackageName,
      path: EntryPath,
      start: natural,
      title: boundedText(512, (bytes) => g.str.and(g.str.bytes(bytes), Chars)),
    },
    ["package", "path", "start"],
  ),
);

/**
 * Each section of a test, by its position: the position of the part that holds it, its
 * `identifier`, unique in the test, and its ordinal among its parent's sections.
 */
export const Section = g.law(
  entryOf("Test facts"),
  g.relation(
    "Section",
    {
      identifier: QtiIdentifier,
      ordinal: natural,
      package: PackageName,
      part: natural,
      path: EntryPath,
      scopeKind: g.closedId(ScopeKind, { only: ["section"] }),
      start: natural,
    },
    ["package", "path", "start"],
  ),
);

/**
 * Each section nested in another, by the nested section's position: its parent section's
 * position, before its own, so nesting is acyclic by construction.
 */
export const Subsection = g.law(
  entryOf("Test facts"),
  g.relation(
    "Subsection",
    { package: PackageName, parent: natural, path: EntryPath, section: natural },
    ["package", "path", "section"],
  ),
);

/**
 * Each section whose ordering shuffles (QTI 3.0.1 §5.98.1).
 */
export const SectionShuffle = g.law(
  entryOf("Test facts"),
  g.relation("SectionShuffle", { package: PackageName, path: EntryPath, section: natural }, [
    "package",
    "path",
    "section",
  ]),
);

/**
 * Each member of a test, an item reference that names an item document, by the reference's
 * position: the reference's `identifier`, `item`; the item's package, `itemPackage`, the test's own
 * for a reference into its package and another for a `qti-package:` reference (spec reading
 * `package-item-ref`); the item document's path, `document`; the part and section that hold it; and
 * `k`, its place in delivery order from 0 in document order with no gap. A TimeBack test's external
 * references have no rows: QTI-service delivers those tests.
 */
export const TestMember = g.law(
  entryOf("Test facts"),
  g.relation(
    "TestMember",
    {
      document: EntryPath,
      item: QtiIdentifier,
      itemPackage: PackageName,
      k: natural,
      kind: g.closedId(ReferenceKind, { only: ["itemRef"] }),
      name: g.closedId(ReferenceAttribute),
      package: PackageName,
      part: natural,
      path: EntryPath,
      root: g.closedId(DocumentRoot, { only: ["item"] }),
      scopeKind: g.closedId(ScopeKind, { only: ["member"] }),
      section: natural,
      start: natural,
    },
    ["package", "path", "start"],
  ),
);

/**
 * Each prefixed read of a test's processing, `<member>.<identifier>`, through a member whose item
 * ref is of the scheme `qti-package:`, that names a declaration of the foreign item, by the reading
 * element's position, the member's and the name: the member's item, `(itemPackage, document)`,
 * restated from its `TestMember`, so "Variable declared" holds the name to a declaration of that
 * item in its own package (spec reading `package-item-ref`, PANTRY-FIX 514b2521; QTI 3.0.1 §6.9.40:
 * a variable "has been declared in a corresponding variableDeclaration or is one of the built-in
 * variables"). Admission judges a read through a member of the test's own package, an item's
 * built-in and a name a variable mapping of the member gives (§7.47, §7.48), and writes no row.
 */
export const ForeignPrefixedRead = g.law(
  entryOf("Variable declared"),
  g.relation(
    "ForeignPrefixedRead",
    {
      document: EntryPath,
      identifier: QtiIdentifier,
      itemPackage: PackageName,
      member: natural,
      package: PackageName,
      path: EntryPath,
      start: natural,
    },
    ["package", "path", "start", "member", "identifier"],
  ),
);

/**
 * Each section that holds a test member, at any depth, by the member's position and the section's,
 * with the section's `identifier`: what a `section-identifier` filter matches ("Items in
 * sub-sections are included in this definition", QTI 3.0.1 §7.27.1).
 */
export const ItemRefSection = g.law(
  entryOf("Test facts"),
  g.relation(
    "ItemRefSection",
    {
      identifier: QtiIdentifier,
      package: PackageName,
      path: EntryPath,
      section: natural,
      start: natural,
    },
    ["package", "path", "start", "section"],
  ),
);

/**
 * Each trait of the item a test member names, by the member's position: written at the test's
 * publish from the item's own facts, so delivery's cross-document rules read the test's package
 * alone.
 */
export const ItemRefTrait = g.law(
  entryOf("Test facts"),
  g.relation(
    "ItemRefTrait",
    { package: PackageName, path: EntryPath, start: natural, trait: g.closedId(ItemTraitKind) },
    ["package", "path", "start", "trait"],
  ),
);

/**
 * The most UTF-8 bytes an adaptive section's reference holds as written.
 *
 * @limitKind chosen
 * @owner qti-pie, design T
 * @unit UTF-8 bytes
 * @scope `AdaptiveRef.href`
 * @constraint a longer href is refused at admission
 * @verified 2026-12-10
 */
export const adaptiveHrefBytes = 2048;

/**
 * Each adaptive section of a test (CAT 1.0), by the section's position: its `identifier`, the
 * position of its part, and its engine's reference as written, `engine`.
 */
export const AdaptiveSection = g.law(
  entryOf("Test facts"),
  g.relation(
    "AdaptiveSection",
    {
      engine: Chars,
      identifier: QtiIdentifier,
      package: PackageName,
      part: natural,
      path: EntryPath,
      section: natural,
    },
    ["package", "path", "section"],
  ),
);

/**
 * Each reference of an adaptive section by its role (its settings, usage data or metadata), with
 * its href as written.
 */
export const AdaptiveRef = g.law(
  entryOf("Test facts"),
  g.relation(
    "AdaptiveRef",
    {
      href: boundedText(adaptiveHrefBytes, (bytes) => g.str.and(g.str.bytes(bytes), Chars)),
      package: PackageName,
      path: EntryPath,
      role: g.closedId(AdaptiveRefRole),
      section: natural,
    },
    ["package", "path", "section", "role"],
  ),
);

/**
 * Each reference of an adaptive section that resolves to an entry of its package, the entry's path.
 */
export const AdaptiveRefTarget = g.law(
  entryOf("Test facts"),
  g.relation(
    "AdaptiveRefTarget",
    {
      package: PackageName,
      path: EntryPath,
      role: g.closedId(AdaptiveRefRole),
      section: natural,
      target: EntryPath,
    },
    ["package", "path", "section", "role"],
  ),
);

/**
 * Each member of an adaptive section's pool, by the member's position, restating its member's
 * item, the item's package and document.
 */
export const AdaptivePoolItem = g.law(
  entryOf("Test facts"),
  g.relation(
    "AdaptivePoolItem",
    {
      document: EntryPath,
      item: QtiIdentifier,
      itemPackage: PackageName,
      package: PackageName,
      path: EntryPath,
      section: natural,
      start: natural,
    },
    ["package", "path", "start"],
  ),
);

/**
 * A scope's `max-time` in seconds (QTI 3.0.1 §5.141), finite and not negative.
 */
export const MaxTime = g.law(
  entryOf("Test facts"),
  g.relation(
    "MaxTime",
    { package: PackageName, path: EntryPath, scope: natural, seconds: g.float8 },
    ["package", "path", "scope"],
  ),
);

/**
 * A scope's `min-time` in seconds (QTI 3.0.1 §5.141), finite and not negative.
 */
export const MinTime = g.law(
  entryOf("Test facts"),
  g.relation(
    "MinTime",
    { package: PackageName, path: EntryPath, scope: natural, seconds: g.float8 },
    ["package", "path", "scope"],
  ),
);

/**
 * A scope's item session control's `max-attempts` where it writes a limit (QTI 3.0.1 §5.80), at
 * least 1. A scope that writes `0`, unlimited, is an {@link UnlimitedAttempts} row instead; one that
 * writes none has neither, and its members take the nearest enclosing scope's, or QTI's default of 1.
 */
export const MaxAttempts = g.law(
  entryOf("Test facts"),
  g.relation(
    "MaxAttempts",
    { attempts: g.int4, package: PackageName, path: EntryPath, scope: natural },
    ["package", "path", "scope"],
  ),
);

/**
 * Each scope whose item session control writes `max-attempts="0"`: its attempts are unlimited
 * (QTI 3.0.1 §5.80). Disjoint from {@link MaxAttempts}, which the extractor holds: a control writes
 * one value.
 */
export const UnlimitedAttempts = g.law(
  entryOf("Test facts"),
  g.relation("UnlimitedAttempts", { package: PackageName, path: EntryPath, scope: natural }, [
    "package",
    "path",
    "scope",
  ]),
);

/**
 * Each scope whose time limits allow a late submission (QTI 3.0.1 §5.141).
 */
export const LateSubmission = g.law(
  entryOf("Test facts"),
  g.relation("LateSubmission", { package: PackageName, path: EntryPath, scope: natural }, [
    "package",
    "path",
    "scope",
  ]),
);

/**
 * Each boolean setting a scope's item session control writes, with its value (QTI 3.0.1 §5.80).
 */
export const SessionControl = g.law(
  entryOf("Test facts"),
  g.relation(
    "SessionControl",
    {
      package: PackageName,
      path: EntryPath,
      scope: natural,
      setting: g.closedId(SessionSetting),
      value: g.bool,
    },
    ["package", "path", "scope", "setting"],
  ),
);

/**
 * Each test-local rule a test breaks, where the runtime does not deliver it: a sparse row, so a
 * delivered test is one negation probe.
 */
export const UndeliverableTest = g.law(
  entryOf("Undelivered test"),
  g.relation(
    "UndeliverableTest",
    { package: PackageName, path: EntryPath, rule: g.closedId(UndeliveredRule) },
    ["package", "path", "rule"],
  ),
);

/**
 * The relations of this module.
 */
export const testRelations = [
  TestRoot,
  Scope,
  TestIdentifier,
  TestPart,
  TestPartTitle,
  Section,
  Subsection,
  SectionShuffle,
  TestMember,
  ForeignPrefixedRead,
  ItemRefSection,
  ItemRefTrait,
  AdaptiveSection,
  AdaptiveRef,
  AdaptiveRefTarget,
  AdaptivePoolItem,
  MaxTime,
  MinTime,
  MaxAttempts,
  UnlimitedAttempts,
  LateSubmission,
  SessionControl,
  UndeliverableTest,
] as const;

/**
 * Every law of this module.
 */
export const testLawsByName = {
  "Test facts": declared("Test facts", [
    g.contained(
      g.on(TestRoot, "package", "path", "test", "root"),
      g.on(Document, "package", "path", "identifier", "root"),
    ),
    g.contained(
      g.on(
        g.select(Document, (d) => g.Logic.eq(d.root, "test")),
        "package",
        "path",
      ),
      g.on(TestRoot, "package", "path"),
    ),
    g.contained(g.on(Scope, "package", "path"), g.on(Document, "package", "path")),
    g.contained(
      g.on(TestPart, "package", "path", "start", "scopeKind"),
      g.on(Scope, "package", "path", "start", "scopeKind"),
    ),
    g.key(g.on(TestPart, "package", "path", "ordinal")),
    g.key(g.on(TestPart, "package", "path", "part")),
    g.contained(
      g.on(
        g.select(TestPart, (p) => g.Logic.gt(p.ordinal, 0n)),
        "package",
        "path",
        g.pred("ordinal"),
      ),
      g.on(TestPart, "package", "path", "ordinal"),
    ),
    g.contained(
      g.on(TestPartTitle, "package", "path", "start"),
      g.on(TestPart, "package", "path", "start"),
    ),
    g.contained(
      g.on(TestRoot, "package", "path", g.pred("parts")),
      g.on(TestPart, "package", "path", "ordinal"),
    ),
    g.check("Test_parts_counted", TestRoot, (t) => g.Logic.ge(t.parts, 1n)),
    g.contained(g.on(TestIdentifier, "package", "path"), g.on(TestRoot, "package", "path")),
    g.contained(
      g.on(TestPart, "package", "path", "part", "scopeKind", "start"),
      g.on(TestIdentifier, "package", "path", "identifier", "scopeKind", "start"),
    ),
    g.contained(
      g.on(Section, "package", "path", "identifier", "scopeKind", "start"),
      g.on(TestIdentifier, "package", "path", "identifier", "scopeKind", "start"),
    ),
    g.contained(
      g.on(TestMember, "package", "path", "item", "scopeKind", "start"),
      g.on(TestIdentifier, "package", "path", "identifier", "scopeKind", "start"),
    ),
    g.contained(
      g.on(TestPart, "package", "path", "parts"),
      g.on(TestRoot, "package", "path", "parts"),
    ),
    g.check("Part_ordinal_below_parts", TestPart, (p) => g.Logic.lt(p.ordinal, p.parts)),
    g.contained(
      g.on(Section, "package", "path", "start", "scopeKind"),
      g.on(Scope, "package", "path", "start", "scopeKind"),
    ),
    g.contained(
      g.on(Section, "package", "path", "part"),
      g.on(TestPart, "package", "path", "start"),
    ),
    g.key(g.on(Section, "package", "path", "identifier")),
    g.contained(
      g.on(Subsection, "package", "path", "section"),
      g.on(Section, "package", "path", "start"),
    ),
    g.contained(
      g.on(Subsection, "package", "path", "parent"),
      g.on(Section, "package", "path", "start"),
    ),
    g.check("Subsection_after_parent", Subsection, (s) => g.Logic.lt(s.parent, s.section)),
    g.contained(
      g.on(SectionShuffle, "package", "path", "section"),
      g.on(Section, "package", "path", "start"),
    ),
    g.contained(
      g.on(TestMember, "package", "path", "start", "name", "kind"),
      g.on(DocumentReference, "package", "path", "start", "name", "kind"),
    ),
    g.contained(
      g.on(TestMember, "itemPackage", "document", "root"),
      g.on(Document, "package", "path", "root"),
    ),
    g.contained(
      g.on(TestMember, "package", "path", "start", "scopeKind"),
      g.on(Scope, "package", "path", "start", "scopeKind"),
    ),
    g.contained(
      g.on(TestMember, "package", "path", "section", "part"),
      g.on(Section, "package", "path", "start", "part"),
    ),
    g.key(g.on(TestMember, "package", "path", "k")),
    g.key(g.on(TestMember, "package", "path", "item")),
    g.contained(
      g.on(
        g.select(TestMember, (m) => g.Logic.gt(m.k, 0n)),
        "package",
        "path",
        g.pred("k"),
      ),
      g.on(TestMember, "package", "path", "k"),
    ),
    g.contained(
      g.on(ItemRefSection, "package", "path", "start"),
      g.on(TestMember, "package", "path", "start"),
    ),
    g.contained(
      g.on(ItemRefSection, "package", "path", "section", "identifier"),
      g.on(Section, "package", "path", "start", "identifier"),
    ),
    g.contained(
      g.on(ItemRefTrait, "package", "path", "start"),
      g.on(TestMember, "package", "path", "start"),
    ),
    g.contained(
      g.on(AdaptiveSection, "package", "path", "section", "identifier", "part"),
      g.on(Section, "package", "path", "start", "identifier", "part"),
    ),
    g.contained(
      g.on(AdaptiveRef, "package", "path", "section"),
      g.on(AdaptiveSection, "package", "path", "section"),
    ),
    g.contained(
      g.on(AdaptiveRefTarget, "package", "path", "section", "role"),
      g.on(AdaptiveRef, "package", "path", "section", "role"),
    ),
    g.contained(
      g.on(AdaptivePoolItem, "package", "path", "section"),
      g.on(AdaptiveSection, "package", "path", "section"),
    ),
    g.contained(
      g.on(
        AdaptivePoolItem,
        "package",
        "path",
        "start",
        "section",
        "item",
        "itemPackage",
        "document",
      ),
      g.on(TestMember, "package", "path", "start", "section", "item", "itemPackage", "document"),
    ),
    g.contained(g.on(MaxTime, "package", "path", "scope"), g.on(Scope, "package", "path", "start")),
    g.check("Max_time_finite", MaxTime, (t) =>
      g.Logic.and([g.Logic.ge(t.seconds, 0), g.Logic.le(t.seconds, Number.MAX_VALUE)]),
    ),
    g.contained(g.on(MinTime, "package", "path", "scope"), g.on(Scope, "package", "path", "start")),
    g.check("Min_time_finite", MinTime, (t) =>
      g.Logic.and([g.Logic.ge(t.seconds, 0), g.Logic.le(t.seconds, Number.MAX_VALUE)]),
    ),
    g.contained(
      g.on(MaxAttempts, "package", "path", "scope"),
      g.on(Scope, "package", "path", "start"),
    ),
    g.check("Max_attempts_counted", MaxAttempts, (a) => g.Logic.ge(a.attempts, 1)),
    g.contained(
      g.on(UnlimitedAttempts, "package", "path", "scope"),
      g.on(Scope, "package", "path", "start"),
    ),
    g.contained(
      g.on(LateSubmission, "package", "path", "scope"),
      g.on(Scope, "package", "path", "start"),
    ),
    g.contained(
      g.on(SessionControl, "package", "path", "scope"),
      g.on(Scope, "package", "path", "start"),
    ),
  ]),
  "Undelivered test": declared("Undelivered test", [
    g.contained(g.on(UndeliverableTest, "package", "path"), g.on(TestRoot, "package", "path")),
  ]),
  "Variable declared": declared("Variable declared", [
    g.contained(
      g.on(ForeignPrefixedRead, "package", "path", "member", "itemPackage", "document"),
      g.on(TestMember, "package", "path", "start", "itemPackage", "document"),
    ),
    g.contained(
      g.on(ForeignPrefixedRead, "itemPackage", "document", "identifier"),
      g.on(DeclarationName, "package", "path", "identifier"),
    ),
  ]),
} as const;

/**
 * Every law of this module, in one list.
 */
export const testLaws = Object.values(testLawsByName).flat();
