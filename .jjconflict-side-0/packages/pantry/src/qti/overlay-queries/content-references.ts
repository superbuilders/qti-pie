/**
 * An item's or a test's own content references as the database derives them (spec readings
 * `ncname-names` and `feedback-and-printed-variable-names`): each attribute of a class's names on
 * its kinds, in a document whose references resolve in its own declarations ({@link
 * referringRoots}), whose value names a variable, an NCName ({@link namePattern}). Any other value
 * names nothing, and its value domain refuses it alone.
 *
 * Each class's query (`rows` of {@link contentReferences}) is what a rule over `QtiBase` or
 * `QtiViews` reads; its relation (`own`) is the same rows as a relation of `Qti`, which the
 * class's law judges beside its fragments' names and their placements' references
 * (`#pantry/qti/interactions.ts`).
 */
import * as g from "@bjornpagen/grizzle";
import { pipe, Record as Rec } from "effect";
import { QtiBase } from "#pantry/qti/base.ts";
import { namePattern } from "#pantry/qti/declarations.ts";
import {
  FragmentContextName,
  FragmentContextRef,
  FragmentFeedbackName,
  FragmentFeedbackRef,
  FragmentPrintedName,
  FragmentPrintedRef,
  FragmentTemplateName,
  FragmentTemplateRef,
  InteractionAttribute,
  namesAllowedBuiltIn,
} from "#pantry/qti/interactions.ts";
import { declared } from "#pantry/qti/law-entries.ts";
import { identifierBytes, keyedIdentifier } from "#pantry/qti/limits.ts";
import { references, referringRoots } from "#pantry/vocab/terms/interactions.ts";

/**
 * One class's attributes and the kinds that carry them.
 */
type ReferenceClass = (typeof references)[keyof typeof references];

/**
 * One class's own references: each attribute of the class's names on its kinds, in an item or a
 * test, whose value is an NCName, its value collapsed and keyed, beside its document's root kind,
 * the root of the assembly an own reference resolves in.
 *
 * @param reference - The class.
 * @returns The query.
 */
const ownOf = (reference: ReferenceClass) =>
  g.query(QtiBase).rule((r) => {
    const {
      kind,
      name,
      package: pkg,
      path,
      rootKind,
      start,
      value,
    } = g.v(InteractionAttribute, "reference");

    return r
      .match(InteractionAttribute, { kind, name, package: pkg, path, rootKind, start, value })
      .where(r.in(name, reference.attributes))
      .where(r.in(kind, reference.kinds))
      .where(r.in(rootKind, referringRoots))
      .where(g.Text.matches(value, namePattern))
      .find({
        assemblyKind: rootKind,
        attribute: name,
        bytes: g.Text.octetLength(value),
        identifier: keyedIdentifier(value),
        kind,
        package: pkg,
        path,
        start,
      });
  });

/**
 * A printed variable's own references of one of its two classes, read whole.
 */
const printedOwn = ownOf(references.printed);

/**
 * A printed variable's `base` and `index` references.
 */
const variableOwn = ownOf(references.variable);

/**
 * A feedback element's outcome, by its element's place and `outcome-identifier`.
 */
export const feedbackRefs = ownOf(references.feedback);

/**
 * A template element's or a choice's template variable, by its element's place and
 * `template-identifier`.
 */
export const templateRefs = ownOf(references.template);

/**
 * The variable a printed variable prints, by its element's place and `identifier`, and the
 * variable its `base` or `index` names where that value is a name.
 */
export const printedRefs = g
  .query(QtiBase)
  .rule((r) => {
    const ref = g.v(printedOwn, "printed");

    return r.match(printedOwn, ref).find(ref);
  })
  .rule((r) => {
    const ref = g.v(variableOwn, "variable");

    return r.match(variableOwn, ref).find(ref);
  });

/**
 * The context variable a PCI's `qti-context-variable` binds, by its element's place and
 * `identifier`.
 */
export const contextRefs = ownOf(references.context);

/**
 * {@link feedbackRefs} as a relation of `Qti`.
 */
export const FeedbackRef = g.derived("FeedbackRef", feedbackRefs);

/**
 * {@link templateRefs} as a relation of `Qti`.
 */
export const TemplateRef = g.derived("TemplateRef", templateRefs);

/**
 * {@link printedRefs} as a relation of `Qti`.
 */
export const PrintedVariableRef = g.derived("PrintedVariableRef", printedRefs);

/**
 * {@link contextRefs} as a relation of `Qti`.
 */
export const ContextRef = g.derived("ContextRef", contextRefs);

/**
 * The content references, each under the law that resolves it: `check`, the law's check; `own`,
 * the relation of an item's references, resolved in its own document's declarations, and `rows`,
 * its query; `names`, the relation of a fragment's names; and `placed`, the relation that resolves
 * those names under each placement, in its assembly's declarations.
 */
export const contentReferences = {
  "Context variable reference": {
    check: "Context_variable_reference",
    names: FragmentContextName,
    own: ContextRef,
    placed: FragmentContextRef,
    rows: contextRefs,
  },
  "Feedback reference": {
    check: "Feedback_reference",
    names: FragmentFeedbackName,
    own: FeedbackRef,
    placed: FragmentFeedbackRef,
    rows: feedbackRefs,
  },
  "Printed variable reference": {
    check: "Printed_variable_reference",
    names: FragmentPrintedName,
    own: PrintedVariableRef,
    placed: FragmentPrintedRef,
    rows: printedRefs,
  },
  "Template reference": {
    check: "Template_reference",
    names: FragmentTemplateName,
    own: TemplateRef,
    placed: FragmentTemplateRef,
    rows: templateRefs,
  },
} as const;

/**
 * A content reference of {@link contentReferences}.
 */
export type ContentReferenceOf = (typeof contentReferences)[keyof typeof contentReferences];

/**
 * State one content reference's law over its own references, the half no query reads and no
 * stored relation holds: an own reference that names a built-in of its root names one it may. Its
 * placed half is `#pantry/qti/interactions.ts`'s, and its resolution
 * `#pantry/qti/overlay-queries/reference.ts`'s.
 *
 * @param reference - The content reference.
 * @returns The law's statements.
 */
const contentReferenceLaws = ({ check: rule, own }: ContentReferenceOf) => [
  g.check(rule, own, namesAllowedBuiltIn),
];

/**
 * "Key text bound" over each own reference's name: its UTF-8 bytes within `identifierBytes`, so
 * the cast's empty arm never stands.
 */
const ownKeyTextBound = declared(
  "Key text bound",
  Object.values(contentReferences).map(({ own }) =>
    g.check("Key_text_bound", own, (o) => o.le(o.bytes, identifierBytes)),
  ),
);

/**
 * The own references' derived relations, each carrying its own name.
 */
export const contentReferenceRelations = [
  ContextRef,
  FeedbackRef,
  PrintedVariableRef,
  TemplateRef,
] as const;

/**
 * The content references' laws, by the law each states.
 */
export const contentReferenceLawsByName = {
  ...pipe(
    contentReferences,
    Rec.map((reference, name) => declared(name, contentReferenceLaws(reference))),
  ),
  "Key text bound": ownKeyTextBound,
} as const;
