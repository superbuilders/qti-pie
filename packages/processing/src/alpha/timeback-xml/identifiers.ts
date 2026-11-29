/**
 * Fallback `identifiers`: every variable an interaction binds is declared, with a base type the
 * interaction takes (QTI 3.0.1 IM §2.2.2, "All variables must be declared"; each interaction
 * class's response-identifier sentence). TimeBack's old service bound posted responses by
 * declaration and never checked a binding (beyond-qti-2 0f3d7b96, `process.ts:441-465`,
 * `bindResponses`), and compared an identifier response as normalized text
 * (`normalize-text.ts:18-40`), so a text entry bound to an identifier response graded as a text
 * comparison; the core refuses both (`response-binding`, `unknown-identifier`).
 *
 * This is STORE-DECLARE's content rule `identifiers` (rules/identifiers/rule.ts, sha256
 * 950d772012f3c65936725a96f448ad18d51f4e5cc9c6a7df1e8c44f13cc30f85) ported in its algorithm, each
 * fix a splice of the original text:
 *
 * - Text-response: an identifier response that only text interactions bind becomes
 *   `base-type="string"`, with the identifier base values of every operator that compares it and
 *   its own values that restate `base-type="identifier"`;
 * - Rebind: an interaction binding a response nothing declares, while exactly one declared response
 *   is bound by nothing and fits it, binds that response;
 * - Declare-response: the undeclared response of a Media or End Attempt interaction is declared.
 *
 * Like the rule, it renames no invalid identifier: every stored answer posts them as written.
 *
 * @module
 */
import { regex } from "arkregex";
import { ancestor, scan } from "#processing/alpha/timeback-xml/scan.ts";
import type { ScannedElement } from "#processing/alpha/timeback-xml/scan.ts";

/**
 * A run of XML white space.
 */
const whiteRun = regex("[\\t\\n\\r ]+", "g");

/**
 * A leading or trailing space.
 */
const edgeSpace = regex("^ | $", "g");

/**
 * A value collapsed as `xs:token` is.
 *
 * @param text - The value.
 * @returns It collapsed.
 */
const collapsed = (text: string): string => text.replace(whiteRun, " ").replace(edgeSpace, "");

/**
 * The elements that declare a variable.
 */
const declarations: ReadonlySet<string> = new Set([
  "qti-response-declaration",
  "qti-outcome-declaration",
  "qti-template-declaration",
  "qti-context-declaration",
]);

/**
 * The interactions that take text.
 */
const textInteractions: ReadonlySet<string> = new Set([
  "qti-text-entry-interaction",
  "qti-extended-text-interaction",
]);

/**
 * The response a class binds where QTI fixes its type (§5.92 Media, §5.53 End Attempt).
 */
const fixedBinding: ReadonlyMap<string, { readonly base: string; readonly cardinality: string }> =
  new Map([
    ["qti-media-interaction", { base: "integer", cardinality: "single" }],
    ["qti-end-attempt-interaction", { base: "boolean", cardinality: "single" }],
  ]);

/**
 * The cardinalities and base types each class binds.
 */
const binds: ReadonlyMap<
  string,
  { readonly bases: readonly string[]; readonly cardinalities: readonly string[] }
> = new Map([
  [
    "qti-text-entry-interaction",
    { bases: ["string", "integer", "float"], cardinalities: ["single"] },
  ],
  [
    "qti-extended-text-interaction",
    { bases: ["string", "integer", "float"], cardinalities: ["single", "multiple", "ordered"] },
  ],
  ["qti-choice-interaction", { bases: ["identifier"], cardinalities: ["single", "multiple"] }],
  ["qti-inline-choice-interaction", { bases: ["identifier"], cardinalities: ["single"] }],
  ["qti-hottext-interaction", { bases: ["identifier"], cardinalities: ["single", "multiple"] }],
  ["qti-hotspot-interaction", { bases: ["identifier"], cardinalities: ["single", "multiple"] }],
  ["qti-media-interaction", { bases: ["integer"], cardinalities: ["single"] }],
]);

/**
 * XML's NCName start characters.
 */
const nameStart =
  "A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\u{10000}-\\u{EFFFF}";

/**
 * An NCName, the whole text.
 */
const ncName = regex(
  `^[${nameStart}][${nameStart}\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$`,
  "u",
);

/**
 * A run of white space at a text's end.
 */
const trailingWhite = regex("[\\t\\n\\r ]*$");

/**
 * An edit: replace [start, end) with text.
 */
interface Edit {
  readonly end: number;
  readonly start: number;
  readonly text: string;
}

/**
 * Whether an element lies within another.
 *
 * @param element - The element.
 * @param top - The other.
 * @returns Whether it does.
 */
const within = (element: ScannedElement, top: ScannedElement): boolean => {
  for (let each = element.parent; each !== undefined; each = each.parent) {
    if (each === top) {
      return true;
    }
  }

  return false;
};

/**
 * An element's attribute's value, collapsed.
 *
 * @param element - The element.
 * @param name - The attribute.
 * @returns Its value, empty where unwritten.
 */
const collapsedOf = (element: ScannedElement, name: string): string =>
  collapsed(element.attrs.get(name)?.value ?? "");

/**
 * Whether a declaration is an identifier response only text interactions bind.
 *
 * @param declaration - The declaration.
 * @param by - The interactions binding it.
 * @returns Whether it is.
 */
const textOnly = (declaration: ScannedElement, by: readonly ScannedElement[]): boolean =>
  declaration.local === "qti-response-declaration" &&
  declaration.attrs.get("base-type")?.value === "identifier" &&
  by.length > 0 &&
  by.every((interaction) => textInteractions.has(interaction.local));

/**
 * The edits of a value of a declaration that restates `base-type="identifier"`.
 *
 * @param elements - The document's elements.
 * @param declaration - The declaration.
 * @returns The edits.
 */
const ownValues = (elements: readonly ScannedElement[], declaration: ScannedElement): Edit[] =>
  elements.flatMap((value) => {
    const base = value.attrs.get("base-type");

    return value.local === "qti-value" &&
      ancestor(value.parent, (local) => declarations.has(local)) === declaration &&
      base?.value === "identifier"
      ? [{ end: base.end, start: base.start, text: "string" }]
      : [];
  });

/**
 * The edits of the identifier base values every operator comparing a retyped response holds.
 *
 * @param elements - The document's elements.
 * @param retyped - The retyped responses.
 * @returns The edits.
 */
const comparedValues = (
  elements: readonly ScannedElement[],
  retyped: ReadonlySet<string>,
): Edit[] =>
  elements.flatMap((reader) => {
    const operator = reader.parent;
    if (
      (reader.local !== "qti-variable" && reader.local !== "qti-correct") ||
      operator === undefined ||
      !retyped.has(collapsedOf(reader, "identifier"))
    ) {
      return [];
    }

    return elements.flatMap((literal) => {
      const base = literal.attrs.get("base-type");

      return literal.local === "qti-base-value" &&
        base?.value === "identifier" &&
        within(literal, operator)
        ? [{ end: base.end, start: base.start, text: "string" }]
        : [];
    });
  });

/**
 * The edits of the text-response fix, and the responses it retypes.
 *
 * @param elements - The document's elements.
 * @param declared - The declarations by identifier.
 * @param boundBy - The interactions binding each response.
 * @param edit - Record an edit.
 * @returns The retyped responses.
 */
const textResponses = (
  elements: readonly ScannedElement[],
  declared: ReadonlyMap<string, ScannedElement>,
  boundBy: ReadonlyMap<string, readonly ScannedElement[]>,
  edit: (edit: Edit) => void,
): ReadonlySet<string> => {
  const retyped = new Set<string>();
  for (const [id, declaration] of declared) {
    const base = declaration.attrs.get("base-type");
    if (base === undefined || !textOnly(declaration, boundBy.get(id) ?? [])) {
      continue;
    }

    retyped.add(id);
    edit({ end: base.end, start: base.start, text: "string" });
    for (const each of ownValues(elements, declaration)) {
      edit(each);
    }
  }

  for (const each of retyped.size > 0 ? comparedValues(elements, retyped) : []) {
    edit(each);
  }

  return retyped;
};

/**
 * The document's facts the bindings fix reads.
 */
interface Bindings {
  readonly boundBy: ReadonlyMap<string, readonly ScannedElement[]>;
  readonly declared: ReadonlyMap<string, ScannedElement>;
  readonly interactions: readonly ScannedElement[];
  readonly retyped: ReadonlySet<string>;
}

/**
 * Whether a declaration fits what an interaction binds.
 *
 * @param bindings - The document's facts.
 * @param interaction - The interaction.
 * @param declaration - The declaration.
 * @returns Whether it fits.
 */
const fits = (
  bindings: Bindings,
  interaction: ScannedElement,
  declaration: ScannedElement,
): boolean => {
  const bound = binds.get(interaction.local);
  const base = bindings.retyped.has(collapsedOf(declaration, "identifier"))
    ? "string"
    : (declaration.attrs.get("base-type")?.value ?? "");

  return (
    bound !== undefined &&
    bound.cardinalities.includes(declaration.attrs.get("cardinality")?.value ?? "") &&
    bound.bases.includes(base)
  );
};

/**
 * The rebind and declare-response fixes: each interaction binding an undeclared response rebound
 * to the one unbound response that fits, or its response declared where QTI fixes its type.
 *
 * @param bindings - The document's facts.
 * @param edit - Record an edit.
 * @returns The declarations to insert.
 */
const bindingFixes = (bindings: Bindings, edit: (edit: Edit) => void): readonly string[] => {
  const { boundBy, declared, interactions } = bindings;
  const newDeclarations: string[] = [];
  const unbound = [...declared].filter(
    ([id, declaration]) => declaration.local === "qti-response-declaration" && !boundBy.has(id),
  );
  const [only] = unbound;
  const undeclaredBinders = interactions.filter(
    (interaction) => !declared.has(collapsedOf(interaction, "response-identifier")),
  );
  for (const interaction of undeclaredBinders) {
    const attribute = interaction.attrs.get("response-identifier");
    const response = collapsedOf(interaction, "response-identifier");
    const fixed = fixedBinding.get(interaction.local);
    if (
      attribute !== undefined &&
      only !== undefined &&
      unbound.length === 1 &&
      undeclaredBinders.length === 1 &&
      fits(bindings, interaction, only[1])
    ) {
      edit({ end: attribute.end, start: attribute.start, text: only[0] });
    } else if (
      fixed !== undefined &&
      ncName.test(response) &&
      !newDeclarations.some((each) => each.includes(`identifier="${response}"`))
    ) {
      newDeclarations.push(
        `<qti-response-declaration identifier="${response}" cardinality="${fixed.cardinality}" base-type="${fixed.base}"/>`,
      );
    }
  }

  return newDeclarations;
};

/**
 * The insertion of new response declarations: after the last response declaration, else the last
 * context declaration, else first in the item, led by the anchor's indentation.
 *
 * @param xml - The document.
 * @param elements - The document's elements.
 * @param root - The item.
 * @param newDeclarations - The declarations.
 * @returns The edit.
 */
const insertion = (
  xml: string,
  elements: readonly ScannedElement[],
  root: ScannedElement,
  newDeclarations: readonly string[],
): Edit => {
  const atRoot = elements.toReversed().filter((element) => element.parent === root);
  const anchor =
    atRoot.find((element) => element.local === "qti-response-declaration") ??
    atRoot.find((element) => element.local === "qti-context-declaration");
  const reference = anchor ?? elements.find((element) => element.parent === root);
  const indent =
    reference === undefined ? "\n" : (trailingWhite.exec(xml.slice(0, reference.open))?.[0] ?? "");
  const at = anchor === undefined ? root.openEnd : anchor.close;

  return { end: at, start: at, text: newDeclarations.map((each) => indent + each).join("") };
};

/**
 * Edits spliced into a document, in order.
 *
 * @param xml - The document.
 * @param edits - The edits.
 * @returns The document, `undefined` where two edits overlap.
 */
const spliced = (xml: string, edits: readonly Edit[]): string | undefined => {
  let result = "";
  let at = 0;
  for (const each of edits.toSorted(
    (left, right) => left.start - right.start || left.end - right.end,
  )) {
    if (each.start < at) {
      return undefined;
    }

    result += xml.slice(at, each.start) + each.text;
    at = each.end;
  }

  return result + xml.slice(at);
};

/**
 * The item with every interaction's response declared and typed as the rule fixes it, or
 * `undefined` where nothing changes.
 *
 * @param xml - The item's XML.
 * @returns The rewritten XML, or `undefined` for no change.
 */
export const identifiers = (xml: string): string | undefined => {
  const elements = scan(xml);
  const [root] = elements ?? [];
  if (elements === undefined || root === undefined) {
    return undefined;
  }

  const edits = new Map<number, Edit>();
  const edit = (each: Edit): void => {
    edits.set(each.start, each);
  };
  const declared = new Map<string, ScannedElement>();
  for (const element of elements) {
    const id = element.attrs.get("identifier");
    if (declarations.has(element.local) && id !== undefined) {
      declared.set(collapsed(id.value), element);
    }
  }

  const interactions = elements.filter(
    (element) => element.local.endsWith("-interaction") && element.attrs.has("response-identifier"),
  );
  const boundBy = new Map<string, ScannedElement[]>();
  for (const interaction of interactions) {
    const response = collapsedOf(interaction, "response-identifier");
    boundBy.set(response, [...(boundBy.get(response) ?? []), interaction]);
  }

  const retyped = textResponses(elements, declared, boundBy, edit);
  const newDeclarations = bindingFixes({ boundBy, declared, interactions, retyped }, edit);
  const out = [...edits.values()];
  if (newDeclarations.length > 0) {
    out.push(insertion(xml, elements, root, newDeclarations));
  }

  const result = spliced(xml, out);

  return result === xml ? undefined : result;
};
