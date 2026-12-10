/**
 * The test and bank overlays' rules over their node and their attribute (`#pantry/qti/tests.ts`),
 * and the views of a test's structure every reader of a test reads (information model §2.8, §4.4,
 * §5.6, §5.159 and §7.40).
 *
 * A {@link Named} row is an element's collapsed identifier, derived from its attribute's `value`,
 * and a `StimulusRef` row holds its own, which no row copies (C18); their laws read the element's
 * kind and its parent's kind, which only `Node` holds, and its document's type, which only
 * `Document` holds.
 *
 * **A test is its document, assembled.** A test document (`imsqti_test_xmlv3p0`) is its root
 * `qti-assessment-test` and everything under it, the head of its own assembly, which its section
 * refs and its sections' includes extend (reading `inclusion-cycles`); the laws read that assembled
 * test. Each view below reads the test document itself, `(package, path)`, which is the whole of a
 * test that places nothing ({@link DeliverableTest} names those), and nothing is copied: the test's
 * identity ({@link TestRoot}), its item refs in document order, each with the item it names, in
 * the test's package or another (`ItemRefTarget`, stored) ({@link TestMember}), its parts' modes
 * ({@link TestPart}), its scopes' time limits ({@link MaxTime}, {@link MinTime},
 * {@link LateSubmission}) and item session control ({@link SessionControl}, {@link MaxAttempts}),
 * its sections' selection and ordering ({@link SectionSelection}, {@link SectionReplacement},
 * {@link SectionShuffle}). A scope is the element a `qti-time-limits` or a
 * `qti-item-session-control` stands in, by its place: the test root, a test part, a section or an
 * item ref.
 *
 * The laws over a test's structure, each cited to the information model where it is defined:
 * "Structure identifier" (§4.2.1, §5.159.1), "Item ref identifier" (§4.1.1), "Selection bound"
 * (§5.129.1), "Selection required" (§4.2.2, §5.6.2), "Branch target" and "Branch forward" (§5.23,
 * §5.98), "Section identifier target" (§7.27.1, §7.28.1, §7.39.1), "Weighted base" (§7.39.5),
 * "Weight key" (§7.50.1), "Variable mapping source" and "Variable mapping target" (§7.48), and
 * "Template default target" (§5.152.1).
 */
import * as g from "@bjornpagen/grizzle";
import { booleanFalse, booleanTrue } from "#pantry/grammar/domains.ts";
import { fallbackKind } from "#pantry/grammar/include.ts";
import { natural } from "#pantry/grammar/install.ts";
import { Attribute } from "#pantry/qti/attributes.ts";
import { QtiBase } from "#pantry/qti/base.ts";
import { Document } from "#pantry/qti/chardata.ts";
import { EntryPath, identifierBytes, keyedIdentifier, PackageName } from "#pantry/qti/limits.ts";
import { itemSessionVariables } from "#pantry/qti/declarations.ts";
import {
  attributeValues,
  declarationNameRows,
  declarationBaseTypes,
  NamedDeclaration,
  QtiViews,
  typedDeclarationNameRows,
} from "#pantry/qti/names.ts";
import { Node } from "#pantry/qti/node.ts";
import { itemModes } from "#pantry/qti/overlay-queries/bindings.ts";
import { PackageItemRef, ReferencePath } from "#pantry/qti/package.ts";
import { parses, sitePaths, sites, xpointers } from "#pantry/qti/overlay-queries/sites.ts";
import { Named, namedRows, StimulusRef } from "#pantry/qti/overlay-queries/structure-names.ts";
import {
  AdaptiveRefRole,
  AdaptiveRefusalCause,
  Inclusion,
  Instance,
  ItemRefDocument,
  ItemRefHref,
  ItemRefTarget,
  ItemRefTrait,
  ItemTraitKind,
  itemTraitKinds,
  NavigationModeLexical,
  SiteTarget,
  SubmissionModeLexical,
  UnplacedCause,
} from "#pantry/qti/tests.ts";
import {
  adaptiveEngineRefKind,
  adaptiveSelectionKind,
  adaptiveSettingsRefKind,
  branchRuleKind,
  exits,
  includeKind,
  itemKind,
  itemRefKind,
  mappingKind,
  metadataRefKind,
  namedKinds,
  orderingKind,
  partKind,
  qtiMetadataRootKind,
  sectionKind,
  sectionParts,
  sectionRefKind,
  selectionKind,
  sessionControlKind,
  templateDefaultKind,
  testKind,
  timeLimitsKind,
  usageDataRootKind,
  usagedataRefKind,
  weightKind,
} from "#pantry/vocab/terms/tests.ts";
import { declared } from "#pantry/qti/law-entries.ts";

/**
 * Each name beside its element's kind, its parent and its pre-order interval `[start, end)`, by
 * the element's place: what every law over a test's or a bank's structure reads of a named
 * element.
 */
export const structureNodeRows = g.query(QtiBase).rule((r) => {
  const { identifier, package: pkg, path, start } = g.v(namedRows, "named");
  const { end, kind, parent } = g.v(Node, "node");

  return r
    .match(namedRows, { identifier, package: pkg, path, start })
    .match(Node, { end, kind, package: pkg, parent, path, start })
    .find({ end, identifier, kind, package: pkg, parent, path, start });
});

/**
 * {@link structureNodeRows} as a relation of `Qti`.
 */
const StructureNode = g.derived("StructureNode", structureNodeRows);

/**
 * The `identifier` of each test's root, by its place: the attribute's `value`, collapsed.
 */
const testRootIdentifiers = attributeValues("identifier", [testKind]);

/**
 * Each test, by its document: the root's place, `start`, and the test's identifier, `test`, its
 * root's `identifier` collapsed (information model §4.4.1). The grammar admits a test only as its
 * document's root, so a document holds at most one. A test is its document, `(package, path)`: two
 * tests of one package may share an identifier, which QTI makes unique nowhere (SV-KEY-01). A test
 * whose root writes no `identifier` has none, and AL3 refuses it.
 */
const testRootRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start, value: test } = g.v(testRootIdentifiers, "root");

  return r
    .match(testRootIdentifiers, { package: pkg, path, start, value: test })
    .match(Node, { kind: testKind, package: pkg, parentKind: "document", path, start })
    .find({
      package: pkg,
      path,
      start,
      test: keyedIdentifier(test),
    });
});

/**
 * Each variable mapping's `source-identifier`, by its place.
 */
const mappingSources = attributeValues("source-identifier", [mappingKind]);

/**
 * Each variable mapping's `target-identifier`, by its place.
 */
const mappingTargets = attributeValues("target-identifier", [mappingKind]);

/**
 * Each template default's `template-identifier`, by its place.
 */
const templateDefaultTargets = attributeValues("template-identifier", [templateDefaultKind]);

/**
 * Each branch rule's `target`, by the rule's place, with its value.
 */
const branchTargets = attributeValues("target", [branchRuleKind]);

/**
 * Each item ref's `category`, by its place, with its value.
 */
const categoryValues = attributeValues("category", [itemRefKind]);

/**
 * The UTF-8 bytes of each identifier a test document writes that a test view keys, by its element's
 * place: a test's `identifier`, the text {@link testRootRows} keys, each token of an item ref's
 * `category`, the text {@link ItemRefCategory} keys, each variable mapping's `target-identifier`,
 * the name an item ref's tables and readings key an item variable by ({@link VariableMapping},
 * `ItemRefTable`, `PrefixedMapResponse`, `#pantry/qti/overlay-queries/readings.ts`), and its
 * `source-identifier`, and each template default's `template-identifier`, the names its laws seek
 * in the item's declarations by, the item's package another for a `qti-package:` item ref, and each
 * branch rule's `target`, the name a placed rule keys the element it jumps to by ({@link
 * BranchResolution}), each a `QtiIdentifier` under grizzle's byte guard, which "Key text bound"
 * holds within `identifierBytes`. It holds each text's length, the one fact its law reads, never
 * the text, so no key holds a text of no byte bound: a `category`'s tokens of one length are one
 * row.
 */
const TestIdentifierBytes = g.derived(
  "TestIdentifierBytes",
  g
    .query(QtiBase)
    .rule((r) => {
      const { package: pkg, path, start, value } = g.v(testRootIdentifiers, "root");

      return r
        .match(testRootIdentifiers, { package: pkg, path, start, value })
        .find({ bytes: g.Text.octetLength(value), package: pkg, path, start });
    })
    .rule((r) => {
      const { package: pkg, path, start, value } = g.v(categoryValues, "categories");
      const { token } = g.v(r.tokens(value), "category");

      return r
        .match(categoryValues, { package: pkg, path, start, value })
        .match(r.tokens(value), { token })
        .find({ bytes: g.Text.octetLength(token), package: pkg, path, start });
    })
    .rule((r) => {
      const { package: pkg, path, start, value } = g.v(mappingTargets, "target");

      return r
        .match(mappingTargets, { package: pkg, path, start, value })
        .find({ bytes: g.Text.octetLength(value), package: pkg, path, start });
    })
    .rule((r) => {
      const { package: pkg, path, start, value } = g.v(mappingSources, "source");

      return r
        .match(mappingSources, { package: pkg, path, start, value })
        .find({ bytes: g.Text.octetLength(value), package: pkg, path, start });
    })
    .rule((r) => {
      const { package: pkg, path, start, value } = g.v(templateDefaultTargets, "template");

      return r
        .match(templateDefaultTargets, { package: pkg, path, start, value })
        .find({ bytes: g.Text.octetLength(value), package: pkg, path, start });
    })
    .rule((r) => {
      const { package: pkg, path, start, value } = g.v(branchTargets, "target");

      return r
        .match(branchTargets, { package: pkg, path, start, value })
        .find({ bytes: g.Text.octetLength(value), package: pkg, path, start });
    }),
);

/**
 * {@link testRootRows} as a relation of `Qti`.
 */
export const TestRoot = g.derived("TestRoot", testRootRows);

/**
 * The item refs that name an item, by the item ref's place, `(package, path, start)`: each with an
 * `ItemRefDocument` (an item document of its own package) or a `PackageItemRef` (one of another
 * package, spec reading `package-item-ref`), its key alone, so its rows are a set whose whole
 * heading is its key. "Item ref target named" holds every `ItemRefTarget` to one of them.
 */
export const NamingItemRef = g.derived(
  "NamingItemRef",
  g
    .query(QtiBase)
    .rule((r) => {
      const { package: pkg, path, start } = g.v(ItemRefDocument, "own");

      return r
        .match(ItemRefDocument, { package: pkg, path, start })
        .find({ package: pkg, path, start });
    })
    .rule((r) => {
      const { package: pkg, path, start } = g.v(PackageItemRef, "other");

      return r
        .match(PackageItemRef, { package: pkg, path, start })
        .find({ package: pkg, path, start });
    }),
);

/**
 * Each item ref that names another package's item, its `PackageItemRef` as written: the side
 * "Foreign item ref resolved" reads, a query, so the law is judged at the COMMIT, after the
 * publish's second stratum writes the `ItemRefTarget` it is held to.
 */
export const PackageItemRefSource = g.derived(
  "PackageItemRefSource",
  g.query(QtiBase).rule((r) => {
    const { itemPackage, itemPath, package: pkg, path, start } = g.v(PackageItemRef, "source");

    return r
      .match(PackageItemRef, { itemPackage, itemPath, package: pkg, path, start })
      .find({ itemPackage, itemPath, package: pkg, path, start });
  }),
);

/**
 * Each item ref that names an item document of its own package, its `ItemRefDocument` as written:
 * the side "Own item ref resolved" reads, a query, for the reason {@link PackageItemRefSource}
 * gives.
 */
export const ItemRefDocumentSource = g.derived(
  "ItemRefDocumentSource",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, start, target } = g.v(ItemRefDocument, "source");

    return r
      .match(ItemRefDocument, { package: pkg, path, start, target })
      .find({ package: pkg, path, start, target });
  }),
);

/**
 * Each item ref of a test document that names an item (`ItemRefTarget`, stored at its package's
 * founding, `#pantry/qti/tests.ts`), by its place: its
 * test, `test` ({@link TestRoot}); its identifier, `item`, which "Item ref identifier" holds equal
 * to the identifier of the item it names (§4.1.1); `itemPackage` and `document`, the package and
 * the path of that item's document, the item's identity (SV-KEY-01: an item is `(package, path)`),
 * which a ledger's item sessions join on, the test's own package or, for an item ref of the scheme
 * `qti-package:`, the package it names (spec reading `package-item-ref`); the section that holds
 * it, `section`, its parent's place; and its test part, `part`, the place of the part whose
 * interval holds it. Its place orders the test: "If no ordering rule is given, assume that the
 * elements are to be ordered in the order in which they are defined" (§5.98), and with no selection
 * rule "all elements are to be selected" (§5.129), so a deliverable test ({@link DeliverableTest})
 * is delivered in `start` order, every member once. An item ref that names an LTI link, or whose
 * href lies outside the package, names no item document and has no row: its test is not
 * deliverable.
 *
 * A test names an item once, so `(package, path, itemPackage, document)` is a key of
 * {@link TestMember} too, which "Item ref identifier" holds: a ref's identifier is its item's ("When
 * an Item is referenced using a 'qti-assesasment-item-ref' the values of the two 'identifier'
 * characteristics MUST be the same", QTI 3.0.1 Table 4.1.1), and no two refs of a test share one
 * ("The identifier of the section or item reference must be unique within the test", Table 4.2.1).
 * So a member's item names it in its test, as the ledger's item sessions read it.
 */
export const testMemberRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, test } = g.v(testRootRows, "test");
  const { identifier: item, parent: section, start } = g.v(structureNodeRows, "ref");
  const { itemPackage, itemPath: document } = g.v(ItemRefTarget, "item");
  const { end: partEnd, start: part } = g.v(Node, "part");

  return r
    .match(testRootRows, { package: pkg, path, test })
    .match(structureNodeRows, {
      identifier: item,
      kind: itemRefKind,
      package: pkg,
      parent: section,
      path,
      start,
    })
    .match(ItemRefTarget, { itemPackage, itemPath: document, package: pkg, path, start })
    .match(Node, { end: partEnd, kind: partKind, package: pkg, path, start: part })
    .where(r.lt(part, start), r.lt(start, partEnd))
    .find({ document, item, itemPackage, package: pkg, part, path, section, start, test });
});

/**
 * {@link testMemberRows} as a relation of `Qti`.
 */
export const TestMember = g.derived("TestMember", testMemberRows);

/**
 * Each item ref of a test beside every section that holds it, at any depth, by the item ref's place
 * and the section's: `section`, the section's place, and `identifier`, its identifier. A
 * `section-identifier` filter reads it: "only variables from items in the qti-assessment-section
 * with matching identifier are matched. Items in sub-sections are included in this definition"
 * (§7.27.1, §7.28.1, §7.39.1).
 */
const itemRefSectionRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start } = g.v(testMemberRows, "member");
  const { end: sectionEnd, identifier, start: section } = g.v(structureNodeRows, "section");

  return r
    .match(testMemberRows, { package: pkg, path, start })
    .match(structureNodeRows, {
      end: sectionEnd,
      identifier,
      kind: sectionKind,
      package: pkg,
      path,
      start: section,
    })
    .where(r.lt(section, start), r.lt(start, sectionEnd))
    .find({ identifier, package: pkg, path, section, start });
});

/**
 * {@link itemRefSectionRows} as a relation of `Qti`.
 */
export const ItemRefSection = g.derived("ItemRefSection", itemRefSectionRows);

/**
 * Each category an item ref is assigned to, by the item ref's place and the category's name: one
 * row per token of its `category`, an `IdentifierListDType`, `xs:list` of identifiers, its value
 * collapsed and split at its spaces (§5.6.6: "Items can optionally be assigned to one or more
 * categories. Categories are used to allow custom sets of item outcomes to be aggregated during
 * outcomes processing"), each a `QtiIdentifier` cast under grizzle's byte guard ("Key text bound"
 * refuses a longer one at import over {@link TestIdentifierBytes}). An item ref that writes none, or
 * an empty one, has no row.
 */
export const ItemRefCategory = g.derived(
  "ItemRefCategory",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, start, value } = g.v(categoryValues, "categories");
    const { token: category } = g.v(r.tokens(value), "category");

    return r
      .match(categoryValues, { package: pkg, path, start, value })
      .match(r.tokens(value), { token: category })
      .find({ category: keyedIdentifier(category), package: pkg, path, start });
  }),
);

/**
 * Each test part's `navigation-mode`, by its place: its `value`, `linear` or `nonlinear` as written
 * (`NavigationModeEnum`, an `xs:string` enumeration, `whiteSpace` preserve).
 */
const navigationModes = attributeValues("navigation-mode", [partKind]);

/**
 * Each test part's `submission-mode`, by its place: its `value`, `individual` or `simultaneous` as
 * written (`SubmissionModeEnum`, an `xs:string` enumeration, `whiteSpace` preserve).
 */
const submissionModes = attributeValues("submission-mode", [partKind]);

/**
 * Each test part of a test, by its place: its test, its identifier, `part`, and the two modes it
 * writes, `navigation` a `NavigationMode` and `submission` a `SubmissionMode`
 * (`#pantry/qti/tests.ts`), each the mode its attribute's value spells (`NavigationModeLexical`,
 * `SubmissionModeLexical`), so a reader binds a mode by its code (§5.159.4: "A testPart in linear
 * mode restricts the candidate to attempt each item in turn. Once the candidate moves on they are
 * not permitted to return"; §5.159.5: "A testPart in individual mode requires the candidate to
 * submit their responses on an item-by-item basis. In simultaneous mode the candidate's responses
 * are all submitted together at the end of the testPart"). Both are required, with no default
 * (`TestPartDType`), so a part that omits one has no row, and AL3 refuses it; a value outside its
 * enumeration is its value domain's to refuse.
 */
const testPartRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, test } = g.v(testRootRows, "test");
  const { identifier: part, start } = g.v(structureNodeRows, "part");
  const { value: navigationValue } = g.v(navigationModes, "navigationValue");
  const { value: submissionValue } = g.v(submissionModes, "submissionValue");
  const { code: navigation } = g.v(NavigationModeLexical, "navigation");
  const { code: submission } = g.v(SubmissionModeLexical, "submission");

  return r
    .match(testRootRows, { package: pkg, path, test })
    .match(structureNodeRows, { identifier: part, kind: partKind, package: pkg, path, start })
    .match(navigationModes, { package: pkg, path, start, value: navigationValue })
    .match(submissionModes, { package: pkg, path, start, value: submissionValue })
    .match(NavigationModeLexical, { code: navigation, lexical: navigationValue })
    .match(SubmissionModeLexical, { code: submission, lexical: submissionValue })
    .find({ navigation, package: pkg, part, path, start, submission, test });
});

/**
 * {@link testPartRows} as a relation of `Qti`.
 */
export const TestPart = g.derived("TestPart", testPartRows);

/**
 * The most UTF-8 bytes of a text PostgreSQL's regex engine reads in a query (grizzle's README,
 * "Text": it "reads at most 268,435,454 bytes of `x`"): an attribute's value is unbounded, so a
 * query that matches it reads it under this guard, and a longer value, which no number's lexical
 * form is in practice, matches no pattern here and is its value domain's to judge.
 */
const regexBytes = 268_435_454;

/**
 * A guarded match's true, as a typed term.
 */
const yes = g.Type.literal(g.bool, true);

/**
 * A guarded match's false, as a typed term.
 */
const no = g.Type.literal(g.bool, false);

/**
 * What a guarded parse of seconds gives where its guard does not hold, which its query's own guard
 * keeps from standing: no row holds it.
 */
const noSeconds = g.Type.literal(g.float8, 0);

/**
 * What a guarded parse of `max-attempts` gives where its guard does not hold; no row holds it.
 */
const noAttempts = g.Type.literal(g.int4, 0);

/**
 * What a guarded parse of `select` gives where its guard does not hold; no row holds it.
 */
const noSelect = g.Type.literal(g.int8, 0n);

/**
 * The seconds one attribute of a `qti-time-limits` gives its scope, the element that holds it:
 * its value, a `NonNegativeDoubleDType` collapsed, read as XML Schema reads an `xs:double` by
 * grizzle's `Text.parseFloat8` (doubleLexicalMap, XML Schema 1.1 Part 2 §3.3.5.2). A value
 * outside the double's lexical space is its value domain's to refuse, and has no row.
 *
 * @param name - The relation's name.
 * @param attribute - `min-time` or `max-time`.
 * @returns The derived relation, by the scope's place.
 */
const limitSeconds = <Name extends string>(
  name: g.RelationName<Name>,
  attribute: "max-time" | "min-time",
) => {
  const values = attributeValues(attribute, [timeLimitsKind]);

  return g.derived(
    name,
    g.query(QtiBase).rule((r) => {
      const { package: pkg, path, start, value } = g.v(values, "limit");
      const { parent: scope } = g.v(Node, "limits");

      return r
        .match(values, { package: pkg, path, start, value })
        .match(Node, { kind: timeLimitsKind, package: pkg, parent: scope, path, start })
        .where(
          g.Logic.when(
            g.Num.within(g.Text.octetLength(value), 0, regexBytes),
            () => g.Logic.cond(g.Text.matches(value, g.float8Text), yes, no),
            no,
          ),
        )
        .find({
          package: pkg,
          path,
          scope,
          seconds: g.Logic.when(
            g.Num.within(g.Text.octetLength(value), 0, regexBytes),
            () =>
              g.Logic.when(
                g.Text.matches(value, g.float8Text),
                (double) => g.Text.parseFloat8(double),
                noSeconds,
              ),
            noSeconds,
          ),
        });
    }),
  );
};

/**
 * Each scope's `max-time`, by the scope's place: "the maximum duration, in seconds, allocated to"
 * the test, part, section or item the scope is (§7.40.2), a non-negative double. A scope that
 * writes none has no row: no maximum.
 */
export const MaxTime = limitSeconds("MaxTime", "max-time");

/**
 * Each scope's `min-time`, by the scope's place: "the minimum duration, in seconds, allocated to"
 * it (§7.40.1), applicable to a section and an item ref "only when linear navigation mode is in
 * effect". A scope that writes none has no row.
 */
export const MinTime = limitSeconds("MinTime", "min-time");

/**
 * Each `qti-time-limits`'s `allow-late-submission`, by its element's place, with its value.
 */
const lateValues = attributeValues("allow-late-submission", [timeLimitsKind]);

/**
 * The scopes whose time limits allow a late submission, by the scope's place: "The
 * allow-late-submission attribute regulates whether a candidate's response that is beyond the
 * max-time should still be accepted" (§7.40.3), an `xs:boolean` whose default is false
 * (`TimeLimitsDType`), so a scope has a row exactly where its time limits write it true (`true` or
 * `1`).
 */
const lateSubmissionRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start, value } = g.v(lateValues, "late");
  const { parent: scope } = g.v(Node, "limits");

  return r
    .match(lateValues, { package: pkg, path, start, value })
    .match(Node, { kind: timeLimitsKind, package: pkg, parent: scope, path, start })
    .where(r.in(value, booleanTrue))
    .find({ package: pkg, path, scope });
});

/**
 * {@link lateSubmissionRows} as a relation of `Qti`.
 */
export const LateSubmission = g.derived("LateSubmission", lateSubmissionRows);

/**
 * The six `xs:boolean` settings of `qti-item-session-control` (§7.19.2 to §7.19.7).
 */
const sessionSettings = [
  "allow-comment",
  "allow-review",
  "allow-skipping",
  "show-feedback",
  "show-solution",
  "validate-responses",
] as const;

/**
 * The boolean settings an item session control writes, by its scope's place and the setting, with
 * the value it writes: `true` where its form is `true` or `1`, `false` where it is `false` or `0`.
 * Only a written setting has a row: "a setting at qti-test-part level affects all items in that
 * part unless the setting is overridden at the qti-assessment-section level or ultimately at the
 * individual qti-assessment-item-ref. The defaults for an qti-Item-session-control are used only in
 * the absence of any applicable constraint" (§7.19), so the setting in force for an item ref is the
 * nearest scope's that writes it, and the XSD's default only where none does (spec reading
 * `item-session-control-resolution`).
 */
const sessionControlRows = g
  .query(QtiBase)
  .rule((r) => {
    const { name: setting, package: pkg, path, start, value } = g.v(Attribute, "setting");
    const { parent: scope } = g.v(Node, "control");

    return r
      .match(Attribute, {
        kind: sessionControlKind,
        name: setting,
        package: pkg,
        path,
        start,
        value,
      })
      .match(Node, { kind: sessionControlKind, package: pkg, parent: scope, path, start })
      .where(r.in(setting, sessionSettings), r.in(value, booleanTrue))
      .find({ package: pkg, path, scope, setting, value: true });
  })
  .rule((r) => {
    const { name: setting, package: pkg, path, start, value } = g.v(Attribute, "setting");
    const { parent: scope } = g.v(Node, "control");

    return r
      .match(Attribute, {
        kind: sessionControlKind,
        name: setting,
        package: pkg,
        path,
        start,
        value,
      })
      .match(Node, { kind: sessionControlKind, package: pkg, parent: scope, path, start })
      .where(r.in(setting, sessionSettings), r.in(value, booleanFalse))
      .find({ package: pkg, path, scope, setting, value: false });
  });

/**
 * {@link sessionControlRows} as a relation of `Qti`.
 */
export const SessionControl = g.derived("SessionControl", sessionControlRows);

/**
 * Each item session control's `max-attempts`, by its element's place, with its value.
 */
const attemptValues = attributeValues("max-attempts", [sessionControlKind]);

/**
 * The `max-attempts` an item session control writes, by its scope's place, an `xs:int` (§7.19.1: "A
 * value of 0 indicates no limit. If it is unspecified it is treated as 1 for non-adaptive items"; a
 * negative value sets no limit either, spec reading `negative-max-attempts`). A scope that writes
 * none has no row.
 */
const maxAttemptsRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start, value } = g.v(attemptValues, "attempts");
  const { parent: scope } = g.v(Node, "control");

  return r
    .match(attemptValues, { package: pkg, path, start, value })
    .match(Node, { kind: sessionControlKind, package: pkg, parent: scope, path, start })
    .where(
      g.Logic.when(
        g.Num.within(g.Text.octetLength(value), 0, regexBytes),
        () => g.Logic.cond(g.Text.matches(value, g.lexicalForm(g.int4)), yes, no),
        no,
      ),
    )
    .find({
      attempts: g.Logic.when(
        g.Num.within(g.Text.octetLength(value), 0, regexBytes),
        () =>
          g.Logic.when(
            g.Text.matches(value, g.lexicalForm(g.int4)),
            (form) => g.Type.cast(form, g.int4),
            noAttempts,
          ),
        noAttempts,
      ),
      package: pkg,
      path,
      scope,
    });
});

/**
 * {@link maxAttemptsRows} as a relation of `Qti`.
 */
export const MaxAttempts = g.derived("MaxAttempts", maxAttemptsRows);

/**
 * Each `qti-selection`'s `select`, by its element's place, with its value.
 */
const selectValues = attributeValues("select", [selectionKind]);

/**
 * Each section's selection, by the section's place: `select`, "The number of child elements to be
 * selected" (§5.129.1), an `xs:int`. A section that writes no selection has no row: "If no
 * selection rules are given it must be assumed that all elements are to be selected" (§5.129).
 */
const sectionSelectionRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start, value } = g.v(selectValues, "select");
  const { parent: section } = g.v(Node, "selection");

  return r
    .match(selectValues, { package: pkg, path, start, value })
    .match(Node, { kind: selectionKind, package: pkg, parent: section, path, start })
    .where(
      g.Logic.when(
        g.Num.within(g.Text.octetLength(value), 0, regexBytes),
        () => g.Logic.cond(g.Text.matches(value, g.lexicalForm(g.int8)), yes, no),
        no,
      ),
    )
    .find({
      package: pkg,
      path,
      section,
      select: g.Logic.when(
        g.Num.within(g.Text.octetLength(value), 0, regexBytes),
        () =>
          g.Logic.when(
            g.Text.matches(value, g.lexicalForm(g.int8)),
            (form) => g.Type.cast(form, g.int8),
            noSelect,
          ),
        noSelect,
      ),
    });
});

/**
 * {@link sectionSelectionRows} as a relation of `Qti`.
 */
export const SectionSelection = g.derived("SectionSelection", sectionSelectionRows);

/**
 * The selections that write `with-replacement` true, by their element's place.
 */
const replacementValues = attributeValues("with-replacement", [selectionKind]);

/**
 * The sections whose selection draws with replacement, by the section's place: "By setting
 * 'with-replacement' to 'true' each element becomes eligible for selection multiple times"
 * (§5.129.2), an `xs:boolean` whose default is false.
 */
const sectionReplacementRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start, value } = g.v(replacementValues, "replacement");
  const { parent: section } = g.v(Node, "selection");

  return r
    .match(replacementValues, { package: pkg, path, start, value })
    .match(Node, { kind: selectionKind, package: pkg, parent: section, path, start })
    .where(r.in(value, booleanTrue))
    .find({ package: pkg, path, section });
});

/**
 * {@link sectionReplacementRows} as a relation of `Qti`.
 */
export const SectionReplacement = g.derived("SectionReplacement", sectionReplacementRows);

/**
 * The orderings that write `shuffle` true, by their element's place.
 */
const shuffleValues = attributeValues("shuffle", [orderingKind]);

/**
 * The sections whose ordering shuffles, by the section's place: "If 'true' causes the order of the
 * child elements to be randomized" (§5.98.1), an `xs:boolean` whose default is false, so a section
 * that writes no ordering, or one that does not shuffle, keeps its children in the order they are
 * defined.
 */
const sectionShuffleRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start, value } = g.v(shuffleValues, "shuffle");
  const { parent: section } = g.v(Node, "ordering");

  return r
    .match(shuffleValues, { package: pkg, path, start, value })
    .match(Node, { kind: orderingKind, package: pkg, parent: section, path, start })
    .where(r.in(value, booleanTrue))
    .find({ package: pkg, path, section });
});

/**
 * {@link sectionShuffleRows} as a relation of `Qti`.
 */
export const SectionShuffle = g.derived("SectionShuffle", sectionShuffleRows);

/**
 * The parts of each section, by the part's place, with the section's: each child whose kind is a
 * section part (§4.2.15), an item ref, a section, a section ref or an include standing for one.
 */
const sectionPartNodes = g.query(QtiBase).rule((r) => {
  const { kind, package: pkg, parent: section, path, start } = g.v(Node, "part");

  return r
    .match(Node, { kind, package: pkg, parent: section, parentKind: sectionKind, path, start })
    .where(r.in(kind, sectionParts))
    .find({ package: pkg, path, section, start });
});

/**
 * Each selecting section that holds parts, by the section's place, with its count of them, `parts`:
 * "Sub-sections always count as 1, regardless of how many child elements they have and whether or
 * not they are visible" (§5.129.1), so each part counts once (spec reading
 * `selection-without-replacement`).
 */
const selectedPartsRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, section, select: count } = g.v(sectionSelectionRows, "selection");
  const { start } = g.v(sectionPartNodes, "part");

  return r
    .match(sectionSelectionRows, { package: pkg, path, section, select: count })
    .match(sectionPartNodes, { package: pkg, path, section, start })
    .find({ package: pkg, parts: r.count(), path, section, select: count });
});

/**
 * The selections without replacement, by the section's place: "The number of children to select
 * may exceed the number of child elements defined only if with-replacement is true" (§5.129.1).
 */
const selectionWithoutReplacementRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, section } = g.v(sectionSelectionRows, "selection");

  return r
    .match(sectionSelectionRows, { package: pkg, path, section })
    .where(r.not(sectionReplacementRows, { package: pkg, path, section }))
    .find({ package: pkg, path, section });
});

/**
 * {@link selectionWithoutReplacementRows} as a relation of `Qti`.
 */
const SelectionWithoutReplacement = g.derived(
  "SelectionWithoutReplacement",
  selectionWithoutReplacementRows,
);

/**
 * The selections that select at most their section's parts, by the section's place: a section
 * that holds parts and selects at most their count, and one that holds none and selects none.
 */
const BoundedSelection = g.derived(
  "BoundedSelection",
  g
    .query(QtiBase)
    .rule((r) => {
      const {
        package: pkg,
        parts,
        path,
        section,
        select: count,
      } = g.v(selectedPartsRows, "selection");

      return r
        .match(selectedPartsRows, { package: pkg, parts, path, section, select: count })
        .where(r.le(count, g.Type.base(parts)))
        .find({ package: pkg, path, section });
    })
    .rule((r) => {
      const { package: pkg, path, section, select: count } = g.v(sectionSelectionRows, "selection");

      return r
        .match(sectionSelectionRows, { package: pkg, path, section, select: count })
        .where(r.not(sectionPartNodes, { package: pkg, path, section }), r.le(count, 0n))
        .find({ package: pkg, path, section });
    }),
);

/**
 * The required parts of each section, by the part's place: a part that writes `required` true
 * (§4.2.2 and §5.6.2, an `xs:boolean` whose default is false).
 */
const requiredPartNodes = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, section, start } = g.v(sectionPartNodes, "part");
  const { value } = g.v(Attribute, "required");

  return r
    .match(sectionPartNodes, { package: pkg, path, section, start })
    .match(Attribute, { name: "required", package: pkg, path, start, value })
    .where(r.in(value, booleanTrue))
    .find({ package: pkg, path, section, start });
});

/**
 * Each selecting section that holds a required part, with its count of required parts and its
 * `select`: "It is an error if a section contains a selection rule that selects fewer child
 * elements than the number of required elements it contains" (§4.2.2).
 */
const requiredPartsRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, section, select: count } = g.v(sectionSelectionRows, "selection");
  const { start } = g.v(requiredPartNodes, "required");

  return r
    .match(sectionSelectionRows, { package: pkg, path, section, select: count })
    .match(requiredPartNodes, { package: pkg, path, section, start })
    .find({ package: pkg, path, required: r.count(), section, select: count });
});

/**
 * {@link requiredPartsRows} as a relation of `Qti`.
 */
const RequiredParts = g.derived("RequiredParts", requiredPartsRows);

/**
 * The selecting sections that select at least as many children as they hold required parts, by
 * the section's place.
 */
const RequirementMet = g.derived(
  "RequirementMet",
  g.query(QtiBase).rule((r) => {
    const {
      package: pkg,
      path,
      required,
      section,
      select: count,
    } = g.v(requiredPartsRows, "required");

    return r
      .match(requiredPartsRows, { package: pkg, path, required, section, select: count })
      .where(r.le(g.Type.base(required), count))
      .find({ package: pkg, path, section });
  }),
);

/**
 * The item refs a selection with replacement can repeat, by their place: each item ref under a
 * section, at any depth, whose selection draws with replacement (§5.98: replacement "enables two
 * or more instances of an item referred to by the same assessment-item-ref to appear in the
 * sequence of items for a test").
 */
const replaceableItemRefRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start } = g.v(structureNodeRows, "ref");
  const { section } = g.v(sectionReplacementRows, "replacement");
  const { end: sectionEnd } = g.v(Node, "section");

  return r
    .match(structureNodeRows, { kind: itemRefKind, package: pkg, path, start })
    .match(sectionReplacementRows, { package: pkg, path, section })
    .match(Node, { end: sectionEnd, package: pkg, path, start: section })
    .where(r.lt(section, start), r.lt(start, sectionEnd))
    .find({ package: pkg, path, start });
});

/**
 * Each branch rule that names no reserved exit, by its place, with its source, the element that
 * holds it (an item ref, a section, a section ref or a test part, §5.23), its source's kind and
 * interval, and its target's identifier, a `QtiIdentifier` cast under grizzle's byte guard, whose
 * other arm, the empty text, never stands in a committed state ("Key text bound" refuses a longer
 * one at import over {@link TestIdentifierBytes}): {@link BranchResolution} keys its rules by it.
 */
const namingBranchRuleRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start, value: target } = g.v(branchTargets, "target");
  const { parent: source } = g.v(Node, "rule");
  const { end: sourceEnd, kind: sourceKind } = g.v(Node, "source");

  return r
    .match(branchTargets, { package: pkg, path, start, value: target })
    .match(Node, { kind: branchRuleKind, package: pkg, parent: source, path, start })
    .match(Node, { end: sourceEnd, kind: sourceKind, package: pkg, path, start: source })
    .where(g.Logic.not(r.in(target, exits)))
    .find({
      package: pkg,
      path,
      source,
      sourceEnd,
      sourceKind,
      start,
      target: keyedIdentifier(target),
    });
});

/**
 * Each placement of a document in a test's assembly, by the assembly and the instance's place in
 * its tree (`Instance`, spec readings `section-document` and `inclusion-cycles`): `path`, the
 * document it places; `end`, its instance interval's end; `parent`, its parent instance; and `site`
 * and `siteDocument`, the element of its parent's document that places it, a section ref or an
 * include, the root's own document and 0 for the test's own instance, `instance` 0.
 */
export const testInstances = g.query(QtiBase).rule((r) => {
  const {
    assembly,
    document: path,
    end,
    package: pkg,
    parent,
    site,
    siteDocument,
    start: instance,
  } = g.v(Instance, "instance");

  return r
    .match(Instance, {
      assembly,
      assemblyKind: testKind,
      document: path,
      end,
      package: pkg,
      parent,
      site,
      siteDocument,
      start: instance,
    })
    .find({ assembly, end, instance, package: pkg, parent, path, site, siteDocument });
});

/**
 * Each instance of an assembly with its anchor, by the assembly and the instance: the instance
 * itself where it is the assembly's root or a section ref places it, and else its parent's, an
 * include splicing its target into its parent's copy (spec readings `inclusion-cycles` and
 * `test-identifier-namespace`). A test "may refer to the same section multiple times within a test"
 * (information model §7.5.3), each reference the facade of its section (§7.5), so two instances a
 * section ref places with one document are two copies of one section, and the instances below each
 * anchor are its copy's; an include placing one fragment twice makes two elements of one copy, as
 * XInclude's merged document holds them. `anchorDocument` is the anchor's document.
 */
export const instanceAnchors = g.query(QtiBase).recursive("InstanceAnchor", {
  base: [
    (r) => {
      const { assembly, document, package: pkg } = g.v(Instance, "root");

      return r
        .match(Instance, { assembly, document, package: pkg, start: 0n })
        .find({ anchor: 0n, anchorDocument: document, assembly, instance: 0n, package: pkg });
    },
    (r) => {
      const {
        assembly,
        document,
        package: pkg,
        site,
        siteDocument,
        start: instance,
      } = g.v(Instance, "placed");

      return r
        .match(Instance, { assembly, document, package: pkg, site, siteDocument, start: instance })
        .match(Node, { kind: sectionRefKind, package: pkg, path: siteDocument, start: site })
        .find({ anchor: instance, anchorDocument: document, assembly, instance, package: pkg });
    },
  ],
  rec: [
    (r, self) => {
      const {
        anchor,
        anchorDocument,
        assembly,
        instance: parent,
        package: pkg,
      } = g.v(self, "parent");
      const { site, siteDocument, start: instance } = g.v(Instance, "child");

      return r
        .match(self, { anchor, anchorDocument, assembly, instance: parent, package: pkg })
        .match(Instance, { assembly, package: pkg, parent, site, siteDocument, start: instance })
        .match(Node, { kind: includeKind, package: pkg, path: siteDocument, start: site })
        .where(r.gt(instance, parent))
        .find({ anchor, anchorDocument, assembly, instance, package: pkg });
    },
  ],
  row: {
    anchor: natural,
    anchorDocument: EntryPath,
    assembly: EntryPath,
    instance: natural,
    package: PackageName,
  },
});

/**
 * Each name a test's assembly holds, by the test, its anchor ({@link instanceAnchors}) and the
 * named element's instance and place, with its identifier (spec reading
 * `test-identifier-namespace`): every name of every document an instance of the test places.
 */
const anchoredNameRows = g.query(QtiBase).rule((r) => {
  const {
    anchor,
    anchorDocument,
    assembly,
    instance,
    package: pkg,
  } = g.v(instanceAnchors, "anchor");
  const { path } = g.v(testInstances, "instance");
  const { identifier, start } = g.v(structureNodeRows, "name");

  return r
    .match(instanceAnchors, { anchor, anchorDocument, assembly, instance, package: pkg })
    .match(testInstances, { assembly, instance, package: pkg, path })
    .match(structureNodeRows, { identifier, package: pkg, path, start })
    .find({ anchor, anchorDocument, assembly, identifier, instance, package: pkg, path, start });
});

/**
 * {@link anchoredNameRows} as a relation of `Qti`, which "Test name key" keys within a copy: no
 * two elements of one copy share an identifier, an included fragment placed twice there among
 * them.
 */
const AnchoredName = g.derived("AnchoredName", anchoredNameRows);

/**
 * The distinct elements of a test's assembly with their identifiers, by the test and the element
 * as its copy holds it: the anchor's document and the element's place. Two copies of one section
 * document hold its elements once (§7.5.3: "A test may refer to the same section multiple times
 * within a test. Note however that each reference must have a unique identifier"), and every other
 * element is its own, so "Test name key" keys it across the test (§4.2.1: "The identifier of the
 * section or item reference must be unique within the test").
 */
const AssembledName = g.derived(
  "AssembledName",
  g.query(QtiBase).rule((r) => {
    const {
      anchorDocument,
      assembly,
      identifier,
      package: pkg,
      path,
      start,
    } = g.v(anchoredNameRows, "name");

    return r
      .match(anchoredNameRows, { anchorDocument, assembly, identifier, package: pkg, path, start })
      .find({ anchorDocument, assembly, identifier, package: pkg, path, start });
  }),
);

/**
 * The test part each instance of a test's assembly below its root lies in, by the instance: the
 * part of the test document whose interval holds the site that places the instance's chain, the
 * site of its ancestor the test document holds. An instance placed outside every part, an include
 * in the test's own rubric block, has none.
 */
const instanceParts = g.query(QtiBase).recursive("InstancePart", {
  base: [
    (r) => {
      const { assembly, package: pkg, site, start: instance } = g.v(Instance, "instance");
      const { end: partEnd, start: part } = g.v(Node, "part");

      return r
        .match(Instance, {
          assembly,
          assemblyKind: testKind,
          package: pkg,
          site,
          siteDocument: assembly,
          start: instance,
        })
        .match(Node, { end: partEnd, kind: partKind, package: pkg, path: assembly, start: part })
        .where(r.gt(instance, 0n), r.lt(part, site), r.lt(site, partEnd))
        .find({ assembly, instance, package: pkg, part });
    },
  ],
  rec: [
    (r, self) => {
      const { assembly, instance: parent, package: pkg, part } = g.v(self, "parent");
      const { start: instance } = g.v(Instance, "child");

      return r
        .match(self, { assembly, instance: parent, package: pkg, part })
        .match(Instance, { assembly, package: pkg, parent, start: instance })
        .where(r.gt(instance, parent))
        .find({ assembly, instance, package: pkg, part });
    },
  ],
  row: { assembly: EntryPath, instance: natural, package: PackageName, part: natural },
});

/**
 * The test part of each named element of a test's assembly, by the test, the instance and the
 * element's place: an element of the test document lies in the part whose interval holds it, and
 * an element of a document an instance places lies in that instance's part.
 */
const assembledPartRows = g
  .query(QtiBase)
  .rule((r) => {
    const { package: pkg, start } = g.v(structureNodeRows, "name");
    const { path: assembly } = g.v(testRootRows, "test");
    const { end: partEnd, start: part } = g.v(Node, "part");

    return r
      .match(testRootRows, { package: pkg, path: assembly })
      .match(structureNodeRows, { package: pkg, path: assembly, start })
      .match(Node, { end: partEnd, kind: partKind, package: pkg, path: assembly, start: part })
      .where(r.le(part, start), r.lt(start, partEnd))
      .find({ assembly, instance: 0n, package: pkg, part, path: assembly, start });
  })
  .rule((r) => {
    const { assembly, instance, package: pkg, part } = g.v(instanceParts, "instancePart");
    const { path } = g.v(testInstances, "instance");
    const { start } = g.v(structureNodeRows, "name");

    return r
      .match(instanceParts, { assembly, instance, package: pkg, part })
      .match(testInstances, { assembly, instance, package: pkg, path })
      .match(structureNodeRows, { package: pkg, path, start })
      .find({ assembly, instance, package: pkg, part, path, start });
  });

/**
 * The instances of a test's assembly a selection with replacement can repeat, by the test and the
 * instance: one placed by a site under a section whose selection draws with replacement, or below
 * such an instance (§5.98: replacement "enables two or more instances of an item referred to by
 * the same assessment-item-ref to appear in the sequence of items for a test").
 */
const replacedInstances = g.query(QtiBase).recursive("ReplacedInstance", {
  base: [
    (r) => {
      const {
        assembly,
        package: pkg,
        site,
        siteDocument,
        start: instance,
      } = g.v(Instance, "instance");
      const { section } = g.v(sectionReplacementRows, "replacement");
      const { end: sectionEnd } = g.v(Node, "section");

      return r
        .match(Instance, {
          assembly,
          assemblyKind: testKind,
          package: pkg,
          site,
          siteDocument,
          start: instance,
        })
        .match(sectionReplacementRows, { package: pkg, path: siteDocument, section })
        .match(Node, { end: sectionEnd, package: pkg, path: siteDocument, start: section })
        .where(r.gt(instance, 0n), r.lt(section, site), r.lt(site, sectionEnd))
        .find({ assembly, instance, package: pkg });
    },
  ],
  rec: [
    (r, self) => {
      const { assembly, instance: parent, package: pkg } = g.v(self, "parent");
      const { start: instance } = g.v(Instance, "child");

      return r
        .match(self, { assembly, instance: parent, package: pkg })
        .match(Instance, { assembly, package: pkg, parent, start: instance })
        .where(r.gt(instance, parent))
        .find({ assembly, instance, package: pkg });
    },
  ],
  row: { assembly: EntryPath, instance: natural, package: PackageName },
});

/**
 * The item refs of a test's assembly a selection with replacement can repeat, by the test, the
 * instance and the item ref's place: one under a replacing section of its own document, or in a
 * document an instance a replacement repeats places ({@link replacedInstances}).
 */
export const assembledReplaceableRows = g
  .query(QtiBase)
  .rule((r) => {
    const { assembly, instance, package: pkg, path } = g.v(testInstances, "instance");
    const { start } = g.v(replaceableItemRefRows, "ref");

    return r
      .match(testInstances, { assembly, instance, package: pkg, path })
      .match(replaceableItemRefRows, { package: pkg, path, start })
      .find({ assembly, instance, package: pkg, path, start });
  })
  .rule((r) => {
    const { assembly, instance, package: pkg } = g.v(replacedInstances, "replaced");
    const { path } = g.v(testInstances, "instance");
    const { start } = g.v(structureNodeRows, "ref");

    return r
      .match(replacedInstances, { assembly, instance, package: pkg })
      .match(testInstances, { assembly, instance, package: pkg, path })
      .match(structureNodeRows, { kind: itemRefKind, package: pkg, path, start })
      .find({ assembly, instance, package: pkg, path, start });
  });

/**
 * Each branch rule that names no exit, placed in a test's assembly, by the test, the instance that
 * places its document and the rule's place (spec reading `branch-rule-targets`: each rule resolves
 * once for each placement of its document).
 */
const branchResolutionRows = g.query(QtiBase).rule((r) => {
  const { assembly, instance, package: pkg, path } = g.v(testInstances, "instance");
  const { source, sourceEnd, sourceKind, start, target } = g.v(namingBranchRuleRows, "rule");

  return r
    .match(testInstances, { assembly, instance, package: pkg, path })
    .match(namingBranchRuleRows, {
      package: pkg,
      path,
      source,
      sourceEnd,
      sourceKind,
      start,
      target,
    })
    .find({ assembly, instance, package: pkg, path, source, sourceEnd, sourceKind, start, target });
});

/**
 * {@link branchResolutionRows} as a relation of `Qti`.
 */
const BranchResolution = g.derived("BranchResolution", branchResolutionRows);

/**
 * Each element a placed branch rule's target names in an instance that holds the rule's (spec
 * reading `branch-rule-targets`): its own instance's document, or a document an ancestor instance
 * places. From outside a section document a ref places, no target lies inside it: "branching rules
 * should treat referred sections as leaf nodes, that have no children that are amenable to
 * branching separately from their immediate parent" (§7.5). Each row carries the target's instance
 * and place, its kind and interval, and `point` and `pointEnd`, the source's interval in the
 * target's document: the source's own where the two are one instance, and else the site in the
 * target's document that places the source's chain. An included fragment's root is a target too: an
 * include "is treated as if it was actually an instance of the root element of the fragment
 * referred to" (§2.12), and "Adaptive test branch rules can only refer to included or directly
 * referenced sections" (§7.5). It stands where its include stands, so its order is the include's
 * place in the holder's document, and its part and its repetition are its placed root's
 * (`partInstance`, `partStart`, a placement's part being its site's), as every other candidate's
 * are its own. The rule's document and the placed root's are their instances' documents, so neither
 * is a field; the target's, `targetPath`, is the one its readers read by, since a pool is a
 * document's.
 *
 * Its rules find, in order: an element of the rule's own instance's document; an element of a
 * document an ancestor instance places; the root of a fragment an include of the rule's own
 * document places, at the include; and the root of a fragment an include of an ancestor's document
 * places, at the include.
 */
const branchCandidateRows = g
  .query(QtiBase)
  .rule((r) => {
    const {
      assembly,
      instance,
      package: pkg,
      path,
      source,
      sourceEnd,
      sourceKind,
      start,
      target,
    } = g.v(branchResolutionRows, "rule");
    const { end: targetEnd, kind: namedKind, start: named } = g.v(structureNodeRows, "target");

    return r
      .match(branchResolutionRows, {
        assembly,
        instance,
        package: pkg,
        path,
        source,
        sourceEnd,
        sourceKind,
        start,
        target,
      })
      .match(structureNodeRows, {
        end: targetEnd,
        identifier: target,
        kind: namedKind,
        package: pkg,
        path,
        start: named,
      })
      .find({
        assembly,
        instance,
        named,
        namedKind,
        package: pkg,
        partInstance: instance,
        partStart: named,
        point: source,
        pointEnd: sourceEnd,
        source,
        sourceKind,
        start,
        targetEnd,
        targetInstance: instance,
        targetPath: path,
      });
  })
  .rule((r) => {
    const {
      assembly,
      instance,
      package: pkg,
      path,
      source,
      sourceKind,
      start,
      target,
    } = g.v(branchResolutionRows, "rule");
    const {
      end: ancestorEnd,
      instance: targetInstance,
      path: targetPath,
    } = g.v(testInstances, "ancestor");
    const { end: viaEnd, instance: via, site: point } = g.v(testInstances, "via");
    const { end: pointEnd } = g.v(Node, "site");
    const { end: targetEnd, kind: namedKind, start: named } = g.v(structureNodeRows, "target");

    return r
      .match(branchResolutionRows, {
        assembly,
        instance,
        package: pkg,
        path,
        source,
        sourceKind,
        start,
        target,
      })
      .match(testInstances, {
        assembly,
        end: ancestorEnd,
        instance: targetInstance,
        package: pkg,
        path: targetPath,
      })
      .match(testInstances, {
        assembly,
        end: viaEnd,
        instance: via,
        package: pkg,
        parent: targetInstance,
        site: point,
      })
      .match(Node, { end: pointEnd, package: pkg, path: targetPath, start: point })
      .match(structureNodeRows, {
        end: targetEnd,
        identifier: target,
        kind: namedKind,
        package: pkg,
        path: targetPath,
        start: named,
      })
      .where(
        r.lt(targetInstance, instance),
        r.lt(instance, ancestorEnd),
        r.le(via, instance),
        r.lt(instance, viaEnd),
        r.gt(via, targetInstance),
      )
      .find({
        assembly,
        instance,
        named,
        namedKind,
        package: pkg,
        partInstance: targetInstance,
        partStart: named,
        point,
        pointEnd,
        source,
        sourceKind,
        start,
        targetEnd,
        targetInstance,
        targetPath,
      });
  })
  .rule((r) => {
    const {
      assembly,
      instance,
      package: pkg,
      path,
      source,
      sourceEnd,
      sourceKind,
      start,
      target,
    } = g.v(branchResolutionRows, "rule");
    const { instance: included, path: includedPath, site } = g.v(testInstances, "included");
    const { end: siteEnd } = g.v(Node, "include");
    const { kind: namedKind, start: root } = g.v(structureNodeRows, "root");

    return r
      .match(branchResolutionRows, {
        assembly,
        instance,
        package: pkg,
        path,
        source,
        sourceEnd,
        sourceKind,
        start,
        target,
      })
      .match(testInstances, {
        assembly,
        instance: included,
        package: pkg,
        parent: instance,
        path: includedPath,
        site,
        siteDocument: path,
      })
      .match(Node, { end: siteEnd, kind: includeKind, package: pkg, path, start: site })
      .match(structureNodeRows, {
        identifier: target,
        kind: namedKind,
        package: pkg,
        path: includedPath,
        start: root,
      })
      .match(Node, { package: pkg, parentKind: "document", path: includedPath, start: root })
      .find({
        assembly,
        instance,
        named: site,
        namedKind,
        package: pkg,
        partInstance: included,
        partStart: root,
        point: source,
        pointEnd: sourceEnd,
        source,
        sourceKind,
        start,
        targetEnd: siteEnd,
        targetInstance: instance,
        targetPath: path,
      });
  })
  .rule((r) => {
    const {
      assembly,
      instance,
      package: pkg,
      path,
      source,
      sourceKind,
      start,
      target,
    } = g.v(branchResolutionRows, "rule");
    const { end: ancestorEnd, instance: holder, path: holderPath } = g.v(testInstances, "ancestor");
    const { end: viaEnd, instance: via, site: point } = g.v(testInstances, "via");
    const { end: pointEnd } = g.v(Node, "site");
    const { instance: included, path: includedPath, site } = g.v(testInstances, "included");
    const { end: siteEnd } = g.v(Node, "include");
    const { kind: namedKind, start: root } = g.v(structureNodeRows, "root");

    return r
      .match(branchResolutionRows, {
        assembly,
        instance,
        package: pkg,
        path,
        source,
        sourceKind,
        start,
        target,
      })
      .match(testInstances, {
        assembly,
        end: ancestorEnd,
        instance: holder,
        package: pkg,
        path: holderPath,
      })
      .match(testInstances, {
        assembly,
        end: viaEnd,
        instance: via,
        package: pkg,
        parent: holder,
        site: point,
      })
      .match(Node, { end: pointEnd, package: pkg, path: holderPath, start: point })
      .match(testInstances, {
        assembly,
        instance: included,
        package: pkg,
        parent: holder,
        path: includedPath,
        site,
        siteDocument: holderPath,
      })
      .match(Node, { end: siteEnd, kind: includeKind, package: pkg, path: holderPath, start: site })
      .match(structureNodeRows, {
        identifier: target,
        kind: namedKind,
        package: pkg,
        path: includedPath,
        start: root,
      })
      .match(Node, { package: pkg, parentKind: "document", path: includedPath, start: root })
      .where(
        r.lt(holder, instance),
        r.lt(instance, ancestorEnd),
        r.le(via, instance),
        r.lt(instance, viaEnd),
        r.gt(via, holder),
      )
      .find({
        assembly,
        instance,
        named: site,
        namedKind,
        package: pkg,
        partInstance: included,
        partStart: root,
        point,
        pointEnd,
        source,
        sourceKind,
        start,
        targetEnd: siteEnd,
        targetInstance: holder,
        targetPath: holderPath,
      });
  });

/**
 * The structure kinds a branch rule of an item ref, a section or a section ref may name (§5.23:
 * "In the case of an item or section, the target must refer to an item or section"; a section
 * ref is the facade of its section, §7.5).
 */
const branchingKinds = [itemRefKind, sectionKind, sectionRefKind] as const;

/**
 * Each placed branch rule whose target names an element it may jump to, by the test, the instance
 * and the rule's place, with the target's (§5.23: "In the case of an item or section, the target
 * must refer to an item or section in the same test-part ... For test-parts, the target must refer
 * to another test-part"; §5.98: "It is therefore an error to make such an item the target of a
 * branch-rule", of an item ref a selection with replacement can repeat; spec reading
 * `branch-rule-targets`):
 *
 * - A test part's rule names another test part;
 * - An item ref's, a section's or a section ref's rule names an item ref, a section or a section ref
 *   whose test part is the source's, never an item ref a replacement can repeat in its placement
 *   ({@link assembledReplaceableRows}).
 *
 * A reserved exit is admitted on every rule, and names no element. The rule's document is its
 * instance's, so it is no field ({@link branchCandidateRows}).
 */
const targetedBranchRuleRows = g
  .query(QtiBase)
  .rule((r) => {
    const {
      assembly,
      instance,
      named,
      package: pkg,
      point,
      pointEnd,
      start,
      targetEnd,
      targetInstance,
      targetPath,
    } = g.v(branchCandidateRows, "candidate");

    return r
      .match(branchCandidateRows, {
        assembly,
        instance,
        named,
        namedKind: partKind,
        package: pkg,
        point,
        pointEnd,
        sourceKind: partKind,
        start,
        targetEnd,
        targetInstance,
        targetPath,
      })
      .where(r.ne(named, point))
      .find({
        assembly,
        instance,
        named,
        package: pkg,
        point,
        pointEnd,
        start,
        targetEnd,
        targetInstance,
        targetPath,
      });
  })
  .rule((r) => {
    const {
      assembly,
      instance,
      named,
      namedKind,
      package: pkg,
      partInstance,
      partStart,
      point,
      pointEnd,
      source,
      sourceKind,
      start,
      targetEnd,
      targetInstance,
      targetPath,
    } = g.v(branchCandidateRows, "candidate");
    const { part } = g.v(assembledPartRows, "sourcePart");

    return r
      .match(branchCandidateRows, {
        assembly,
        instance,
        named,
        namedKind,
        package: pkg,
        partInstance,
        partStart,
        point,
        pointEnd,
        source,
        sourceKind,
        start,
        targetEnd,
        targetInstance,
        targetPath,
      })
      .match(assembledPartRows, { assembly, instance, package: pkg, part, start: source })
      .match(assembledPartRows, {
        assembly,
        instance: partInstance,
        package: pkg,
        part,
        start: partStart,
      })
      .where(
        r.in(sourceKind, branchingKinds),
        r.in(namedKind, branchingKinds),
        r.not(assembledReplaceableRows, {
          assembly,
          instance: partInstance,
          package: pkg,
          start: partStart,
        }),
      )
      .find({
        assembly,
        instance,
        named,
        package: pkg,
        point,
        pointEnd,
        start,
        targetEnd,
        targetInstance,
        targetPath,
      });
  });

/**
 * The placed branch rules whose target names an element they may jump to: each targeted one, an
 * included fragment's root among them, judged at its include ({@link branchCandidateRows}).
 */
const ResolvedBranchRule = g.derived(
  "ResolvedBranchRule",
  g.query(QtiBase).rule((r) => {
    const { assembly, instance, package: pkg, start } = g.v(targetedBranchRuleRows, "rule");

    return r
      .match(targetedBranchRuleRows, { assembly, instance, package: pkg, start })
      .find({ assembly, instance, package: pkg, start });
  }),
);

/**
 * The sections whose children a shuffle can reorder in each placement of their document in a test's
 * assembly, by the test, the instance and the section's place: a section that shuffles; a section
 * an invisible section that is not kept together mixes its children into, its children then "mixed
 * into the parent's selection prior to shuffling" (§5.98; spec readings `branch-rule-targets` and
 * `section-visibility`), at any depth; and the root section of a document a section ref places
 * under such a section, where that root is itself invisible and not kept together, since a section
 * ref is the facade of its section (§7.5). A section's visibility is its own `visible` alone, read
 * only where written (reading `section-visibility`).
 */
const shuffledSections = g.query(QtiBase).recursive("ShuffledSection", {
  base: [
    (r) => {
      const { assembly, instance, package: pkg, path } = g.v(testInstances, "instance");
      const { section } = g.v(sectionShuffleRows, "shuffle");

      return r
        .match(testInstances, { assembly, instance, package: pkg, path })
        .match(sectionShuffleRows, { package: pkg, path, section })
        .find({ assembly, instance, package: pkg, path, section });
    },
  ],
  rec: [
    (r, self) => {
      const { assembly, instance, package: pkg, path, section: parent } = g.v(self, "parent");
      const { start: section } = g.v(Node, "loose");
      const { value: visible } = g.v(Attribute, "visible");
      const { value: together } = g.v(Attribute, "together");

      return r
        .match(self, { assembly, instance, package: pkg, path, section: parent })
        .match(Node, { kind: sectionKind, package: pkg, parent, path, start: section })
        .match(Attribute, { name: "visible", package: pkg, path, start: section, value: visible })
        .match(Attribute, {
          name: "keep-together",
          package: pkg,
          path,
          start: section,
          value: together,
        })
        .where(r.in(visible, booleanFalse), r.in(together, booleanFalse))
        .find({ assembly, instance, package: pkg, path, section });
    },
    (r, self) => {
      const {
        assembly,
        instance: parent,
        package: pkg,
        path: parentPath,
        section: shuffler,
      } = g.v(self, "parent");
      const { document: path, site, start: instance } = g.v(Instance, "child");
      const { kind: siteKind } = g.v(Node, "site");
      const { start: root } = g.v(Node, "root");
      const { value: visible } = g.v(Attribute, "visible");
      const { value: together } = g.v(Attribute, "together");

      return r
        .match(self, {
          assembly,
          instance: parent,
          package: pkg,
          path: parentPath,
          section: shuffler,
        })
        .match(Instance, {
          assembly,
          document: path,
          package: pkg,
          parent,
          site,
          siteDocument: parentPath,
          start: instance,
        })
        .match(Node, {
          kind: siteKind,
          package: pkg,
          parent: shuffler,
          path: parentPath,
          start: site,
        })
        .match(Node, { kind: sectionKind, package: pkg, parentKind: "document", path, start: root })
        .match(Attribute, { name: "visible", package: pkg, path, start: root, value: visible })
        .match(Attribute, {
          name: "keep-together",
          package: pkg,
          path,
          start: root,
          value: together,
        })
        .where(
          r.gt(instance, parent),
          r.in(siteKind, [sectionRefKind, includeKind]),
          r.in(visible, booleanFalse),
          r.in(together, booleanFalse),
        )
        .find({ assembly, instance, package: pkg, path, section: root });
    },
  ],
  row: {
    assembly: EntryPath,
    instance: natural,
    package: PackageName,
    path: EntryPath,
    section: natural,
  },
});

/**
 * Each targeted branch rule with each section of the target's document above both its source's
 * point there and its target, by the test, the instance, the rule's place and the section's: the
 * nearest of them, the one with the greatest start, is the section whose ordering orders the two
 * (§5.98).
 */
const commonSectionCandidates = g.query(QtiBase).rule((r) => {
  const {
    assembly,
    instance,
    named,
    package: pkg,
    point,
    pointEnd,
    start,
    targetEnd,
    targetPath,
  } = g.v(targetedBranchRuleRows, "rule");
  const { end: sectionEnd, start: section } = g.v(Node, "section");

  return r
    .match(targetedBranchRuleRows, {
      assembly,
      instance,
      named,
      package: pkg,
      point,
      pointEnd,
      start,
      targetEnd,
      targetPath,
    })
    .match(Node, {
      end: sectionEnd,
      kind: sectionKind,
      package: pkg,
      path: targetPath,
      start: section,
    })
    .where(
      r.lt(section, point),
      r.le(pointEnd, sectionEnd),
      r.lt(section, named),
      r.le(targetEnd, sectionEnd),
    )
    .find({ assembly, instance, package: pkg, section, start });
});

/**
 * Each targeted branch rule with the nearest of its {@link commonSectionCandidates}, `nearest`, the
 * one with the greatest start.
 */
const commonSectionRows = g.query(QtiBase).rule((r) => {
  const {
    assembly,
    instance,
    package: pkg,
    section,
    start,
  } = g.v(commonSectionCandidates, "common");

  return r
    .match(commonSectionCandidates, { assembly, instance, package: pkg, section, start })
    .find({ assembly, instance, nearest: r.max(section), package: pkg, start });
});

/**
 * The sections whose children mix into their parent's selection: an invisible section not kept
 * together, whose "child elements ... are mixed into the parent's selection prior to shuffling"
 * (§5.98), by its place.
 */
const mixedSectionRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start } = g.v(Node, "section");
  const { value: visible } = g.v(Attribute, "visible");
  const { value: together } = g.v(Attribute, "together");

  return r
    .match(Node, { kind: sectionKind, package: pkg, path, start })
    .match(Attribute, { name: "visible", package: pkg, path, start, value: visible })
    .match(Attribute, { name: "keep-together", package: pkg, path, start, value: together })
    .where(r.in(visible, booleanFalse), r.in(together, booleanFalse))
    .find({ package: pkg, path, start });
});

/**
 * The fixed elements, by place: an item ref or a section whose `fixed` is true (§4.2.3, §5.6.3:
 * "If a child element is fixed it must never be shuffled").
 */
const fixedRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start, value } = g.v(Attribute, "fixed");

  return r
    .match(Attribute, { name: "fixed", package: pkg, path, start, value })
    .where(r.in(value, booleanTrue))
    .find({ package: pkg, path, start });
});

/**
 * The sections of each shuffle's pool in one document, by the document, the pool's owner and the
 * section: the owner, a section that shuffles, and each section a section of the pool mixes in
 * (§5.98).
 */
const poolSections = g.query(QtiBase).recursive("PoolSection", {
  base: [
    (r) => {
      const { package: pkg, path, section } = g.v(sectionShuffleRows, "shuffle");

      return r
        .match(sectionShuffleRows, { package: pkg, path, section })
        .find({ owner: section, package: pkg, path, section });
    },
  ],
  rec: [
    (r, self) => {
      const { owner, package: pkg, path, section: parent } = g.v(self, "pool");
      const { start: section } = g.v(Node, "mixed");

      return r
        .match(self, { owner, package: pkg, path, section: parent })
        .match(Node, { kind: sectionKind, package: pkg, parent, path, start: section })
        .match(mixedSectionRows, { package: pkg, path, start: section })
        .find({ owner, package: pkg, path, section });
    },
  ],
  row: { owner: natural, package: PackageName, path: EntryPath, section: natural },
});

/**
 * The sections a pool mixes in, by place: a mixed section whose parent is a section of a pool,
 * whose children are its parent's pool's, so it owns no pool of its own.
 */
const mixedIntoPool = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, section: parent } = g.v(poolSections, "pool");
  const { start } = g.v(Node, "mixed");

  return r
    .match(poolSections, { package: pkg, path, section: parent })
    .match(Node, { kind: sectionKind, package: pkg, parent, path, start })
    .match(mixedSectionRows, { package: pkg, path, start })
    .find({ package: pkg, path, start });
});

/**
 * The owners of the pools a document's shuffles draw: each shuffling section no pool mixes in.
 */
const poolOwners = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, section: owner } = g.v(sectionShuffleRows, "shuffle");

  return r
    .match(sectionShuffleRows, { package: pkg, path, section: owner })
    .where(r.not(mixedIntoPool, { package: pkg, path, start: owner }))
    .find({ owner, package: pkg, path });
});

/**
 * The blocks of each pool, by the document, the owner and the block's place and end: each child of
 * a section of the pool that is no mixed section, which the shuffle moves whole, among them a site
 * (a section ref or an include), whose placed root is read in its own document (§5.98).
 */
const poolBlocks = g.query(QtiBase).rule((r) => {
  const { owner, package: pkg, path, section } = g.v(poolSections, "pool");
  const { end, kind, start } = g.v(Node, "block");

  return r
    .match(poolOwners, { owner, package: pkg, path })
    .match(poolSections, { owner, package: pkg, path, section })
    .match(Node, { end, kind, package: pkg, parent: section, path, start })
    .where(r.in(kind, sectionParts), r.not(mixedSectionRows, { package: pkg, path, start }))
    .find({ end, owner, package: pkg, path, start });
});

/**
 * Each pool's unfixed blocks, by the document, the owner and the block's place: where the shuffle
 * may put an element that is not fixed.
 */
const unfixedBlocks = g.query(QtiBase).rule((r) => {
  const { owner, package: pkg, path, start } = g.v(poolBlocks, "block");

  return r
    .match(poolBlocks, { owner, package: pkg, path, start })
    .where(r.not(fixedRows, { package: pkg, path, start }))
    .find({ owner, package: pkg, path, start });
});

/**
 * Each pool's first and last unfixed block ({@link unfixedBlocks}), by the document and the owner.
 */
const unfixedSpans = g.query(QtiBase).rule((r) => {
  const { owner, package: pkg, path, start } = g.v(unfixedBlocks, "block");

  return r
    .match(unfixedBlocks, { owner, package: pkg, path, start })
    .find({ first: r.min(start), last: r.max(start), owner, package: pkg, path });
});

/**
 * The pools a selection with replacement draws, by the document and the owner: one of whose
 * sections selects with replacement, so an element may stand in its sequence more than once.
 */
const replacingPools = g.query(QtiBase).rule((r) => {
  const { owner, package: pkg, path, section } = g.v(poolSections, "pool");

  return r
    .match(poolSections, { owner, package: pkg, path, section })
    .match(sectionReplacementRows, { package: pkg, path, section })
    .find({ owner, package: pkg, path });
});

/**
 * Each targeted branch rule whose target and source lie in two blocks of one pool of the target's
 * document, by the test, the instance and the rule's place: the pool whose owner's shuffle draws
 * the nearest section above both ({@link commonSectionRows}), with the source's block (`source`,
 * the one holding its point) and the target's (`target`).
 */
const pooledBranchRows = g.query(QtiBase).rule((r) => {
  const {
    assembly,
    instance,
    named,
    package: pkg,
    point,
    pointEnd,
    start,
    targetEnd,
    targetPath,
  } = g.v(targetedBranchRuleRows, "rule");
  const { nearest } = g.v(commonSectionRows, "common");
  const { owner } = g.v(poolSections, "pool");
  const { end: sourceEnd, start: source } = g.v(poolBlocks, "sourceBlock");
  const { end: targetBlockEnd, start: target } = g.v(poolBlocks, "targetBlock");

  return r
    .match(targetedBranchRuleRows, {
      assembly,
      instance,
      named,
      package: pkg,
      point,
      pointEnd,
      start,
      targetEnd,
      targetPath,
    })
    .match(commonSectionRows, { assembly, instance, nearest, package: pkg, start })
    .match(poolSections, { owner, package: pkg, path: targetPath, section: nearest })
    .match(poolBlocks, { end: sourceEnd, owner, package: pkg, path: targetPath, start: source })
    .match(poolBlocks, {
      end: targetBlockEnd,
      owner,
      package: pkg,
      path: targetPath,
      start: target,
    })
    .where(
      r.le(source, point),
      r.le(pointEnd, sourceEnd),
      r.le(target, named),
      r.le(targetEnd, targetBlockEnd),
      r.not(replacingPools, { owner, package: pkg, path: targetPath }),
    )
    .find({ assembly, instance, owner, package: pkg, path: targetPath, source, start, target });
});

/**
 * The targeted branch rules whose target precedes their source in every sequence their pool's
 * shuffle can draw, by the test, the instance and the rule's place, where the target's block comes
 * first in document order (§4.2.3, §5.6.3: "If a child element is fixed it must never be shuffled.
 * When used in combination with a selection rule fixed elements do not have their position fixed
 * until after selection has taken place. For example, selecting 3 elements from {A,B,C,D} without
 * replacement might result in the selection {A,B,C}. If the section is subject to shuffling but B
 * is fixed then permutations such as {A,C,B} are not allowed whereas permutations like {C,B,A} are
 * permitted"): a fixed block keeps its place among the selected blocks, which keep document order,
 * and the unfixed blocks take the rest of the places, so the target comes first always where
 *
 * - Both blocks are fixed;
 * - The target's block is fixed and every unfixed block of the pool comes after it, the source's
 *   among them;
 * - Or the source's block is fixed and every unfixed block of the pool comes before it.
 */
const fixedBackwardRows = g
  .query(QtiBase)
  .rule((r) => {
    const {
      assembly,
      instance,
      package: pkg,
      path,
      source,
      start,
      target,
    } = g.v(pooledBranchRows, "rule");

    return r
      .match(pooledBranchRows, { assembly, instance, package: pkg, path, source, start, target })
      .match(fixedRows, { package: pkg, path, start: source })
      .match(fixedRows, { package: pkg, path, start: target })
      .find({ assembly, instance, package: pkg, start });
  })
  .rule((r) => {
    const {
      assembly,
      instance,
      owner,
      package: pkg,
      path,
      start,
      target,
    } = g.v(pooledBranchRows, "rule");
    const { first } = g.v(unfixedSpans, "span");

    return r
      .match(pooledBranchRows, { assembly, instance, owner, package: pkg, path, start, target })
      .match(fixedRows, { package: pkg, path, start: target })
      .match(unfixedSpans, { first, owner, package: pkg, path })
      .where(r.gt(first, target))
      .find({ assembly, instance, package: pkg, start });
  })
  .rule((r) => {
    const {
      assembly,
      instance,
      owner,
      package: pkg,
      path,
      source,
      start,
    } = g.v(pooledBranchRows, "rule");
    const { last } = g.v(unfixedSpans, "span");

    return r
      .match(pooledBranchRows, { assembly, instance, owner, package: pkg, path, source, start })
      .match(fixedRows, { package: pkg, path, start: source })
      .match(unfixedSpans, { last, owner, package: pkg, path })
      .where(r.lt(last, source))
      .find({ assembly, instance, package: pkg, start });
  });

/**
 * Each targeted branch rule whose target comes after its source in every sequence a delivery can
 * draw, by the test, the instance and the rule's place (§5.23: the target "has not yet been
 * presented"; §2.8.3.2: "cycles are not allowed"; spec reading `branch-rule-targets`):
 *
 * - Its target starts at or after its source's point's end in the target's document, so it is neither
 *   the source, nor an ancestor, nor a descendant of it;
 * - Or the two are apart, and the section nearest above both ({@link commonSectionRows}) reorders its
 *   children in that placement ({@link shuffledSections}), so their order is drawn at delivery, and
 *   no `fixed` holds it backward in every draw ({@link fixedBackwardRows}).
 */
const ForwardBranchRule = g.derived(
  "ForwardBranchRule",
  g
    .query(QtiBase)
    .rule((r) => {
      const {
        assembly,
        instance,
        named,
        package: pkg,
        pointEnd,
        start,
      } = g.v(targetedBranchRuleRows, "rule");

      return r
        .match(targetedBranchRuleRows, {
          assembly,
          instance,
          named,
          package: pkg,
          pointEnd,
          start,
        })
        .where(r.ge(named, pointEnd))
        .find({ assembly, instance, package: pkg, start });
    })
    .rule((r) => {
      const {
        assembly,
        instance,
        package: pkg,
        point,
        start,
        targetEnd,
        targetInstance,
      } = g.v(targetedBranchRuleRows, "rule");
      const { nearest } = g.v(commonSectionRows, "common");

      return r
        .match(targetedBranchRuleRows, {
          assembly,
          instance,
          package: pkg,
          point,
          start,
          targetEnd,
          targetInstance,
        })
        .match(commonSectionRows, { assembly, instance, nearest, package: pkg, start })
        .match(shuffledSections, {
          assembly,
          instance: targetInstance,
          package: pkg,
          section: nearest,
        })
        .where(
          r.le(targetEnd, point),
          r.not(fixedBackwardRows, { assembly, instance, package: pkg, start }),
        )
        .find({ assembly, instance, package: pkg, start });
    }),
);

/**
 * The expressions that filter the items they read by a section (§7.27.1, §7.28.1, §7.39.1: "If
 * specified, only variables from items in the qti-assessment-section with matching identifier are
 * matched").
 */
const sectionFilterKinds = [
  "qti-number-correct",
  "qti-number-incorrect",
  "qti-number-presented",
  "qti-number-responded",
  "qti-number-selected",
  "qti-outcome-maximum",
  "qti-outcome-minimum",
  "qti-test-variables",
] as const;

/**
 * Each `section-identifier` such an expression writes, by its element's place, with its value.
 */
const sectionFilters = attributeValues("section-identifier", sectionFilterKinds);

/**
 * Each section filter placed in a test's assembly, by the test and the filter's place, with the
 * identifier it names: it resolves once for each test that places its document (spec reading
 * `section-document`).
 */
const placedFilterRows = g.query(QtiBase).rule((r) => {
  const { assembly, package: pkg, path } = g.v(testInstances, "instance");
  const { start, value, valueDigest } = g.v(sectionFilters, "filter");

  return r
    .match(testInstances, { assembly, package: pkg, path })
    .match(sectionFilters, { package: pkg, path, start, value, valueDigest })
    .find({ assembly, package: pkg, path, start, value, valueDigest });
});

/**
 * {@link placedFilterRows} as a relation of `Qti`.
 */
const PlacedFilter = g.derived("PlacedFilter", placedFilterRows);

/**
 * The sections and section refs a placed section filter names, by the test, the filter's place and
 * the section's placement: the instance and the element, one row for each placement of a section
 * document placed twice (reading `test-identifier-namespace`), so a filter it names twice has two.
 * A section ref, the facade of its placement (§7.5), names it as a section does.
 */
const FilteredSection = g.derived(
  "FilteredSection",
  g.query(QtiBase).rule((r) => {
    const {
      assembly,
      package: pkg,
      path,
      start,
      value,
      valueDigest,
    } = g.v(placedFilterRows, "filter");
    const { instance, path: sectionPath } = g.v(testInstances, "placement");
    const { kind, start: section } = g.v(structureNodeRows, "section");

    return r
      .match(placedFilterRows, { assembly, package: pkg, path, start, value, valueDigest })
      .match(testInstances, { assembly, instance, package: pkg, path: sectionPath })
      .match(structureNodeRows, {
        identifier: value,
        kind,
        package: pkg,
        path: sectionPath,
        start: section,
      })
      .where(r.in(kind, [sectionKind, sectionRefKind]))
      .find({ assembly, instance, package: pkg, path, section, sectionPath, start });
  }),
);

/**
 * Each weight's `identifier`, by its place.
 */
const weightIdentifiers = attributeValues("identifier", [weightKind]);

/**
 * Each weight of an item ref, by the weight's place, with its item ref, `ref`, and its identifier
 * (§7.50.1: "An item can have any number of weights, each one is given an identifier that is used
 * to refer to the weight in outcomes processing").
 */
const weightNameRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start, value: identifier } = g.v(weightIdentifiers, "weight");
  const { parent: ref } = g.v(Node, "node");

  return r
    .match(weightIdentifiers, { package: pkg, path, start, value: identifier })
    .match(Node, { kind: weightKind, package: pkg, parent: ref, path, start })
    .find({ identifier, package: pkg, path, ref, start });
});

/**
 * Each weight's `value`, by its place.
 */
const weightValues = attributeValues("value", [weightKind]);

/**
 * Each weight of an item ref, by the weight's place, with its item ref, `ref`, its identifier and
 * its value, a double (§7.50.2: "Weights are floating point values. Weights can be applied to
 * outcome variables of base-type float or integer. The weight is applied at the time the
 * variable's value is evaluated during outcomes processing. The result is always treated as having
 * base-type float"), read as XML Schema reads an `xs:double`. A weight whose `value` is no double
 * is its value domain's to refuse, and has no row.
 */
export const WeightValue = g.derived(
  "WeightValue",
  g.query(QtiBase).rule((r) => {
    const { identifier, package: pkg, path, ref, start } = g.v(weightNameRows, "weight");
    const { value } = g.v(weightValues, "value");

    return r
      .match(weightNameRows, { identifier, package: pkg, path, ref, start })
      .match(weightValues, { package: pkg, path, start, value })
      .where(
        g.Logic.when(
          g.Num.within(g.Text.octetLength(value), 0, regexBytes),
          () => g.Logic.cond(g.Text.matches(value, g.float8Text), yes, no),
          no,
        ),
      )
      .find({
        identifier,
        package: pkg,
        path,
        ref,
        start,
        value: g.Logic.when(
          g.Num.within(g.Text.octetLength(value), 0, regexBytes),
          () =>
            g.Logic.when(
              g.Text.matches(value, g.float8Text),
              (double) => g.Text.parseFloat8(double),
              noSeconds,
            ),
          noSeconds,
        ),
      });
  }),
);

/**
 * Each test variables expression's `base-type`, by its place.
 */
const testVariablesBases = attributeValues("base-type", ["qti-test-variables"]);

/**
 * Each test variables expression that writes both a `weight-identifier` and a `base-type`, by its
 * place, with the base type's value as written (`BaseTypeEnum`, an `xs:string` enumeration).
 */
const weightedBaseTypeRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start, value, valueDigest } = g.v(testVariablesBases, "base");

  return r
    .match(testVariablesBases, { package: pkg, path, start, value, valueDigest })
    .match(Attribute, { name: "weight-identifier", package: pkg, path, start })
    .find({ package: pkg, path, start, value, valueDigest });
});

/**
 * {@link weightedBaseTypeRows} as a relation of `Qti`.
 */
const WeightedBaseType = g.derived("WeightedBaseType", weightedBaseTypeRows);

/**
 * Each variable mapping, by its place, with its item ref, `ref`, its `source` and its `target`
 * (§7.48: "Variable mappings allow outcome variables declared with the name source-identifier in
 * the corresponding item to be treated as if they were declared with the name target-identifier
 * during outcome processing"). Both attributes are required, so a mapping that omits one has no
 * row, and AL3 refuses it. Its `source` and `target` are each a `QtiIdentifier` cast under
 * grizzle's byte guard, whose other arm, the empty text, never stands in a committed state ("Key
 * text bound" refuses a longer one at import over {@link TestIdentifierBytes}), since the readings
 * read a mapping by its target and its laws seek the item's declarations by its source.
 */
export const variableMappingRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start, value: source } = g.v(mappingSources, "source");
  const { value: target } = g.v(mappingTargets, "target");
  const { parent: ref } = g.v(Node, "node");

  return r
    .match(mappingSources, { package: pkg, path, start, value: source })
    .match(mappingTargets, { package: pkg, path, start, value: target })
    .match(Node, { kind: mappingKind, package: pkg, parent: ref, path, start })
    .find({
      package: pkg,
      path,
      ref,
      source: keyedIdentifier(source),
      start,
      target: keyedIdentifier(target),
    });
});

/**
 * {@link variableMappingRows} as a relation of `Qti`.
 */
export const VariableMapping = g.derived("VariableMapping", variableMappingRows);

/**
 * Each variable mapping of an item ref that names an item, with the item's package and document,
 * `itemPackage` and `item` (`ItemRefTarget`, the one resolution every reader of a test's items
 * reads): the test's own package for a relative `href`, the package a `qti-package:` `href` names
 * otherwise (spec reading `package-item-ref`), so a mapping is held to its item's declarations
 * whichever package holds the item. A mapping under an item ref that names an LTI link names no
 * item, and is accepted unchecked (spec reading `mapping-and-default-names`). It reads the item's
 * package, another than the mapping's for a `qti-package:` ref, at the COMMIT of the write that
 * founds the mapping's package, after the publish's second stratum writes its `ItemRefTarget`.
 */
const itemMappingRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, ref, source, start, target } = g.v(variableMappingRows, "mapping");
  const { itemPackage, itemPath: item } = g.v(ItemRefTarget, "item");

  return r
    .match(variableMappingRows, { package: pkg, path, ref, source, start, target })
    .match(ItemRefTarget, { itemPackage, itemPath: item, package: pkg, path, start: ref })
    .find({ item, itemPackage, package: pkg, path, ref, source, start, target });
});

/**
 * {@link itemMappingRows} as a relation of `Qti`.
 */
const ItemMapping = g.derived("ItemMapping", itemMappingRows);

/**
 * The outcome declarations' names, by the declaration's place, with its identifier.
 */
const outcomeNames = g.select(NamedDeclaration, (d) =>
  d.eq(d.declarationKind, "qti-outcome-declaration"),
);

/**
 * The template declarations' names, by the declaration's place, with its identifier.
 */
const templateNames = g.select(NamedDeclaration, (d) =>
  d.eq(d.declarationKind, "qti-template-declaration"),
);

/**
 * The item mappings whose target names no other variable of their item (spec reading
 * `variable-mapping-target`): its target is its own source, or the item declares nothing of the
 * target's name.
 */
const freeMappingTargetRows = g
  .query(QtiViews)
  .rule((r) => {
    const { package: pkg, path, source, start } = g.v(itemMappingRows, "mapping");

    return r
      .match(itemMappingRows, { package: pkg, path, source, start, target: source })
      .find({ package: pkg, path, start });
  })
  .rule((r) => {
    const {
      item,
      itemPackage,
      package: pkg,
      path,
      start,
      target,
    } = g.v(itemMappingRows, "mapping");

    return r
      .match(itemMappingRows, { item, itemPackage, package: pkg, path, start, target })
      .where(r.not(NamedDeclaration, { identifier: target, package: itemPackage, path: item }))
      .find({ package: pkg, path, start });
  });

/**
 * {@link freeMappingTargetRows} as a relation of `Qti`.
 */
const FreeMappingTarget = g.derived("FreeMappingTarget", freeMappingTargetRows);

/**
 * Each template default, by its place, with its item ref, `ref`, and the template variable it
 * names, `template` (§5.152.1: "The identifier of the template variable affected"), a
 * `QtiIdentifier` cast under grizzle's byte guard ("Key text bound" refuses a longer one at import
 * over {@link TestIdentifierBytes}), since its law seeks the item's declarations by it.
 */
const templateDefaultRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start, value: template } = g.v(templateDefaultTargets, "default");
  const { parent: ref } = g.v(Node, "node");

  return r
    .match(templateDefaultTargets, { package: pkg, path, start, value: template })
    .match(Node, { kind: templateDefaultKind, package: pkg, parent: ref, path, start })
    .find({ package: pkg, path, ref, start, template: keyedIdentifier(template) });
});

/**
 * Each template default whose item ref's href names a path of the package, an item's or an LTI
 * link's: an LTI link is no QTI item and has no template variable to override (spec reading
 * `mapping-and-default-names`), so it names none, which "Template default target" refuses; an item
 * ref whose href lies outside the package names an item the package does not hold, which no law
 * reads (SV-LAW-02).
 */
const PackagedTemplateDefault = g.derived(
  "PackagedTemplateDefault",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, ref, start, template } = g.v(templateDefaultRows, "default");
    const { target } = g.v(ItemRefHref, "href");

    return r
      .match(templateDefaultRows, { package: pkg, path, ref, start, template })
      .match(ItemRefHref, { package: pkg, path, start: ref, target })
      .find({ package: pkg, path, ref, start });
  }),
);

/**
 * Each template default whose item ref names an item, with the item's package and document,
 * `itemPackage` and `item` (`ItemRefTarget`), so a default is held to its item's template
 * declarations whichever package holds the item, as {@link itemMappingRows} holds a mapping.
 */
const itemTemplateDefaultRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, ref, start, template } = g.v(templateDefaultRows, "default");
  const { itemPackage, itemPath: item } = g.v(ItemRefTarget, "item");

  return r
    .match(templateDefaultRows, { package: pkg, path, ref, start, template })
    .match(ItemRefTarget, { itemPackage, itemPath: item, package: pkg, path, start: ref })
    .find({ item, itemPackage, package: pkg, path, ref, start, template });
});

/**
 * {@link itemTemplateDefaultRows} as a relation of `Qti`.
 */
const ItemTemplateDefault = g.derived("ItemTemplateDefault", itemTemplateDefaultRows);

/**
 * Each named item ref of a test or a bank that names an item, by its place, with its identifier,
 * its SHA-256, `identifierDigest`, and its item's document, `item`: what "Item ref identifier"
 * holds to the item's own identifier, by its digest (`ObjectIdentifier`'s `valueDigest`, the
 * SHA-256 of the identifier collapsed), since an item's identifier has no byte bound.
 */
const namedItemRefRows = g.query(QtiBase).rule((r) => {
  const { identifier, package: pkg, path, start } = g.v(structureNodeRows, "ref");
  const { target: item } = g.v(ItemRefDocument, "item");

  return r
    .match(structureNodeRows, { identifier, kind: itemRefKind, package: pkg, path, start })
    .match(ItemRefDocument, { package: pkg, path, start, target: item })
    .find({
      identifier,
      identifierDigest: g.Crypto.sha256(identifier),
      item,
      package: pkg,
      path,
      start,
    });
});

/**
 * {@link namedItemRefRows} as a relation of `Qti`.
 */
export const NamedItemRef = g.derived("NamedItemRef", namedItemRefRows);

/**
 * Each named item ref of a test or a bank that names an item document of another package (spec
 * reading `package-item-ref`), by its place, with its identifier, its SHA-256, `identifierDigest`,
 * and its item's package and document, `itemPackage` and `itemPath` (its `PackageItemRef`,
 * `#pantry/qti/package.ts`): what "Item ref identifier" holds to the item's own identifier in its
 * own package, by its digest, as {@link NamedItemRef} is held in one package. A row only where that
 * package holds an item document at the path, as {@link NamedItemRef} has one only where its
 * `ItemRefDocument` does, so an item ref whose item is missing breaks "Package item ref target"
 * alone. The item's `Document` is read by reference: the containment "Package item ref target"
 * names it from the item ref's row, in a package sealed at founding.
 */
export const NamedPackageItemRef = g.derived(
  "NamedPackageItemRef",
  g.query(QtiBase).rule((r) => {
    const { identifier, package: pkg, path, start } = g.v(structureNodeRows, "ref");
    const { itemPackage, itemPath } = g.v(PackageItemRef, "item");

    return r
      .match(structureNodeRows, { identifier, kind: itemRefKind, package: pkg, path, start })
      .match(PackageItemRef, { itemPackage, itemPath, package: pkg, path, start })
      .match(Document, { package: itemPackage, path: itemPath, rootKind: itemKind })
      .find({
        identifier,
        identifierDigest: g.Crypto.sha256(identifier),
        itemPackage,
        itemPath,
        package: pkg,
        path,
        start,
      });
  }),
);

/**
 * Each adaptive engine ref's `href`, by its place: its `value` as written (reading
 * `cat-engine-ref`).
 */
const engineHrefs = attributeValues("href", [adaptiveEngineRefKind]);

/**
 * Each adaptive section of a test document (reading `cat-adaptive-section`; QTI 3.0.1 §5.3), by
 * its place, `section`: a section holding a `qti-adaptive-selection`, with its identifier, the
 * place of the test part whose interval holds it, `part` (`TestPart.start`), and `engine`, the
 * `href` of its selection's `qti-adaptive-engine-ref` exactly as written, which names its engine
 * (reading `cat-engine-ref`). The XSD requires the engine ref (`AdaptiveSelectionDType`,
 * `minOccurs="1"`), so every adaptive section of a stored test has one, and its `href`
 * (`AdaptiveHrefDType`), so it has one row. A section whose identifier is unique in its test
 * (§4.2.1, "Structure identifier") is named by it equally (reading `cat-registration`). Every
 * adaptive section of the document is a row, nested, holding sections, or empty alike:
 * {@link AdaptiveRefusal} says which CAT forbids.
 */
const adaptiveSectionRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path } = g.v(testRootRows, "adaptiveTest");
  const { identifier, start: section } = g.v(structureNodeRows, "adaptiveSection");
  const { start: selection } = g.v(Node, "adaptiveSelection");
  const { start: engineRef } = g.v(Node, "adaptiveEngineRef");
  const { value: engine } = g.v(engineHrefs, "adaptiveEngine");
  const { end: partEnd, start: part } = g.v(Node, "adaptivePart");

  return r
    .match(testRootRows, { package: pkg, path })
    .match(structureNodeRows, {
      identifier,
      kind: sectionKind,
      package: pkg,
      path,
      start: section,
    })
    .match(Node, {
      kind: adaptiveSelectionKind,
      package: pkg,
      parent: section,
      path,
      start: selection,
    })
    .match(Node, {
      kind: adaptiveEngineRefKind,
      package: pkg,
      parent: selection,
      path,
      start: engineRef,
    })
    .match(engineHrefs, { package: pkg, path, start: engineRef, value: engine })
    .match(Node, { end: partEnd, kind: partKind, package: pkg, path, start: part })
    .where(r.lt(part, section), r.lt(section, partEnd))
    .find({ engine, identifier, package: pkg, part, path, section });
});

/**
 * {@link adaptiveSectionRows} as a relation of `Qti`: `AdaptiveSection (package, path, section) →
 * part, identifier, engine` (docs/cat/resources.md).
 */
export const AdaptiveSection = g.derived("AdaptiveSection", adaptiveSectionRows);

/**
 * The `href` of each of an adaptive selection's refs beside its engine's: its settings, usage data
 * and metadata refs (QTI 3.0.1 §5.3.2–4), by the ref's place, as written.
 */
const adaptiveRefHrefs = attributeValues("href", [
  adaptiveSettingsRefKind,
  usagedataRefKind,
  metadataRefKind,
]);

/**
 * The adaptive section's ref of one role (`AdaptiveRefRole`), by its place, `start`, with its
 * `href` as written: a child of kind `kind` of the section's selection. The XSD holds each kind at
 * most once in a selection (`maxOccurs="1"`), so a section has at most one ref of a role.
 *
 * @param role - The ref's role.
 * @param kind - The element kind that holds that role.
 * @returns The rule.
 */
const adaptiveRefRule =
  (
    role: (typeof AdaptiveRefRole.handles)[number],
    kind: typeof adaptiveSettingsRefKind | typeof usagedataRefKind | typeof metadataRefKind,
  ) =>
  (r: g.Rule<typeof QtiBase>) => {
    const { package: pkg, path, section } = g.v(adaptiveSectionRows, "refSection");
    const { start: selection } = g.v(Node, "refSelection");
    const { start } = g.v(Node, "ref");
    const { value: href } = g.v(adaptiveRefHrefs, "refHref");

    return r
      .match(adaptiveSectionRows, { package: pkg, path, section })
      .match(Node, {
        kind: adaptiveSelectionKind,
        package: pkg,
        parent: section,
        path,
        start: selection,
      })
      .match(Node, { kind, package: pkg, parent: selection, path, start })
      .match(adaptiveRefHrefs, { kind, package: pkg, path, start, value: href })
      .find({ href, package: pkg, path, role: AdaptiveRefRole.handle(role), section, start });
  };

/**
 * Each adaptive section's refs beside its engine's, by the section and the ref's role, with the
 * ref's place, `start`, and its `href` as written: `settings` for `qti-adaptive-settings-ref`,
 * `usagedata` for `qti-usagedata-ref`, `metadata` for `qti-metadata-ref`.
 */
const adaptiveRefNodeRows = g
  .query(QtiBase)
  .rule(adaptiveRefRule("settings", adaptiveSettingsRefKind))
  .rule(adaptiveRefRule("usagedata", usagedataRefKind))
  .rule(adaptiveRefRule("metadata", metadataRefKind));

/**
 * `AdaptiveRef (package, path, section, role) → href` (docs/cat/resources.md): each adaptive
 * section's settings, usage data and metadata refs, by role, with the `href` as written.
 */
export const AdaptiveRef = g.derived(
  "AdaptiveRef",
  g.query(QtiBase).rule((r) => {
    const { href, package: pkg, path, role, section } = g.v(adaptiveRefNodeRows, "adaptiveRef");

    return r
      .match(adaptiveRefNodeRows, { href, package: pkg, path, role, section })
      .find({ href, package: pkg, path, role, section });
  }),
);

/**
 * Each adaptive section's ref that resolves in its package, by the section and the ref's role,
 * with `target`, the path of the entry its `href` names (readings `href-resolution` and
 * `file-references`): its `ReferencePath`. A ref with no row names no entry of the package: it
 * resolves outside it (reading `absolute-hrefs`) or to its own document.
 */
const adaptiveRefTargetRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, role, section, start } = g.v(adaptiveRefNodeRows, "targetRef");
  const { target } = g.v(ReferencePath, "targetPath");

  return r
    .match(adaptiveRefNodeRows, { package: pkg, path, role, section, start })
    .match(ReferencePath, { name: "href", package: pkg, path, start, target })
    .find({ package: pkg, path, role, section, target });
});

/**
 * {@link adaptiveRefTargetRows} as a relation of `Qti`: `AdaptiveRefTarget (package, path,
 * section, role) → target` (docs/cat/resources.md).
 */
export const AdaptiveRefTarget = g.derived("AdaptiveRefTarget", adaptiveRefTargetRows);

/**
 * Each adaptive section's item pool, its own item refs (IG §2.1: they "are the items in the 'item
 * pool'"), by the section and the ref's identifier, `item`, the LUID the engine knows the item by
 * (reading `cat-item-identifiers`), with `itemPackage` and `document`, the package and the path of
 * the item's document (the test's own package, or the one a `qti-package:` ref names, spec reading
 * `package-item-ref`), and `start`, the ref's place: each a {@link TestMember} of its test whose
 * section is the adaptive section, so it meets every clause the delivery level holds a member to
 * (laws.md, "Pool item a member", by construction).
 */
const adaptivePoolItemRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, section } = g.v(adaptiveSectionRows, "poolSection");
  const { document, item, itemPackage, start } = g.v(testMemberRows, "poolMember");

  return r
    .match(adaptiveSectionRows, { package: pkg, path, section })
    .match(testMemberRows, { document, item, itemPackage, package: pkg, path, section, start })
    .find({ document, item, itemPackage, package: pkg, path, section, start });
});

/**
 * {@link adaptivePoolItemRows} as a relation of `Qti`: `AdaptivePoolItem (package, path, section,
 * item) → itemPackage, document, start` (docs/cat/resources.md).
 */
export const AdaptivePoolItem = g.derived("AdaptivePoolItem", adaptivePoolItemRows);

/**
 * The item documents that declare `SCORE` an outcome of cardinality `single` and base type `float`,
 * by the document: what an adaptive section's every pool item declares (reading
 * `cat-score-declared`, IG §4.3.1: "The SCORE outcome variable must be declared in the item").
 */
const scoredItemRows = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start } = g.v(declarationNameRows, "score");

  return r
    .match(declarationNameRows, {
      cardinality: "single",
      declarationKind: "qti-outcome-declaration",
      identifier: "SCORE",
      package: pkg,
      path,
      start,
    })
    .match(typedDeclarationNameRows, {
      baseType: "float",
      declarationKind: "qti-outcome-declaration",
      identifier: "SCORE",
      package: pkg,
      path,
      start,
    })
    .find({ package: pkg, path });
});

/**
 * The rule of one trait of {@link itemTraitKinds}, each a fact of an item document of its own
 * package, by the document: `adaptive`, its mode adaptive (`itemModes`); `templateProcessing`, a
 * `qti-template-processing` it holds; `upload`, a `qti-upload-interaction`; `fileDeclaration`, a
 * declaration of base type `file` (`declarationBaseTypes`); `unscored`, no {@link scoredItemRows}
 * row. The switch is exhaustive and states no default, so a trait the roster gains makes the rule
 * possibly undefined, which `rule` refuses: the build fails until the trait has its rule, and with
 * it its place in {@link ItemTrait} and in both of its laws, which read every trait alike.
 *
 * @param trait - The trait.
 * @returns Its rule.
 */
const itemTraitRule = (trait: (typeof itemTraitKinds)[number]) => (r: g.Rule<typeof QtiBase>) => {
  const { package: pkg, path } = g.v(Document, "traitItem");
  const item = r.match(Document, { package: pkg, path, rootKind: itemKind });
  const found = { package: pkg, path, trait: ItemTraitKind.handle(trait) };

  switch (trait) {
    case "adaptive":
      return item.match(itemModes, { adaptive: true, package: pkg, path }).find(found);
    case "templateProcessing":
      return item.match(Node, { kind: "qti-template-processing", package: pkg, path }).find(found);
    case "upload":
      return item.match(Node, { kind: "qti-upload-interaction", package: pkg, path }).find(found);
    case "fileDeclaration":
      return item.match(declarationBaseTypes, { code: "file", package: pkg, path }).find(found);
    case "unscored":
      return item.where(r.not(scoredItemRows, { package: pkg, path })).find(found);
  }
};

/**
 * The traits {@link ItemTrait} states a rule of, one each, in the roster's order: the roster
 * itself, so a trait the roster gains fails the build here until {@link ItemTrait} rules it.
 */
const ruledTraits: readonly [
  "adaptive",
  "templateProcessing",
  "upload",
  "fileDeclaration",
  "unscored",
] = itemTraitKinds;

/**
 * Each trait of each item document, by the document and the trait ({@link itemTraitRule}, one rule
 * a trait of {@link itemTraitKinds}): what `ItemRefTrait` (`#pantry/qti/tests.ts`) states of
 * every item ref that names the item, in the item ref's package, so a reader of a test reads its
 * members' traits in the test's package and none in another.
 */
const itemTraitRows = g
  .query(QtiBase)
  .rule(itemTraitRule(ruledTraits[0]))
  .rule(itemTraitRule(ruledTraits[1]))
  .rule(itemTraitRule(ruledTraits[2]))
  .rule(itemTraitRule(ruledTraits[3]))
  .rule(itemTraitRule(ruledTraits[4]));

/**
 * {@link itemTraitRows} as a relation of `Qti`: `ItemTrait (package, path, trait)`.
 */
export const ItemTrait = g.derived("ItemTrait", itemTraitRows);

/**
 * Each trait an item ref states ({@link ItemRefTrait}), with the item it names
 * (`ItemRefTarget`): what "Trait of its item" holds to a trait of that item.
 */
export const ItemRefTraitItem = g.derived(
  "ItemRefTraitItem",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, start, trait } = g.v(ItemRefTrait, "stated");
    const { itemPackage, itemPath } = g.v(ItemRefTarget, "statedItem");

    return r
      .match(ItemRefTrait, { package: pkg, path, start, trait })
      .match(ItemRefTarget, { itemPackage, itemPath, package: pkg, path, start })
      .find({ itemPackage, itemPath, package: pkg, path, start, trait });
  }),
);

/**
 * Each trait of the item an item ref names, by the item ref and the trait: its `ItemRefTarget`'s
 * item's {@link ItemTrait}, which "Every trait stated" holds to an {@link ItemRefTrait} of the item
 * ref. It reads the item's package, another than the item ref's for a `qti-package:` ref, so it is
 * live, read only by that law, at the COMMIT of the write that founds the item ref's package.
 */
export const ItemRefItemTrait = g.derived(
  "ItemRefItemTrait",
  g.query(QtiBase).rule((r) => {
    const { itemPackage, itemPath, package: pkg, path, start } = g.v(ItemRefTarget, "resolved");
    const { trait } = g.v(itemTraitRows, "itemTrait");

    return r
      .match(ItemRefTarget, { itemPackage, itemPath, package: pkg, path, start })
      .match(itemTraitRows, { package: itemPackage, path: itemPath, trait })
      .find({ package: pkg, path, start, trait });
  }),
);

/**
 * The refusal cause `cause`, as a term.
 *
 * @param cause - The cause.
 * @returns Its term.
 */
const refusedFor = (cause: (typeof AdaptiveRefusalCause.handles)[number]) =>
  AdaptiveRefusalCause.handle(cause);

/**
 * The adaptive section that holds an element of kind `kind`, refused `nestedSection`.
 *
 * @param kind - A section's, a section ref's or an include's kind.
 * @returns The rule.
 */
const nestedRule =
  (kind: typeof sectionKind | typeof sectionRefKind | typeof includeKind) =>
  (r: g.Rule<typeof QtiBase>) => {
    const { package: pkg, path, section } = g.v(adaptiveSectionRows, "nesting");

    return r
      .match(adaptiveSectionRows, { package: pkg, path, section })
      .match(Node, { kind, package: pkg, parent: section, path })
      .find({ cause: refusedFor("nestedSection"), package: pkg, path, section });
  };

/**
 * The adaptive section that has a ref of role `role` whose target is no document rooted at
 * `root`, refused `cause`: a usage data ref's target is a QTI Usage Data document (reading
 * `cat-usagedata`), a metadata ref's a QTI Metadata record (reading `cat-metadata-file`).
 *
 * @param role - The ref's role.
 * @param root - The root kind its target's document must have.
 * @param cause - The cause it is refused for otherwise.
 * @returns The rule.
 */
const targetRootRule =
  (
    role: (typeof AdaptiveRefRole.handles)[number],
    root: typeof usageDataRootKind | typeof qtiMetadataRootKind,
    cause: (typeof AdaptiveRefusalCause.handles)[number],
  ) =>
  (r: g.Rule<typeof QtiBase>) => {
    const { package: pkg, path, section, target } = g.v(adaptiveRefTargetRows, "rootedTarget");

    return r
      .match(adaptiveRefTargetRows, {
        package: pkg,
        path,
        role: AdaptiveRefRole.handle(role),
        section,
        target,
      })
      .where(r.not(Document, { package: pkg, path: target, rootKind: root }))
      .find({ cause: refusedFor(cause), package: pkg, path, section });
  };

/**
 * Why each adaptive section's test is not delivered, by the section and its cause
 * (`AdaptiveRefusalCause`), each a CAT 1.0 rule a valid QTI 3.0.1 test may break, so pantry stores
 * the test as written and holds it back from delivery (docs/cat/resources.md):
 *
 * - `nestedSection`: it holds a section, a section ref or an include (reading `cat-adaptive-section`,
 *   IG §2.3: "An adaptive section must not have nested subsections");
 * - `notTopLevel`: it is no child of its test part (IG §2.3: it "cannot be nested in another QTI
 *   assessment section ... must be one of the top-level sections in the QTI test part");
 * - `emptyPool`: it holds no item ref (IG §4.2: "At least one item stage, consisting of at least one
 *   item");
 * - `noSettings`: it has no `qti-adaptive-settings-ref` (reading `cat-config-files`; IM §7.1.14.3,
 *   `sectionConfiguration` [1]);
 * - `configOutside`: a settings, usage data or metadata ref of it names no entry of the package
 *   (reading `cat-config-files`: qti-pie fetches no remote file);
 * - `usagedataNotUsageData`: its usage data ref's target is no document rooted at `ud:usageData`
 *   (reading `cat-usagedata`);
 * - `metadataNotQtiMetadata`: its metadata ref's target is no document rooted at `qmd:qtiMetadata`
 *   (reading `cat-metadata-file`). pantry parses no standalone QTI Metadata document today (it
 *   reads `qmd:qtiMetadata` only inside a manifest), and publication records no verdict of a JSON
 *   one, so every metadata ref refuses its section until one of the two lands: a section whose
 *   metadata qti-pie cannot hand its engine as the IM's `QTIMetadata` is not delivered (docs/cat
 *   open question, a stated limit);
 * - `scoreUndeclared`: a pool item of it declares no `SCORE` of cardinality `single` and base type
 *   `float` (reading `cat-score-declared`), read as its pool ref's `unscored` trait
 *   (`ItemRefTrait`, stored at the test's package), so the refusal of a pool item of another
 *   package is a fact of the test's own package.
 */
const adaptiveRefusalRows = g
  .query(QtiBase)
  .rule(nestedRule(sectionKind))
  .rule(nestedRule(sectionRefKind))
  .rule(nestedRule(includeKind))
  .rule((r) => {
    const { package: pkg, path, section } = g.v(adaptiveSectionRows, "lowSection");

    return r
      .match(adaptiveSectionRows, { package: pkg, path, section })
      .where(
        r.not(Node, {
          kind: sectionKind,
          package: pkg,
          parentKind: partKind,
          path,
          start: section,
        }),
      )
      .find({ cause: refusedFor("notTopLevel"), package: pkg, path, section });
  })
  .rule((r) => {
    const { package: pkg, path, section } = g.v(adaptiveSectionRows, "emptySection");

    return r
      .match(adaptiveSectionRows, { package: pkg, path, section })
      .where(r.not(Node, { kind: itemRefKind, package: pkg, parent: section, path }))
      .find({ cause: refusedFor("emptyPool"), package: pkg, path, section });
  })
  .rule((r) => {
    const { package: pkg, path, section } = g.v(adaptiveSectionRows, "unsetSection");

    return r
      .match(adaptiveSectionRows, { package: pkg, path, section })
      .where(
        r.not(adaptiveRefNodeRows, {
          package: pkg,
          path,
          role: AdaptiveRefRole.handle("settings"),
          section,
        }),
      )
      .find({ cause: refusedFor("noSettings"), package: pkg, path, section });
  })
  .rule((r) => {
    const { package: pkg, path, section, start } = g.v(adaptiveRefNodeRows, "outsideRef");

    return r
      .match(adaptiveRefNodeRows, { package: pkg, path, section, start })
      .where(r.not(ReferencePath, { name: "href", package: pkg, path, start }))
      .find({ cause: refusedFor("configOutside"), package: pkg, path, section });
  })
  .rule(targetRootRule("usagedata", usageDataRootKind, "usagedataNotUsageData"))
  .rule(targetRootRule("metadata", qtiMetadataRootKind, "metadataNotQtiMetadata"))
  .rule((r) => {
    const { package: pkg, path, section, start } = g.v(adaptivePoolItemRows, "unscored");

    return r
      .match(adaptivePoolItemRows, { package: pkg, path, section, start })
      .match(ItemRefTrait, {
        package: pkg,
        path,
        start,
        trait: ItemTraitKind.handle("unscored"),
      })
      .find({ cause: refusedFor("scoreUndeclared"), package: pkg, path, section });
  });

/**
 * {@link adaptiveRefusalRows} as a relation of `Qti`: `AdaptiveRefusal (package, path, section,
 * cause)` (docs/cat/resources.md).
 */
export const AdaptiveRefusal = g.derived("AdaptiveRefusal", adaptiveRefusalRows);

/**
 * The documents that hold something a delivery of one test document cannot deliver as that one
 * document's item refs in order, by the document: a section ref or an include a section holds,
 * which place structure from another document (§7.5, §2.12); a selection with replacement, whose
 * draws repeat an item ref (§5.129.2); an adaptive section CAT 1.0 forbids as written
 * ({@link AdaptiveRefusal}); and an item ref that names no item (no `ItemRefTarget`), an LTI link
 * or an href outside the package (§5.6.5). Each is valid QTI, stored as written (conformance §4.4
 * lets a system leave valid material it does not deliver unaltered). An item ref that names another
 * package's item (spec reading `package-item-ref`) is delivered: its member is served from the
 * item's own package ({@link TestMember}'s `itemPackage`), sealed at its founding. An adaptive
 * section CAT admits is delivered: its members are still the test's item refs, each once, in the
 * order its engine stages them and its candidate is presented them, which no document order states
 * (reading `cat-selected-presented`), and the delivery level holds the rest (reading
 * `cat-linear-individual`, its registration's usability, reading `cat-pool-agreement`).
 */
const undeliverable = g
  .query(QtiBase)
  .rule((r) => {
    const { package: pkg, path } = g.v(Node, "assembling");

    return r.match(Node, { kind: sectionRefKind, package: pkg, path }).find({ package: pkg, path });
  })
  .rule((r) => {
    const { package: pkg, path } = g.v(Node, "assembling");

    return r
      .match(Node, { kind: includeKind, package: pkg, parentKind: sectionKind, path })
      .find({ package: pkg, path });
  })
  .rule((r) => {
    const { package: pkg, path } = g.v(adaptiveRefusalRows, "adaptive");

    return r.match(adaptiveRefusalRows, { package: pkg, path }).find({ package: pkg, path });
  })
  .rule((r) => {
    const { package: pkg, path } = g.v(sectionReplacementRows, "replacement");

    return r.match(sectionReplacementRows, { package: pkg, path }).find({ package: pkg, path });
  })
  .rule((r) => {
    const { package: pkg, path, start } = g.v(Node, "ref");

    return r
      .match(Node, { kind: itemRefKind, package: pkg, path, start })
      .where(r.not(ItemRefTarget, { package: pkg, path, start }))
      .find({ package: pkg, path });
  });

/**
 * The tests a delivery of their one document delivers exactly as written, by the test's document:
 * every member is an item ref of the test document that names an item document, of the package or
 * of another package ({@link TestMember}), each once, in document order but for an adaptive
 * section's, which its engine orders; no section of it selects with replacement, and every adaptive
 * section of it is one CAT 1.0 admits (no {@link AdaptiveRefusal}); and no section ref or section
 * include places structure from another document. A test that is not deliverable is still valid
 * QTI and stored: this is a reading of what a one-document delivery serves, never a law (owner,
 * 2026-11-20, J1).
 */
export const DeliverableTest = g.derived(
  "DeliverableTest",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, start, test } = g.v(testRootRows, "test");

    return r
      .match(testRootRows, { package: pkg, path, start, test })
      .where(r.not(undeliverable, { package: pkg, path }))
      .find({ package: pkg, path, start, test });
  }),
);

/**
 * The includes that hold an `xi:fallback`, by the include's place: an `xi:fallback` node whose
 * parent is the include ("The xi:fallback element can appear only as a child of an xi:include
 * element", XInclude 1.0 Second Edition §3.2).
 */
const fallbackIncludes = g.query(QtiBase).rule((r) => {
  const { package: pkg, parent, path } = g.v(Node, "fallback");

  return r
    .match(Node, { kind: fallbackKind, package: pkg, parent, path })
    .find({ package: pkg, path, start: parent });
});

/**
 * The hrefs of the includes whose path an entry holds and that hold no `xi:fallback`, by the
 * include's place: "Include target" holds each to its {@link SiteTarget}, a document of the package
 * (spec reading `include-target`). An include that holds a fallback and names an entry that is no
 * document meets a resource error, "Resources that are unavailable for any reason (for example the
 * resource doesn't exist ... the resource is determined through implementation-specific mechanisms
 * not to be XML ...) result in a resource error", and "When a resource error is encountered, the
 * xi:include element is replaced with the contents of the xi:fallback element" (XInclude 1.0 Second
 * Edition, §4.2 and §3.2): valid, so admitted, unplaced ({@link UnplacedInclude}).
 */
const PlacedIncludePath = g.derived(
  "PlacedIncludePath",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, start } = g.v(sitePaths, "href");

    return r
      .match(sitePaths, { entry: true, kind: includeKind, package: pkg, path, start })
      .where(r.not(fallbackIncludes, { package: pkg, path, start }))
      .find({ package: pkg, path, start });
  }),
);

/**
 * Each include of a valid package that places its target nowhere the database judged, by the
 * include's place, with its {@link UnplacedCause}: admitted and stored, never refused (QTI 3.0
 * Conformance §3: an application "must be able to ignore or remove the unsupported data"; §2.2:
 * an importer tells valid from invalid), and an item whose assembly holds one is no item a player
 * delivers (the Delivery verdict's to read):
 *
 * - `external`: an include whose href resolves outside the package, stored as written and never
 *   fetched (spec reading `include-target`), so neither its content nor the IDs it may hold are
 *   read;
 * - `fallback`: an include holding an `xi:fallback` whose href names an entry that is no document
 *   ({@link PlacedIncludePath}), which XInclude replaces by the fallback's content;
 * - `root`: an include whose target's root is a kind the composition splits by context, under a
 *   parent that admits only the split kind (`Inclusion.placement` `unplaced`, spec reading
 *   `fragment-root`);
 * - `context`: a site placing its target under another nearest interaction than the one the target's
 *   rows were judged under, its document's context (spec reading `fragment-placement`): one written
 *   element is one row, judged in one context. The site and the target's rows are neither both
 *   outside every interaction nor both in one interaction.
 */
export const UnplacedInclude = g.derived(
  "UnplacedInclude",
  g
    .query(QtiBase)
    .rule((r) => {
      const { package: pkg, path, start } = g.v(sites, "site");

      return r
        .match(sites, { external: true, kind: includeKind, package: pkg, path, start })
        .find({ cause: UnplacedCause.handle("external"), package: pkg, path, start });
    })
    .rule((r) => {
      const { package: pkg, path, start } = g.v(sitePaths, "href");

      return r
        .match(sitePaths, { entry: true, kind: includeKind, package: pkg, path, start })
        .match(fallbackIncludes, { package: pkg, path, start })
        .where(r.not(SiteTarget, { package: pkg, path, start }))
        .find({ cause: UnplacedCause.handle("fallback"), package: pkg, path, start });
    })
    .rule((r) => {
      const { package: pkg, path, start } = g.v(Inclusion, "inclusion");

      return r
        .match(Inclusion, { package: pkg, path, placement: "unplaced", start })
        .find({ cause: UnplacedCause.handle("root"), package: pkg, path, start });
    })
    .rule((r) => {
      const {
        nearest,
        nearestKind,
        package: pkg,
        path,
        start,
        targetNearest,
        targetNearestKind,
        targetNearestPath,
      } = g.v(SiteTarget, "target");

      return r
        .match(SiteTarget, {
          nearest,
          nearestKind,
          package: pkg,
          path,
          start,
          targetNearest,
          targetNearestKind,
          targetNearestPath,
        })
        .where(
          r.and([
            r.or([r.ne(nearestKind, "document"), r.ne(targetNearestKind, "document")]),
            r.or([
              r.ne(path, targetNearestPath),
              r.ne(nearest, targetNearest),
              r.ne(nearestKind, targetNearestKind),
            ]),
          ]),
        )
        .find({ cause: UnplacedCause.handle("context"), package: pkg, path, start });
    }),
);

/**
 * The `parse` of each include that writes an `xpointer`, by the include's place: "Include parse"
 * holds it to `xml`, since "The xpointer attribute must not be present when parse="text""
 * (XInclude 1.0 Second Edition, §3.1).
 */
const PointerParse = g.derived(
  "PointerParse",
  g.query(QtiBase).rule((r) => {
    const { package: pkg, path, start, value, valueDigest } = g.v(parses, "parse");

    return r
      .match(parses, { package: pkg, path, start, value, valueDigest })
      .match(xpointers, { package: pkg, path, start })
      .find({ package: pkg, path, start, value, valueDigest });
  }),
);

/**
 * The test and bank overlays' rules over their node, each named by its law:
 *
 * - **"E1 derived":** a name is a test part's, a section's or an item ref's;
 * - **"Include parse":** an include that writes an `xpointer` is parsed as XML
 *   ({@link PointerParse});
 * - **"Stimulus ref key"** and **"Structure identifier":** a stimulus ref's identifier is one ref's
 *   in its item ({@link StimulusRef}), and a name one element's in its document ({@link Named}),
 *   each derived from its element's identifier, as the sites are from the includes pantry reads
 *   (`sites`, `#pantry/qti/overlay-queries/sites.ts`);
 * - **"Selection bound"** (§5.129.1, reading `selection-without-replacement`) and **"Selection
 *   required"** (§4.2.2, §5.6.2);
 * - **"Branch target"** and **"Branch forward"** (§5.23, §5.98, reading `branch-rule-targets`): each
 *   branch rule that names no exit names an element it may jump to, after its source;
 * - **"Section identifier target"** (§7.27.1, §7.28.1, §7.39.1): a `section-identifier` names a
 *   section of its document's test;
 * - **"Weighted base"** (§7.39.5, reading `weighted-test-variables`): a weighted test variables
 *   writes no `base-type` but float;
 * - **"Weight key"** (§7.50.1, reading `identifier-names-one-variable`'s reasoning): no two weights
 *   of one item ref share an identifier;
 * - **"Variable mapping source"** and **"Variable mapping target"** (§7.48, readings
 *   `variable-mapping-target` and `mapping-and-default-names`);
 * - **"Template default target"** (§5.152.1, readings `template-default` and
 *   `mapping-and-default-names`): a template default's item ref names an item, and its
 *   `template-identifier` a template declaration of that item.
 * - **"Foreign item ref resolved"**, **"Own item ref resolved"** and **"Item ref target named"**
 *   (reading `package-item-ref`): every `PackageItemRef` is an `ItemRefTarget` on all five fields
 *   ({@link PackageItemRefSource}), every `ItemRefDocument` one at its element whose `itemPackage`
 *   is its own package and whose `itemPath` is its target ({@link ItemRefDocumentSource}), and
 *   every stored `ItemRefTarget` is of an item ref that names an item ({@link NamingItemRef}), so
 *   the stored item of an item ref is exactly the one its own document or its `qti-package:` href
 *   names. Each is a rule over a query, judged at the COMMIT, since the publish writes the stored
 *   item in its second stratum, after its sources.
 * - **"Trait of its item"** and **"Every trait stated"**: an item ref's stored traits
 *   (`ItemRefTrait`) are exactly the traits of the item it names ({@link ItemTrait}), each way one
 *   containment: every trait stated is its item's ({@link ItemRefTraitItem}), and every trait of
 *   its item is stated ({@link ItemRefItemTrait}).
 */
export const testOverlayLawsByName = {
  "Branch forward": declared("Branch forward", [
    g.contained(
      g.on(ResolvedBranchRule, "package", "assembly", "instance", "start"),
      g.on(ForwardBranchRule, "package", "assembly", "instance", "start"),
    ),
  ]),
  "Branch target": declared("Branch target", [
    g.contained(
      g.on(BranchResolution, "package", "assembly", "instance", "start"),
      g.on(ResolvedBranchRule, "package", "assembly", "instance", "start"),
    ),
  ]),
  "E1 derived": declared("E1 derived", [
    g.check("E1_derived", StructureNode, (n) => n.in(n.kind, namedKinds)),
  ]),
  "Every trait stated": declared("Every trait stated", [
    g.contained(
      g.on(ItemRefItemTrait, "package", "path", "start", "trait"),
      g.on(ItemRefTrait, "package", "path", "start", "trait"),
    ),
  ]),
  "Foreign item ref resolved": declared("Foreign item ref resolved", [
    g.contained(
      g.on(PackageItemRefSource, "package", "path", "start", "itemPackage", "itemPath"),
      g.on(ItemRefTarget, "package", "path", "start", "itemPackage", "itemPath"),
    ),
  ]),
  "Include parse": declared("Include parse", [
    g.check("Include_parse", PointerParse, (p) => p.ne(p.value, "text")),
  ]),
  "Include target": declared("Include target", [
    g.contained(
      g.on(PlacedIncludePath, "package", "path", "start"),
      g.on(SiteTarget, "package", "path", "start"),
    ),
  ]),
  "Item ref target named": declared("Item ref target named", [
    g.contained(
      g.on(ItemRefTarget, "package", "path", "start"),
      g.on(NamingItemRef, "package", "path", "start"),
    ),
  ]),
  "Key text bound": declared("Key text bound", [
    g.check("Key_text_bound", TestIdentifierBytes, (t) => t.le(t.bytes, identifierBytes)),
    g.check("Key_text_bound", Named, (n) => n.le(n.bytes, identifierBytes)),
    g.check("Key_text_bound", StimulusRef, (n) => n.le(n.bytes, identifierBytes)),
  ]),
  "Own item ref resolved": declared("Own item ref resolved", [
    g.contained(
      g.on(ItemRefDocumentSource, "package", "path", "start", "target"),
      g.on(
        g.select(ItemRefTarget, (t) => t.eq(t.itemPackage, t.package)),
        "package",
        "path",
        "start",
        "itemPath",
      ),
    ),
  ]),
  "Section identifier target": declared("Section identifier target", [
    g.contained(
      g.on(PlacedFilter, "package", "assembly", "path", "start"),
      g.on(FilteredSection, "package", "assembly", "path", "start"),
    ),
    g.key(g.on(FilteredSection, "package", "assembly", "path", "start")),
  ]),
  "Selection bound": declared("Selection bound", [
    g.contained(
      g.on(SelectionWithoutReplacement, "package", "path", "section"),
      g.on(BoundedSelection, "package", "path", "section"),
    ),
  ]),
  "Selection required": declared("Selection required", [
    g.contained(
      g.on(RequiredParts, "package", "path", "section"),
      g.on(RequirementMet, "package", "path", "section"),
    ),
  ]),
  "Stimulus ref key": declared("Stimulus ref key", [
    g.key(g.on(StimulusRef, "package", "path", "identifier")),
  ]),
  "Structure identifier": declared("Structure identifier", [
    g.key(g.on(Named, "package", "path", "identifier")),
  ]),
  "Template default target": declared("Template default target", [
    g.contained(
      g.on(PackagedTemplateDefault, "package", "path", "ref"),
      g.on(ItemRefDocument, "package", "path", "start"),
    ),
    g.contained(
      g.on(ItemTemplateDefault, "itemPackage", "item", "template"),
      g.on(templateNames, "package", "path", "identifier"),
    ),
  ]),
  "Test name key": declared("Test name key", [
    g.key(g.on(AnchoredName, "package", "assembly", "anchor", "identifier")),
    g.key(g.on(AssembledName, "package", "assembly", "identifier")),
  ]),
  "Trait of its item": declared("Trait of its item", [
    g.contained(
      g.on(ItemRefTraitItem, "itemPackage", "itemPath", "trait"),
      g.on(ItemTrait, "package", "path", "trait"),
    ),
  ]),
  "Variable mapping source": declared("Variable mapping source", [
    g.contained(
      g.on(ItemMapping, "itemPackage", "item", "source"),
      g.on(outcomeNames, "package", "path", "identifier"),
    ),
  ]),
  "Variable mapping target": declared("Variable mapping target", [
    g.check("Variable_mapping_target", VariableMapping, (m) =>
      m.not(m.in(m.target, itemSessionVariables)),
    ),
    g.contained(
      g.on(ItemMapping, "package", "path", "start"),
      g.on(FreeMappingTarget, "package", "path", "start"),
    ),
  ]),
  "Weighted base": declared("Weighted base", [
    g.check("Weighted_base", WeightedBaseType, (w) => w.eq(w.value, "float")),
  ]),
} as const;

/**
 * The queries of this module, each carrying its own name.
 */
export const testOverlayRelations = [
  TestIdentifierBytes,
  DeliverableTest,
  AdaptiveSection,
  AdaptiveRef,
  AdaptiveRefTarget,
  AdaptivePoolItem,
  AdaptiveRefusal,
  AnchoredName,
  AssembledName,
  BranchResolution,
  FilteredSection,
  PlacedFilter,
  BoundedSelection,
  ForwardBranchRule,
  FreeMappingTarget,
  ItemMapping,
  ItemRefCategory,
  ItemRefSection,
  ItemTrait,
  ItemRefTraitItem,
  ItemRefItemTrait,
  NamingItemRef,
  PackageItemRefSource,
  ItemRefDocumentSource,
  ItemTemplateDefault,
  LateSubmission,
  MaxAttempts,
  MaxTime,
  MinTime,
  NamedItemRef,
  NamedPackageItemRef,
  Named,
  PackagedTemplateDefault,
  PlacedIncludePath,
  PointerParse,
  RequiredParts,
  RequirementMet,
  ResolvedBranchRule,
  SectionReplacement,
  SectionSelection,
  SectionShuffle,
  SelectionWithoutReplacement,
  SessionControl,
  StructureNode,
  TestMember,
  TestPart,
  TestRoot,
  UnplacedInclude,
  VariableMapping,
  WeightValue,
  WeightedBaseType,
  StimulusRef,
] as const;

/**
 * The rules of this module, {@link testOverlayLawsByName} flattened.
 */
export const testOverlayLaws = Object.values(testOverlayLawsByName).flat();
