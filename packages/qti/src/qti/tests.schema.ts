import * as g from "@bjornpagen/grizzle/schema"
import { maxFloat8 } from "#qti/qti/limits.schema.ts"
import { declared } from "#qti/qti/law-entries.schema.ts"
import { EntryPath, PackageName, QtiIdentifier, boundedText } from "#qti/qti/limits.schema.ts"
import { DeclarationName } from "#qti/qti/declarations.schema.ts"
import { Document, PackageUnit } from "#qti/qti/package.schema.ts"
import { DocumentReference } from "#qti/qti/references.schema.ts"
import { AdaptiveRefRole, Chars, CharsPattern, DocumentRoot, ItemTraitKind, NavigationMode, natural, ReferenceAttribute, ReferenceKind, SessionSetting, SubmissionMode, ScopeKind, UndeliveredRule } from "#qti/qti/rosters.schema.ts"

/**
 * Each test document's root, by the document: the root element's position, `start`, its
 * `identifier`, `test`, which is its document's, and its count of parts, `parts`, at least one
 * (QTI 3.0.1 §5.98), so its last part is the one of ordinal `parts - 1`. Every test document has
 * one, and only a test's.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const TestRoot = g.relationUnder(
    PackageUnit,
    "TestRoot",
    {
      package: PackageName,
      parts: natural,
      path: EntryPath,
      root: DocumentRoot.only(["test"]),
      start: natural,
      test: QtiIdentifier,
    },
    (r) => [r.package, r.path],
  );

/**
 * Each scope-owning element of a document, by its position, with its one role: an item's root, a
 * test, a part, a section or a member. Time limits, session controls and rubric blocks name a
 * scope here, each by one plain containment.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const Scope = g.relationUnder(
    PackageUnit,
    "Scope",
    { package: PackageName, path: EntryPath, scopeKind: ScopeKind.one, start: natural },
    (r) => [r.package, r.path, r.start],
  );

/**
 * Each identifier a test's parts, sections and members are named by, with the element that holds
 * it: one key over all three, so no two of them share one (QTI 3.0.1, `qti-assessment-section`'s
 * and `qti-assessment-item-ref`'s identifier: "must be unique within the test and must not be the
 * identifier of any testPart"). Each part, section and member is contained here by its
 * identifier, role and position.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const TestIdentifier = g.relationUnder(
    PackageUnit,
    "TestIdentifier",
    {
      identifier: QtiIdentifier,
      package: PackageName,
      path: EntryPath,
      scopeKind: ScopeKind.only(["part", "section", "member"]),
      start: natural,
    },
    (r) => [r.package, r.path, r.identifier],
  );

/**
 * Each test part, by its position (QTI 3.0.1 §5.159): its `identifier`, `part`, its `ordinal` among
 * the test's parts from 0 in document order with no gap, below `parts`, its test's count of parts
 * restated from its `TestRoot`, and its two modes, both required.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const TestPart = g.relationUnder(
    PackageUnit,
    "TestPart",
    {
      navigation: NavigationMode.one,
      ordinal: natural,
      package: PackageName,
      part: QtiIdentifier,
      parts: natural,
      path: EntryPath,
      scopeKind: ScopeKind.only(["part"]),
      start: natural,
      submission: SubmissionMode.one,
    },
    (r) => [r.package, r.path, r.start],
  );

/**
 * Each titled test part's `title`. An untitled part has no row.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const TestPartTitle = g.relationUnder(
    PackageUnit,
    "TestPartTitle",
    {
      package: PackageName,
      path: EntryPath,
      start: natural,
      title: boundedText(512, (bytes) => g.str.matchingWithin(CharsPattern, bytes)),
    },
    (r) => [r.package, r.path, r.start],
  );

/**
 * Each section of a test, by its position: the position of the part that holds it, its
 * `identifier`, unique in the test, and its ordinal among its parent's sections.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const Section = g.relationUnder(
    PackageUnit,
    "Section",
    {
      identifier: QtiIdentifier,
      ordinal: natural,
      package: PackageName,
      part: natural,
      path: EntryPath,
      scopeKind: ScopeKind.only(["section"]),
      start: natural,
    },
    (r) => [r.package, r.path, r.start],
  );

/**
 * Each section nested in another, by the nested section's position: its parent section's
 * position, before its own, so nesting is acyclic by construction.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const Subsection = g.relationUnder(
    PackageUnit,
    "Subsection",
    { package: PackageName, parent: natural, path: EntryPath, section: natural },
    (r) => [r.package, r.path, r.section],
  );

/**
 * Each section whose ordering shuffles (QTI 3.0.1 §5.98.1).
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const SectionShuffle = g.relationUnder(PackageUnit, "SectionShuffle", { package: PackageName, path: EntryPath, section: natural }, (r) => [r.package, r.path, r.section]);

/**
 * Each member of a test, an item reference that names an item document, by the reference's
 * position: the reference's `identifier`, `item`; the item's package, `itemPackage`, the test's own
 * for a reference into its package and another for a `qti-package:` reference (spec reading
 * `package-item-ref`); the item document's path, `document`; the part and section that hold it; and
 * `k`, its place in delivery order from 0 in document order with no gap. A TimeBack test's external
 * references have no rows: QTI-service delivers those tests.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const TestMember = g.relationUnder(
    PackageUnit,
    "TestMember",
    {
      document: EntryPath,
      item: QtiIdentifier,
      itemPackage: PackageName,
      k: natural,
      kind: ReferenceKind.only(["itemRef"]),
      name: ReferenceAttribute.one,
      package: PackageName,
      part: natural,
      path: EntryPath,
      root: DocumentRoot.only(["item"]),
      scopeKind: ScopeKind.only(["member"]),
      section: natural,
      start: natural,
    },
    (r) => [r.package, r.path, r.start],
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
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const ForeignPrefixedRead = g.relationUnder(
    PackageUnit,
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
    (r) => [r.package, r.path, r.start, r.member, r.identifier],
  );

/**
 * Each section that holds a test member, at any depth, by the member's position and the section's,
 * with the section's `identifier`: what a `section-identifier` filter matches ("Items in
 * sub-sections are included in this definition", QTI 3.0.1 §7.27.1).
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const ItemRefSection = g.relationUnder(
    PackageUnit,
    "ItemRefSection",
    {
      identifier: QtiIdentifier,
      package: PackageName,
      path: EntryPath,
      section: natural,
      start: natural,
    },
    (r) => [r.package, r.path, r.start, r.section],
  );

/**
 * Each trait of the item a test member names, by the member's position: written at the test's
 * publish from the item's own facts, so delivery's cross-document rules read the test's package
 * alone.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const ItemRefTrait = g.relationUnder(
    PackageUnit,
    "ItemRefTrait",
    { package: PackageName, path: EntryPath, start: natural, trait: ItemTraitKind.one },
    (r) => [r.package, r.path, r.start, r.trait],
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
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const AdaptiveSection = g.relationUnder(
    PackageUnit,
    "AdaptiveSection",
    {
      engine: Chars,
      identifier: QtiIdentifier,
      package: PackageName,
      part: natural,
      path: EntryPath,
      section: natural,
    },
    (r) => [r.package, r.path, r.section],
  );

/**
 * Each reference of an adaptive section by its role (its settings, usage data or metadata), with
 * its href as written.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const AdaptiveRef = g.relationUnder(
    PackageUnit,
    "AdaptiveRef",
    {
      href: boundedText(adaptiveHrefBytes, (bytes) => g.str.matchingWithin(CharsPattern, bytes)),
      package: PackageName,
      path: EntryPath,
      role: AdaptiveRefRole.one,
      section: natural,
    },
    (r) => [r.package, r.path, r.section, r.role],
  );

/**
 * Each reference of an adaptive section that resolves to an entry of its package, the entry's path.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const AdaptiveRefTarget = g.relationUnder(
    PackageUnit,
    "AdaptiveRefTarget",
    {
      package: PackageName,
      path: EntryPath,
      role: AdaptiveRefRole.one,
      section: natural,
      target: EntryPath,
    },
    (r) => [r.package, r.path, r.section, r.role],
  );

/**
 * Each member of an adaptive section's pool, by the member's position, restating its member's
 * item, the item's package and document.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const AdaptivePoolItem = g.relationUnder(
    PackageUnit,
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
    (r) => [r.package, r.path, r.start],
  );

/**
 * A scope's `max-time` in seconds (QTI 3.0.1 §5.141), finite and not negative.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const MaxTime = g.relationUnder(
    PackageUnit,
    "MaxTime",
    { package: PackageName, path: EntryPath, scope: natural, seconds: g.float8 },
    (r) => [r.package, r.path, r.scope],
  );

/**
 * A scope's `min-time` in seconds (QTI 3.0.1 §5.141), finite and not negative.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const MinTime = g.relationUnder(
    PackageUnit,
    "MinTime",
    { package: PackageName, path: EntryPath, scope: natural, seconds: g.float8 },
    (r) => [r.package, r.path, r.scope],
  );

/**
 * A scope's item session control's `max-attempts` where it writes a limit (QTI 3.0.1 §5.80), at
 * least 1. A scope that writes `0`, unlimited, is an {@link UnlimitedAttempts} row instead; one that
 * writes none has neither, and its members take the nearest enclosing scope's, or QTI's default of 1.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const MaxAttempts = g.relationUnder(
    PackageUnit,
    "MaxAttempts",
    { attempts: g.int4, package: PackageName, path: EntryPath, scope: natural },
    (r) => [r.package, r.path, r.scope],
  );

/**
 * Each scope whose item session control writes `max-attempts="0"`: its attempts are unlimited
 * (QTI 3.0.1 §5.80). Disjoint from {@link MaxAttempts}, which the extractor holds: a control writes
 * one value.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const UnlimitedAttempts = g.relationUnder(PackageUnit, "UnlimitedAttempts", { package: PackageName, path: EntryPath, scope: natural }, (r) => [r.package, r.path, r.scope]);

/**
 * Each scope whose time limits allow a late submission (QTI 3.0.1 §5.141).
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const LateSubmission = g.relationUnder(PackageUnit, "LateSubmission", { package: PackageName, path: EntryPath, scope: natural }, (r) => [r.package, r.path, r.scope]);

/**
 * Each boolean setting a scope's item session control writes, with its value (QTI 3.0.1 §5.80).
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const SessionControl = g.relationUnder(
    PackageUnit,
    "SessionControl",
    {
      package: PackageName,
      path: EntryPath,
      scope: natural,
      setting: SessionSetting.one,
      value: g.bool,
    },
    (r) => [r.package, r.path, r.scope, r.setting],
  );

/**
 * Each test-local rule a test breaks, where the runtime does not deliver it: a sparse row, so a
 * delivered test is one negation probe.
 *
 * On its package's clock ({@link PackageUnit}, written once): a package's name is the SHA-256 of
 * all its rows (`PackageName`, `#qti/qti/limits.schema.ts`, Bjorn, 11 Dec), so this fact never
 * changes after its package is written, and changed content is a new package under a new name.
 */
export const UndeliverableTest = g.relationUnder(
    PackageUnit,
    "UndeliverableTest",
    { package: PackageName, path: EntryPath, rule: UndeliveredRule.one },
    (r) => [r.package, r.path, r.rule],
  );

/**
 * The relations of this module, by name.
 */
export const testRelations = {
  AdaptivePoolItem,
  AdaptiveRef,
  AdaptiveRefTarget,
  AdaptiveSection,
  ForeignPrefixedRead,
  ItemRefSection,
  ItemRefTrait,
  LateSubmission,
  MaxAttempts,
  MaxTime,
  MinTime,
  Scope,
  Section,
  SectionShuffle,
  SessionControl,
  Subsection,
  TestIdentifier,
  TestMember,
  TestPart,
  TestPartTitle,
  TestRoot,
  UndeliverableTest,
  UnlimitedAttempts,
} as const;

/**
 * Every law of this module.
 */
export const testLawsByName = {
  "Test facts": declared("Test facts", [
    g.inclusion(
      "TestRoot_package_path_test_root_in_Document", g.hidden, g.on(TestRoot, (x) => [x.package, x.path, x.test, x.root]),
      g.on(Document, (x) => [x.package, x.path, x.identifier, x.root]),
    ),
    g.inclusion(
      "Document_where_package_path_in_TestRoot_package_path", g.hidden, g.on(
        g.select(Document, (d) => g.eq(d.root, DocumentRoot.value.test)), (x) => [x.package, x.path]),
      g.on(TestRoot, (x) => [x.package, x.path]),
    ),
    g.inclusion("Scope_package_path_in_Document_package_path", g.hidden, g.on(Scope, (x) => [x.package, x.path]), g.on(Document, (x) => [x.package, x.path])),
    g.inclusion(
      "TestPart_package_path_start_scopeKind_in_Scope", g.hidden, g.on(TestPart, (x) => [x.package, x.path, x.start, x.scopeKind]),
      g.on(Scope, (x) => [x.package, x.path, x.start, x.scopeKind]),
    ),
    g.key("TestPart_package_path_ordinal_key", g.hidden, g.on(TestPart, (x) => [x.package, x.path, x.ordinal])),
    g.key("TestPart_package_path_part_key", g.hidden, g.on(TestPart, (x) => [x.package, x.path, x.part])),
    g.inclusion(
      "TestPart_where_package_path_pred_ordinal_in_TestPart", g.hidden, g.on(
        g.select(TestPart, (p) => g.gt(p.ordinal, 0n)), (x) => [x.package, x.path, g.pred(x.ordinal)]),
      g.on(TestPart, (x) => [x.package, x.path, x.ordinal]),
    ),
    g.inclusion(
      "TestPartTitle_package_path_start_in_TestPart_package_path_start", g.hidden, g.on(TestPartTitle, (x) => [x.package, x.path, x.start]),
      g.on(TestPart, (x) => [x.package, x.path, x.start]),
    ),
    g.inclusion(
      "TestRoot_package_path_pred_parts_in_TestPart", g.hidden, g.on(TestRoot, (x) => [x.package, x.path, g.pred(x.parts)]),
      g.on(TestPart, (x) => [x.package, x.path, x.ordinal]),
    ),
    g.tupleConstraint("Test_parts_counted", g.hidden, TestRoot, (t) => g.ge(t.parts, 1n)),
    g.inclusion("TestIdentifier_package_path_in_TestRoot_package_path", g.hidden, g.on(TestIdentifier, (x) => [x.package, x.path]), g.on(TestRoot, (x) => [x.package, x.path])),
    g.inclusion(
      "TestPart_in_TestIdentifier", g.hidden, g.on(TestPart, (x) => [x.package, x.path, x.part, x.scopeKind, x.start]),
      g.on(TestIdentifier, (x) => [x.package, x.path, x.identifier, x.scopeKind, x.start]),
    ),
    g.inclusion(
      "Section_in_TestIdentifier", g.hidden, g.on(Section, (x) => [x.package, x.path, x.identifier, x.scopeKind, x.start]),
      g.on(TestIdentifier, (x) => [x.package, x.path, x.identifier, x.scopeKind, x.start]),
    ),
    g.inclusion(
      "TestMember_in_TestIdentifier", g.hidden, g.on(TestMember, (x) => [x.package, x.path, x.item, x.scopeKind, x.start]),
      g.on(TestIdentifier, (x) => [x.package, x.path, x.identifier, x.scopeKind, x.start]),
    ),
    g.inclusion(
      "TestPart_package_path_parts_in_TestRoot", g.hidden, g.on(TestPart, (x) => [x.package, x.path, x.parts]),
      g.on(TestRoot, (x) => [x.package, x.path, x.parts]),
    ),
    g.tupleConstraint("Part_ordinal_below_parts", g.hidden, TestPart, (p) => g.lt(p.ordinal, p.parts)),
    g.inclusion(
      "Section_package_path_start_scopeKind_in_Scope", g.hidden, g.on(Section, (x) => [x.package, x.path, x.start, x.scopeKind]),
      g.on(Scope, (x) => [x.package, x.path, x.start, x.scopeKind]),
    ),
    g.inclusion(
      "Section_package_path_part_in_TestPart_package_path_start", g.hidden, g.on(Section, (x) => [x.package, x.path, x.part]),
      g.on(TestPart, (x) => [x.package, x.path, x.start]),
    ),
    g.key("Section_package_path_identifier_key", g.hidden, g.on(Section, (x) => [x.package, x.path, x.identifier])),
    g.inclusion(
      "Subsection_package_path_section_in_Section_package_path_start", g.hidden, g.on(Subsection, (x) => [x.package, x.path, x.section]),
      g.on(Section, (x) => [x.package, x.path, x.start]),
    ),
    g.inclusion(
      "Subsection_package_path_parent_in_Section_package_path_start", g.hidden, g.on(Subsection, (x) => [x.package, x.path, x.parent]),
      g.on(Section, (x) => [x.package, x.path, x.start]),
    ),
    g.tupleConstraint("Subsection_after_parent", g.hidden, Subsection, (s) => g.lt(s.parent, s.section)),
    g.inclusion(
      "SectionShuffle_package_path_section_in_Section", g.hidden, g.on(SectionShuffle, (x) => [x.package, x.path, x.section]),
      g.on(Section, (x) => [x.package, x.path, x.start]),
    ),
    g.inclusion(
      "TestMember_in_DocumentReference", g.hidden, g.on(TestMember, (x) => [x.package, x.path, x.start, x.name, x.kind]),
      g.on(DocumentReference, (x) => [x.package, x.path, x.start, x.name, x.kind]),
    ),
    g.inclusion(
      "TestMember_itemPackage_document_root_in_Document", g.hidden, g.on(TestMember, (x) => [x.itemPackage, x.document, x.root]),
      g.on(Document, (x) => [x.package, x.path, x.root]),
    ),
    g.inclusion(
      "TestMember_package_path_start_scopeKind_in_Scope", g.hidden, g.on(TestMember, (x) => [x.package, x.path, x.start, x.scopeKind]),
      g.on(Scope, (x) => [x.package, x.path, x.start, x.scopeKind]),
    ),
    g.inclusion(
      "TestMember_package_path_section_part_in_Section", g.hidden, g.on(TestMember, (x) => [x.package, x.path, x.section, x.part]),
      g.on(Section, (x) => [x.package, x.path, x.start, x.part]),
    ),
    g.key("TestMember_package_path_k_key", g.hidden, g.on(TestMember, (x) => [x.package, x.path, x.k])),
    g.key("TestMember_package_path_item_key", g.hidden, g.on(TestMember, (x) => [x.package, x.path, x.item])),
    g.inclusion(
      "TestMember_where_package_path_pred_k_in_TestMember", g.hidden, g.on(
        g.select(TestMember, (m) => g.gt(m.k, 0n)), (x) => [x.package, x.path, g.pred(x.k)]),
      g.on(TestMember, (x) => [x.package, x.path, x.k]),
    ),
    g.inclusion(
      "ItemRefSection_package_path_start_in_TestMember", g.hidden, g.on(ItemRefSection, (x) => [x.package, x.path, x.start]),
      g.on(TestMember, (x) => [x.package, x.path, x.start]),
    ),
    g.inclusion(
      "ItemRefSection_in_Section", g.hidden, g.on(ItemRefSection, (x) => [x.package, x.path, x.section, x.identifier]),
      g.on(Section, (x) => [x.package, x.path, x.start, x.identifier]),
    ),
    g.inclusion(
      "ItemRefTrait_package_path_start_in_TestMember", g.hidden, g.on(ItemRefTrait, (x) => [x.package, x.path, x.start]),
      g.on(TestMember, (x) => [x.package, x.path, x.start]),
    ),
    g.inclusion(
      "AdaptiveSection_in_Section", g.hidden, g.on(AdaptiveSection, (x) => [x.package, x.path, x.section, x.identifier, x.part]),
      g.on(Section, (x) => [x.package, x.path, x.start, x.identifier, x.part]),
    ),
    g.inclusion(
      "AdaptiveRef_package_path_section_in_AdaptiveSection", g.hidden, g.on(AdaptiveRef, (x) => [x.package, x.path, x.section]),
      g.on(AdaptiveSection, (x) => [x.package, x.path, x.section]),
    ),
    g.inclusion(
      "AdaptiveRefTarget_package_path_section_role_in_AdaptiveRef", g.hidden, g.on(AdaptiveRefTarget, (x) => [x.package, x.path, x.section, x.role]),
      g.on(AdaptiveRef, (x) => [x.package, x.path, x.section, x.role]),
    ),
    g.inclusion(
      "AdaptivePoolItem_package_path_section_in_AdaptiveSection", g.hidden, g.on(AdaptivePoolItem, (x) => [x.package, x.path, x.section]),
      g.on(AdaptiveSection, (x) => [x.package, x.path, x.section]),
    ),
    g.inclusion(
      "AdaptivePoolItem_in_TestMember", g.hidden, g.on(
        AdaptivePoolItem, (x) => [x.package, x.path, x.start, x.section, x.item, x.itemPackage, x.document]),
      g.on(TestMember, (x) => [x.package, x.path, x.start, x.section, x.item, x.itemPackage, x.document]),
    ),
    g.inclusion("MaxTime_package_path_scope_in_Scope_package_path_start", g.hidden, g.on(MaxTime, (x) => [x.package, x.path, x.scope]), g.on(Scope, (x) => [x.package, x.path, x.start])),
    g.tupleConstraint("Max_time_finite", g.hidden, MaxTime, (t) =>
      g.and(g.ge(t.seconds, g.float8.of("0.0")), g.le(t.seconds, g.float8.of(maxFloat8))),
    ),
    g.inclusion("MinTime_package_path_scope_in_Scope_package_path_start", g.hidden, g.on(MinTime, (x) => [x.package, x.path, x.scope]), g.on(Scope, (x) => [x.package, x.path, x.start])),
    g.tupleConstraint("Min_time_finite", g.hidden, MinTime, (t) =>
      g.and(g.ge(t.seconds, g.float8.of("0.0")), g.le(t.seconds, g.float8.of(maxFloat8))),
    ),
    g.inclusion(
      "MaxAttempts_package_path_scope_in_Scope_package_path_start", g.hidden, g.on(MaxAttempts, (x) => [x.package, x.path, x.scope]),
      g.on(Scope, (x) => [x.package, x.path, x.start]),
    ),
    g.tupleConstraint("Max_attempts_counted", g.hidden, MaxAttempts, (a) => g.ge(a.attempts, 1n)),
    g.inclusion(
      "UnlimitedAttempts_package_path_scope_in_Scope", g.hidden, g.on(UnlimitedAttempts, (x) => [x.package, x.path, x.scope]),
      g.on(Scope, (x) => [x.package, x.path, x.start]),
    ),
    g.inclusion(
      "LateSubmission_package_path_scope_in_Scope_package_path_start", g.hidden, g.on(LateSubmission, (x) => [x.package, x.path, x.scope]),
      g.on(Scope, (x) => [x.package, x.path, x.start]),
    ),
    g.inclusion(
      "SessionControl_package_path_scope_in_Scope_package_path_start", g.hidden, g.on(SessionControl, (x) => [x.package, x.path, x.scope]),
      g.on(Scope, (x) => [x.package, x.path, x.start]),
    ),
  ]),
  "Undelivered test": declared("Undelivered test", [
    g.inclusion("UndeliverableTest_package_path_in_TestRoot_package_path", g.hidden, g.on(UndeliverableTest, (x) => [x.package, x.path]), g.on(TestRoot, (x) => [x.package, x.path])),
  ]),
  "Variable declared": declared("Variable declared", [
    g.inclusion(
      "ForeignPrefixedRead_in_TestMember", g.hidden, g.on(ForeignPrefixedRead, (x) => [x.package, x.path, x.member, x.itemPackage, x.document]),
      g.on(TestMember, (x) => [x.package, x.path, x.start, x.itemPackage, x.document]),
    ),
    g.inclusion(
      "ForeignPrefixedRead_in_DeclarationName", g.hidden, g.on(ForeignPrefixedRead, (x) => [x.itemPackage, x.document, x.identifier]),
      g.on(DeclarationName, (x) => [x.package, x.path, x.identifier]),
    ),
  ]),
} as const;
