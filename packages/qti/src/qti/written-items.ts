/**
 * Hand-written packages for pantry's database suites over design T's `Qti`: a QTI 3.0.1 choice item
 * and the facts its text states, read off it by hand, so a suite's oracle is the item as written,
 * not the extractor.
 *
 * @module
 */
import * as gRun from "@bjornpagen/grizzle/run";
import { nameHexOf } from "#qti/qti/limits.ts";

/**
 * A one-document package's digest as admission writes it: the SHA-256 of its sorted (path, entry
 * digest) list, here the one document's, spelled `<path> <hex digest>`.
 *
 * @param text - The document's text, a test's stored at `t.xml` and an item's at `i.xml`.
 * @returns The digest.
 */
const packageDigestOf = (text: string) => {
  const path = text.startsWith("<qti-assessment-test") ? "t.xml" : "i.xml";
  const entry = gRun.Sha256.toHex(gRun.Sha256.ofBytes(new TextEncoder().encode(text)));

  return gRun.Sha256.ofBytes(new TextEncoder().encode(`${path} ${entry}`));
};

/**
 * The text of a choice item named `identifier`, whose prompt is `prompt`: a response declared
 * identifier single, a SCORE float single, a choice interaction of two choices and standard
 * response processing.
 *
 * @param identifier - The item's identifier.
 * @param prompt - The prompt's text, plain letters.
 * @returns The item's canonical text.
 */
export const itemText = (identifier: string, prompt: string) =>
  [
    `<qti-assessment-item xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${identifier}" title="${identifier}" adaptive="false" time-dependent="false">`,
    `<qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>A</qti-value></qti-correct-response></qti-response-declaration>`,
    `<qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"/>`,
    `<qti-item-body><qti-choice-interaction response-identifier="RESPONSE" max-choices="1"><qti-prompt>${prompt}</qti-prompt>`,
    `<qti-simple-choice identifier="A">A</qti-simple-choice><qti-simple-choice identifier="B">B</qti-simple-choice>`,
    `</qti-choice-interaction></qti-item-body>`,
    `<qti-response-processing template="https://purl.imsglobal.org/spec/qti/v3p0/rptemplates/match_correct.xml"/>`,
    `</qti-assessment-item>`,
  ].join("\n");

/**
 * A run of `length` lowercase letters drawn by a fixed xorshift sequence: a prompt
 * lz4 cannot fold below PostgreSQL's TOAST threshold, so its item's text is stored out of line.
 *
 * @param length - The run's length.
 * @returns The letters.
 */
export const lettersOf = (length: number) => {
  let state = 2463534242;

  return Array.from({ length }, () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;

    return String.fromCharCode(97 + ((state >>> 0) % 26));
  }).join("");
};

/**
 * The facts of {@link itemText}'s item stored at `pkg`'s `i.xml`, every relation of
 * `insertItemWrite`, as the item's text states them, each element at a position that follows its
 * parent's and precedes its next sibling's, as a preorder numbering does: the database holds no
 * numbering law, only the keys and containments among the facts.
 *
 * @param pkg - The package's name.
 * @param identifier - The item's identifier, as {@link itemText} wrote it.
 * @param text - The item's text.
 * @returns The rows of one call.
 */
export const itemFacts = (pkg: gRun.Sha256, identifier: string, text: string) => {
  const place = { package: pkg, path: "i.xml" };

  return {
    Choice: [
      { ...place, identifier: "A", interaction: 7n, responseIdentifier: "RESPONSE", start: 9n },
      { ...place, identifier: "B", interaction: 7n, responseIdentifier: "RESPONSE", start: 11n },
    ],
    Content: [{ text }],
    CustomOperatorCall: [],
    CustomOperatorDefinition: [],
    CustomOperatorOperand: [],
    DeclarationName: [
      {
        ...place,
        cardinality: "single",
        declarationKind: "response",
        identifier: "RESPONSE",
        start: 2n,
      },
      {
        ...place,
        cardinality: "single",
        declarationKind: "outcome",
        identifier: "SCORE",
        start: 5n,
      },
    ],
    DigitalMaterial: [],
    Document: [
      {
        ...place,
        digest: gRun.Sha256.ofBytes(new TextEncoder().encode(text)),
        extractor: "t1",
        identifier,
        root: "item",
      },
    ],
    DocumentReference: [],
    Interaction: [
      {
        ...place,
        declarationKind: "response",
        kind: "qti-choice-interaction",
        responseIdentifier: "RESPONSE",
        start: 7n,
      },
    ],
    InteractionExpectedLength: [],
    InteractionExpectedLines: [],
    ItemMode: [
      {
        ...place,
        adaptive: false,
        hasAutoplay: false,
        hasPartialCredit: false,
        hasTemplateProcessing: false,
        root: "item",
        timeDependent: false,
      },
    ],
    Media: [],
    MediaReference: [],
    NormalMaximum: [],
    OperandLiteral: [],
    OperandVariable: [],
    OutcomeExternalScored: [],
    OutcomeHiddenFromCandidate: [],
    Package: [{ digest: packageDigestOf(text), package: pkg }],
    RubricBlockView: [],
    Scope: [{ ...place, scopeKind: "item", start: 1n }],
    ScorerRubric: [],
    TypedDeclarationName: [
      {
        ...place,
        baseType: "identifier",
        cardinality: "single",
        declarationKind: "response",
        identifier: "RESPONSE",
        start: 2n,
      },
      {
        ...place,
        baseType: "float",
        cardinality: "single",
        declarationKind: "outcome",
        identifier: "SCORE",
        start: 5n,
      },
    ],
    UncountingEndAttempt: [],
  } as const;
};

/**
 * The text of a one-part test named `identifier` whose one section holds one member, `i`, a
 * `qti-package:` reference to the item `i.xml` of `itemPackage`, and whose outcome processing sets
 * its `TOTAL` to the member's `variable`.
 *
 * @param identifier - The test's identifier.
 * @param itemPackage - The package of the member's item.
 * @param variable - The name the outcome processing reads through the member, `i.<variable>`.
 * @returns The test's canonical text.
 */
export const testText = (identifier: string, itemPackage: gRun.Sha256, variable: string) =>
  [
    `<qti-assessment-test xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0" identifier="${identifier}" title="${identifier}">`,
    `<qti-outcome-declaration identifier="TOTAL" cardinality="single" base-type="float"/>`,
    `<qti-test-part identifier="P" navigation-mode="linear" submission-mode="individual">`,
    `<qti-assessment-section identifier="S" title="S" visible="true">`,
    `<qti-assessment-item-ref identifier="i" href="qti-package:${nameHexOf(itemPackage)}/i.xml"/>`,
    `</qti-assessment-section></qti-test-part>`,
    `<qti-outcome-processing><qti-set-outcome-value identifier="TOTAL"><qti-variable identifier="i.${variable}"/></qti-set-outcome-value></qti-outcome-processing>`,
    `</qti-assessment-test>`,
  ].join("\n");

/**
 * The facts of {@link testText}'s test stored at `pkg`'s `t.xml`, every relation of
 * `insertTestWrite`, as the test's text states them: its root, part, section and member as scopes,
 * its outcome declaration, its member's external reference into `itemPackage`, and the member's
 * read of `variable`, which "Variable declared" holds to a declaration of the item. The item, as
 * {@link itemText} writes it, has no trait.
 *
 * @param pkg - The test's package.
 * @param identifier - The test's identifier, as {@link testText} wrote it.
 * @param text - The test's text.
 * @param itemPackage - The package of the member's item.
 * @param variable - The name the outcome processing reads through the member.
 * @returns The rows of one call.
 */
export const testFacts = (
  pkg: gRun.Sha256,
  identifier: string,
  text: string,
  itemPackage: gRun.Sha256,
  variable: string,
) => {
  const place = { package: pkg, path: "t.xml" };

  return {
    AdaptivePoolItem: [],
    AdaptiveRef: [],
    AdaptiveRefTarget: [],
    AdaptiveSection: [],
    Content: [{ text }],
    CustomOperatorCall: [],
    CustomOperatorDefinition: [],
    CustomOperatorOperand: [],
    DeclarationName: [
      {
        ...place,
        cardinality: "single",
        declarationKind: "outcome",
        identifier: "TOTAL",
        start: 2n,
      },
    ],
    DigitalMaterial: [],
    Document: [
      {
        ...place,
        digest: gRun.Sha256.ofBytes(new TextEncoder().encode(text)),
        extractor: "t1",
        identifier,
        root: "test",
      },
    ],
    DocumentReference: [{ ...place, kind: "itemRef", name: "href", scope: "external", start: 5n }],
    ForeignPrefixedRead: [
      { ...place, document: "i.xml", identifier: variable, itemPackage, member: 5n, start: 8n },
    ],
    ItemRefSection: [{ ...place, identifier: "S", section: 4n, start: 5n }],
    ItemRefTrait: [],
    LateSubmission: [],
    MaxAttempts: [],
    MaxTime: [],
    Media: [],
    MediaReference: [],
    MinTime: [],
    NormalMaximum: [],
    OperandLiteral: [],
    OperandVariable: [],
    OutcomeExternalScored: [],
    OutcomeHiddenFromCandidate: [],
    Package: [{ digest: packageDigestOf(text), package: pkg }],
    PackagedReference: [],
    RubricBlockView: [],
    Scope: [
      { ...place, scopeKind: "test", start: 1n },
      { ...place, scopeKind: "part", start: 3n },
      { ...place, scopeKind: "section", start: 4n },
      { ...place, scopeKind: "member", start: 5n },
    ],
    ScorerRubric: [],
    Section: [
      { ...place, identifier: "S", ordinal: 0n, part: 3n, scopeKind: "section", start: 4n },
    ],
    SectionShuffle: [],
    SessionControl: [],
    Subsection: [],
    TestIdentifier: [
      { ...place, identifier: "P", scopeKind: "part", start: 3n },
      { ...place, identifier: "S", scopeKind: "section", start: 4n },
      { ...place, identifier: "i", scopeKind: "member", start: 5n },
    ],
    TestMember: [
      {
        ...place,
        document: "i.xml",
        item: "i",
        itemPackage,
        k: 0n,
        kind: "itemRef",
        name: "href",
        part: 3n,
        root: "item",
        scopeKind: "member",
        section: 4n,
        start: 5n,
      },
    ],
    TestPart: [
      {
        ...place,
        navigation: "linear",
        ordinal: 0n,
        part: "P",
        parts: 1n,
        scopeKind: "part",
        start: 3n,
        submission: "individual",
      },
    ],
    TestPartTitle: [],
    TestRoot: [{ ...place, parts: 1n, root: "test", start: 1n, test: identifier }],
    TypedDeclarationName: [
      {
        ...place,
        baseType: "float",
        cardinality: "single",
        declarationKind: "outcome",
        identifier: "TOTAL",
        start: 2n,
      },
    ],
    UndeliverableTest: [],
    UnlimitedAttempts: [],
  } as const;
};
