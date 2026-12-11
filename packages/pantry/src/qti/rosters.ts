/**
 * The closed constants of design T's `Qti` (design.md §(a), "Rosters"): every roster a stored fact
 * holds a code of, the closed relations its laws read, and the two text types every module shares.
 * The markup's own grammar (content models, value domains, MathML, SSML, HTML) is no constant of
 * the database: the host's admission judges it before any row is written (`src/grammar/`).
 *
 * Every handle list is in the order its codes are drawn: codes are history, so a handle is
 * appended, never moved, and `grizzle generate` refuses a reorder of an ordered roster.
 *
 * @module
 */
import * as g from "@bjornpagen/grizzle";
import { configurationMediaTypes } from "#pantry/qti/configuration-media-policy.ts";
import { kindedMediaTypes } from "#pantry/qti/kinded-media-policy.ts";
import { extensionMediaTypes } from "#pantry/qti/media-policy.ts";
import { entryOf } from "#pantry/vocab/laws.ts";

/**
 * Grizzle's contract `natural`, a bigint never below zero, with its law's entry: the type of every
 * element's preorder position (`start`), every ordinal and every count a fact holds.
 */
export const natural = g.law(entryOf("Fact position"), g.natural);

/**
 * A run of XML 1.0's `Char`, tabs, line feeds and carriage returns included.
 *
 * @see {@link https://www.w3.org/TR/xml/#NT-Char | XML 1.0, Char}
 */
const charsPattern = "^[\\t\\n\\r\\u{20}-\\u{D7FF}\\u{E000}-\\u{FFFD}\\u{10000}-\\u{10FFFF}]*$";

/**
 * Any text a document holds as character data or an attribute's value: a run of XML `Char`s. Every
 * byte-bounded text a fact holds cuts this language (`#pantry/qti/limits.ts`). One declaration, so
 * grizzle analyzes the pattern once.
 */
export const Chars = g.law(entryOf("XML production"), g.str.regex(charsPattern));

/**
 * What a document's root element is: an assessment item, a stimulus or an assessment test. A
 * manifest is no document of `Document`: a multi-document package's manifest is a
 * `PackageManifest` text alone. Ordered, though nothing compares roots: a derived relation over a
 * key that holds one (Timeback's current version, keyed by its document's kind) needs an order.
 */
export const DocumentRoot = g.closed.ordered("DocumentRoot", ["item", "stimulus", "test"]);

/**
 * The roots whose documents declare variables and hold processing: items and tests (QTI 3.0.1
 * §4.5, §5.98). The extractor writes declaration and processing facts under these alone (Neon r2
 * A-4); the database keys each fact by its document and holds no root column on it.
 */
export const processingRoots = ["item", "test"] as const;

/**
 * QTI's base types, each spelled as its lexical form, in the order pantry has always coded them. A
 * record has none ("Variables with record cardinality have no base-type", QTI 3.0.1 Table 4.5.3),
 * so no handle stands for its absence: a record's declaration has no `TypedDeclarationName`.
 */
export const BaseType = g.closed.ordered("BaseType", [
  "boolean",
  "integer",
  "float",
  "string",
  "identifier",
  "uri",
  "duration",
  "point",
  "pair",
  "directedPair",
  "file",
]);

/**
 * A `BaseType` handle.
 */
export type BaseTypeHandle = (typeof BaseType.handles)[number];

/**
 * A variable's cardinality, each spelled as its lexical form (QTI 3.0.1 Table 4.5.3).
 */
export const Cardinality = g.closed.ordered("Cardinality", [
  "single",
  "multiple",
  "ordered",
  "record",
]);

/**
 * A `Cardinality` handle.
 */
export type CardinalityHandle = (typeof Cardinality.handles)[number];

/**
 * The base type an operand of a custom operator has as the registry fits it: a base type, or
 * `unknown`, where its type is decided only when it runs, or `any`, where it may be any.
 */
export const ValueBase = g.closed.ordered("ValueBase", [...BaseType.handles, "unknown", "any"]);

/**
 * The cardinality an operand of a custom operator has as the registry fits it: a cardinality, or
 * `unknown` and `any` as {@link ValueBase} reads them.
 */
export const ValueCardinality = g.closed.ordered("ValueCardinality", [
  ...Cardinality.handles,
  "unknown",
  "any",
]);

/**
 * The kind of a variable declaration, by the element that declares it (QTI 3.0.1 §4.5).
 */
export const DeclarationKind = g.closed.ordered("DeclarationKind", [
  "context",
  "response",
  "template",
  "outcome",
]);

/**
 * The processing a custom operator call stands in: response, outcome or template processing.
 */
export const ExpressionLanguage = g.closed.ordered("ExpressionLanguage", [
  "response",
  "outcome",
  "template",
]);

/**
 * What a custom operator's operand is, by its element: a base value, a null, a multiple or ordered
 * container, a variable's default, a variable, or any other expression.
 */
export const OperandKind = g.closed.ordered("OperandKind", [
  "baseValue",
  "null",
  "multiple",
  "ordered",
  "default",
  "variable",
  "other",
]);

/**
 * The interactions of QTI 3.0.1, each named by its element's local name.
 */
export const InteractionKind = g.closed.unordered("InteractionKind", [
  "qti-associate-interaction",
  "qti-choice-interaction",
  "qti-custom-interaction",
  "qti-drawing-interaction",
  "qti-end-attempt-interaction",
  "qti-extended-text-interaction",
  "qti-gap-match-interaction",
  "qti-graphic-associate-interaction",
  "qti-graphic-gap-match-interaction",
  "qti-graphic-order-interaction",
  "qti-hotspot-interaction",
  "qti-hottext-interaction",
  "qti-inline-choice-interaction",
  "qti-match-interaction",
  "qti-media-interaction",
  "qti-order-interaction",
  "qti-portable-custom-interaction",
  "qti-position-object-interaction",
  "qti-select-point-interaction",
  "qti-slider-interaction",
  "qti-text-entry-interaction",
  "qti-upload-interaction",
]);

/**
 * A test part's navigation mode (QTI 3.0.1 §5.159.4, `NavigationModeEnum`).
 */
export const NavigationMode = g.closed.unordered("NavigationMode", ["linear", "nonlinear"]);

/**
 * A test part's submission mode (QTI 3.0.1 §5.159.5, `SubmissionModeEnum`).
 */
export const SubmissionMode = g.closed.unordered("SubmissionMode", ["individual", "simultaneous"]);

/**
 * The boolean settings of an item session control (QTI 3.0.1 §5.80), each named by its attribute.
 * `max-attempts` is a number, stored apart (`MaxAttempts`).
 */
export const SessionSetting = g.closed.unordered("SessionSetting", [
  "allow-comment",
  "allow-review",
  "allow-skipping",
  "show-feedback",
  "show-solution",
  "validate-responses",
]);

/**
 * The type a media entry is served as: every type of the player's media policy
 * (`#pantry/qti/media-policy.ts`, `#pantry/qti/kinded-media-policy.ts` and
 * `#pantry/qti/configuration-media-policy.ts`), which admission holds each media entry to before it
 * is stored; or `withheld`, an entry no document references that the policy serves as no type (a
 * stylesheet, a schema, an HTML page), stored so an export round-trips and served to no one. A
 * referenced entry the policy does not serve is refused at admission (`media-policy-type`).
 */
export const MediaType = g.closed.unordered("MediaType", [
  "application/json",
  "application/pdf",
  "audio/mp4",
  "audio/mpeg",
  "audio/ogg",
  "audio/wav",
  "audio/webm",
  "image/avif",
  "image/bmp",
  "image/gif",
  "image/jpeg",
  "image/png",
  "image/svg+xml",
  "image/webp",
  "text/javascript",
  "text/vtt",
  "video/mp4",
  "video/ogg",
  "video/webm",
  "withheld",
] as const satisfies readonly (ServedType | "withheld")[]);

/**
 * A type the player's media policy serves a file as.
 */
type ServedType =
  | (typeof extensionMediaTypes)[keyof typeof extensionMediaTypes]
  | (typeof configurationMediaTypes)[keyof typeof configurationMediaTypes]
  | keyof typeof kindedMediaTypes;

/**
 * The extractor that wrote a document's facts: one deterministic function of the canonical text
 * and its location, so a changed extractor is a new handle and never leaves stale facts under a
 * document an older one wrote (design.md §(a), principle 6).
 */
export const ExtractorVersion = g.closed.ordered("ExtractorVersion", ["t1"]);

/**
 * A view a rubric block is shown in (QTI 3.0.1 §5.122.1, `ViewEnum`).
 */
export const RubricView = g.closed.unordered("RubricView", [
  "author",
  "candidate",
  "proctor",
  "scorer",
  "testConstructor",
  "tutor",
]);

/**
 * Whether an outcome declared `external-scored` is scored by a human or by an external machine
 * (QTI 3.0.1 Table 4.5.7, `ExternalScoredEnum`).
 */
export const ExternalScored = g.closed.unordered("ExternalScored", ["human", "externalMachine"]);

/**
 * The attribute a document reference's href is written in: a stimulus or item reference's `href`.
 */
export const ReferenceAttribute = g.closed.unordered("ReferenceAttribute", ["href"]);

/**
 * A trait of an item a test member names, written at the test's publish from the item's own facts
 * (its `ItemMode`, `Interaction` and `TypedDeclarationName`): what delivery's cross-document rules
 * read without reading the item's package.
 */
export const ItemTraitKind = g.closed.unordered("ItemTraitKind", [
  "adaptive",
  "templateProcessing",
  "upload",
  "fileDeclaration",
  "unscored",
  "partialCredit",
  "autoplay",
]);

/**
 * The role of an adaptive section's reference (CAT 1.0): its engine's settings, its usage data or
 * its metadata.
 */
export const AdaptiveRefRole = g.closed.ordered("AdaptiveRefRole", [
  "settings",
  "usagedata",
  "metadata",
]);

/**
 * What a document reference is: a stimulus reference of an item, or an item reference of a test.
 */
export const ReferenceKind = g.closed.unordered("ReferenceKind", ["stimulusRef", "itemRef"]);

/**
 * Where a reference's href resolves: `entry`, a document of its own package; `external`, outside
 * the package, which a TimeBack version resolves by its stored key (`ReferenceTarget`); `document`,
 * a place in its own document.
 */
export const ReferenceScope = g.closed.unordered("ReferenceScope", [
  "entry",
  "external",
  "document",
]);

/**
 * The root a reference's target has, by the reference's kind: a stimulus reference names a
 * stimulus, an item reference an item.
 */
export const RefKindRoot = g.closed.relation(
  "RefKindRoot",
  { kind: g.closedId(ReferenceKind), root: g.closedId(DocumentRoot) },
  ["kind", "root"],
  [
    { kind: "itemRef", root: "item" },
    { kind: "stimulusRef", root: "stimulus" },
  ],
);

/**
 * What a scope-owning element is: an item's root, a test itself, a test part, a section, or a test
 * member (an item reference). Every time limit, session control and rubric block names one.
 */
export const ScopeKind = g.closed.ordered("ScopeKind", [
  "item",
  "test",
  "part",
  "section",
  "member",
]);

/**
 * The test-local rules a test breaks where the runtime does not deliver it: the ledger's 18
 * test-local delivery clauses (`delivery.ts`), pantry's own deliverable-test causes and delivery's
 * rules 23 and 24 (design.md §(a), "Delivery's undelivered checks"), judged at admission and stored
 * as sparse `UndeliverableTest` rows, so a delivered test is one negation probe.
 */
export const UndeliveredRule = g.closed.unordered("UndeliveredRule", [
  "test-undelivered-element",
  "test-section-rubric",
  "test-printed-variable",
  "test-time-limits-scope",
  "test-min-time-bound",
  "test-min-exceeds-max-time",
  "test-multipart-root-time-limits",
  "test-max-time-bound",
  "test-both-root-and-part-time-limits",
  "test-item-ref-control-outside-individual",
  "test-disallow-skipping",
  "test-allow-comment",
  "test-validate-responses-outside-individual",
  "test-max-attempts-value",
  "test-unlimited-attempts-outside-individual",
  "test-ordering-extension",
  "test-shuffle-nested-section",
  "test-shuffle-fixed-item-ref",
  "test-section-ref",
  "test-section-include",
  "test-adaptive-refused",
  "test-selection-with-replacement",
  "test-item-ref-unresolved",
  "test-adaptive-nonlinear",
  "test-adaptive-simultaneous",
]);

/**
 * Every roster and closed relation of `Qti`, each once.
 */
export const qtiRosters = [
  DocumentRoot,
  BaseType,
  Cardinality,
  ValueBase,
  ValueCardinality,
  DeclarationKind,
  ExpressionLanguage,
  OperandKind,
  InteractionKind,
  NavigationMode,
  SubmissionMode,
  SessionSetting,
  MediaType,
  ExtractorVersion,
  RubricView,
  ReferenceKind,
  ReferenceScope,
  RefKindRoot,
  ScopeKind,
  UndeliveredRule,
  ExternalScored,
  ReferenceAttribute,
  ItemTraitKind,
  AdaptiveRefRole,
] as const;
