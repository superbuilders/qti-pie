/**
 * Fallback `score-decl`: SCORE and MAXSCORE are declared once, as single float outcomes, wherever
 * the item's response processing sets them, and every other outcome the rules set that nothing
 * declares is declared with the one type every assignment gives it (QTI 3.0.1 ASI §5.130.2,
 * SetOutcomeValue: the outcome "must have been declared", of the expression's type). TimeBack's old
 * service scored an undeclared or integer SCORE as a number (beyond-qti-2 0f3d7b96, `process.ts`
 * `summarize`, an unset SCORE read as 0; `response-rules.ts:139`, undeclared outcomes set); the
 * core refuses such an item (`unknown-identifier`, `set-type`).
 *
 * This is STORE-DECLARE's content rule `score-decl` (rules/score-decl/rule.ts, sha256
 * 4eee11db18bab0d742fcc046aebddfada09638079aaffeb9c907fd50354f1791) ported in its algorithm: the
 * same tag scan, the same edits, the same splice, so the item read in memory is the item the rule
 * writes. Its edits: a missing declaration inserted after the last outcome declaration (else the
 * last response, else the last context declaration, else the root's start tag); an integer, a
 * numeric string or an untyped declaration made float, a missing cardinality single; an integer or
 * numeric-string literal assigned to it made float; SCORE declared where a program free of qti-and
 * and qti-or never sets it.
 *
 * @module
 */
import { regex } from "arkregex";

/**
 * A tag of the document.
 */
interface Tag {
  readonly depth: number;
  readonly end: number;
  readonly kind: "empty" | "end" | "start";
  readonly local: string;
  /**
   * The index of the parent element's start tag in the tag list, -1 for the root.
   */
  readonly parent: number;
  readonly qname: string;
  readonly start: number;
}

/**
 * A tag's name, at its start.
 */
const tagName = regex("^[^\\s/>]+");

/**
 * Skip the comment, CDATA section, processing instruction or DOCTYPE at a position.
 *
 * @param xml - The document.
 * @param lt - The `<` that may open one.
 * @returns Where it ends, `undefined` where it does not close, or -1 where none opens there.
 */
const skipped = (xml: string, lt: number): number | undefined => {
  const kinds = [
    ["<!--", "-->"],
    ["<![CDATA[", "]]>"],
    ["<?", "?>"],
  ] as const;
  const kind = kinds.find(([open]) => xml.startsWith(open, lt));
  if (kind !== undefined) {
    const end = xml.indexOf(kind[1], lt + kind[0].length);

    return end === -1 ? undefined : end + kind[1].length;
  }

  if (!xml.startsWith("<!", lt)) {
    return -1;
  }

  let bracket = 0;
  for (let at = lt + 2; at < xml.length; at += 1) {
    const char = xml[at];
    if (char === "[") {
      bracket += 1;
    } else if (char === "]") {
      bracket -= 1;
    } else if (char === ">" && bracket <= 0) {
      return at + 1;
    }
  }

  return undefined;
};

/**
 * Where an element tag that starts at a position ends: past its `>`, outside quotes.
 *
 * @param xml - The document.
 * @param lt - Its `<`.
 * @returns Its end, `undefined` where it does not close.
 */
const tagEnd = (xml: string, lt: number): number | undefined => {
  let quote = "";
  for (let at = lt + 1; at < xml.length; at += 1) {
    const char = xml[at];
    if (quote !== "") {
      if (char === quote) {
        quote = "";
      }
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === ">") {
      return at + 1;
    }
  }

  return undefined;
};

/**
 * Every tag of the document, comments, CDATA, PIs and the DOCTYPE skipped.
 *
 * @param xml - The document.
 * @returns The tags, `undefined` where the markup does not close.
 */
const scan = (xml: string): readonly Tag[] | undefined => {
  const tags: Tag[] = [];
  const stack: number[] = [];
  let at = 0;
  while (at < xml.length) {
    const lt = xml.indexOf("<", at);
    if (lt === -1) {
      break;
    }

    const past = skipped(xml, lt);
    if (past === undefined) {
      return undefined;
    }

    if (past === -1) {
      const end = tagEnd(xml, lt);
      if (end === undefined) {
        return undefined;
      }

      const closing = xml[lt + 1] === "/";
      const nameStart = closing ? lt + 2 : lt + 1;
      const qname = tagName.exec(xml.slice(nameStart, Math.min(end, nameStart + 200)))?.[0];
      if (qname === undefined) {
        return undefined;
      }

      const local = qname.includes(":") ? qname.slice(qname.indexOf(":") + 1) : qname;
      if (closing) {
        const open = stack.pop();
        if (open === undefined || tags[open]?.qname !== qname) {
          return undefined;
        }

        tags.push({ depth: stack.length, end, kind: "end", local, parent: open, qname, start: lt });
      } else {
        const empty = xml[end - 2] === "/";
        tags.push({
          depth: stack.length,
          end,
          kind: empty ? "empty" : "start",
          local,
          parent: stack.at(-1) ?? -1,
          qname,
          start: lt,
        });
        if (!empty) {
          stack.push(tags.length - 1);
        }
      }

      at = end;
    } else {
      at = past;
    }
  }

  return stack.length === 0 ? tags : undefined;
};

/**
 * An attribute: its name, its value as written, and its value's span inside its quotes.
 */
interface Attribute {
  readonly name: string;
  readonly value: string;
  readonly valueEnd: number;
  readonly valueStart: number;
}

/**
 * One attribute of a tag's text.
 */
const attributePattern = regex("\\s([^\\s=/>]+)\\s*=\\s*(?:\"([^\"]*)\"|'([^']*)')", "g");

/**
 * A tag's attributes.
 *
 * @param xml - The document.
 * @param tag - The tag.
 * @returns Its attributes.
 */
const attributesOf = (xml: string, tag: Tag): readonly Attribute[] =>
  [...xml.slice(tag.start, tag.end).matchAll(attributePattern)].map((match) => {
    const value = match[2] ?? match[3] ?? "";
    const valueEnd = tag.start + match.index + match[0].length - 1;

    return { name: match[1] ?? "", value, valueEnd, valueStart: valueEnd - value.length };
  });

/**
 * A tag's attribute.
 *
 * @param xml - The document.
 * @param tag - The tag.
 * @param name - The attribute's name.
 * @returns It, where written.
 */
const attribute = (xml: string, tag: Tag | undefined, name: string): Attribute | undefined =>
  tag === undefined ? undefined : attributesOf(xml, tag).find((each) => each.name === name);

/**
 * The templates that set SCORE, by the last path segment without `.xml`.
 */
const scoreTemplates: ReadonlySet<string> = new Set([
  "match_correct",
  "map_response",
  "map_response_point",
  "CC2_match",
  "CC2_match_basic",
  "CC2_map_response",
]);

/**
 * Everything up to a URI's last `/`.
 */
const beforeLastSlash = regex("^.*/");

/**
 * A trailing `.xml`.
 */
const xmlSuffix = regex("\\.xml$");

/**
 * A template's name: the URI's last path segment without `.xml`.
 *
 * @param uri - The URI.
 * @returns The name.
 */
const templateName = (uri: string): string =>
  uri.trim().replace(beforeLastSlash, "").replace(xmlSuffix, "");

/**
 * `xs:double`'s lexical space, finite values only.
 */
const finiteDouble = regex("^\\s*[+-]?(\\d+(\\.\\d*)?|\\.\\d+)([eE][+-]?\\d+)?\\s*$");

/**
 * An edit: replace [at, to) with text.
 */
interface Edit {
  readonly at: number;
  readonly text: string;
  readonly to: number;
}

/**
 * Apply edits, last first.
 *
 * @param xml - The document.
 * @param edits - The edits.
 * @returns The edited document.
 */
const splice = (xml: string, edits: readonly Edit[]): string => {
  let out = xml;
  for (const edit of edits.toSorted((left, right) => right.at - left.at)) {
    out = out.slice(0, edit.at) + edit.text + out.slice(edit.to);
  }

  return out;
};

/**
 * An element's text content, where its children are text only.
 *
 * @param xml - The document.
 * @param tags - The tags.
 * @param open - The element's start tag's index.
 * @returns Its text, `undefined` where it holds markup.
 */
const textOf = (xml: string, tags: readonly Tag[], open: number): string | undefined => {
  const tag = tags[open];
  if (tag?.kind === "empty") {
    return "";
  }

  const close = tags[open + 1];

  return tag === undefined || close?.kind !== "end" || close.parent !== open
    ? undefined
    : xml.slice(tag.end, close.start);
};

/**
 * The index of an element's end tag (itself where empty).
 *
 * @param tags - The tags.
 * @param open - Its start tag's index.
 * @returns The end tag's index.
 */
const closeOf = (tags: readonly Tag[], open: number): number => {
  if (tags[open]?.kind === "empty") {
    return open;
  }

  const close = tags.findIndex(
    (tag, index) => index > open && tag.kind === "end" && tag.parent === open,
  );

  return close === -1 ? open : close;
};

/**
 * XML white space, one character.
 */
const whiteChar = regex("^[ \\t\\r\\n]$");

/**
 * The white-space run that precedes a position.
 *
 * @param xml - The document.
 * @param at - The position.
 * @returns The run.
 */
const leadOf = (xml: string, at: number): string => {
  let from = at;
  while (from > 0 && whiteChar.test(xml[from - 1] ?? "")) {
    from -= 1;
  }

  return xml.slice(from, at);
};

/**
 * A declaration's element name.
 */
const declarationName = regex("^qti-(outcome|response|template|context)-declaration$");

/**
 * Whether an element's text is a finite number.
 *
 * @param xml - The document.
 * @param tags - The tags.
 * @param index - Its start tag's index.
 * @returns Whether it is.
 */
const numericLiteral = (xml: string, tags: readonly Tag[], index: number): boolean =>
  finiteDouble.test(textOf(xml, tags, index) ?? "x");

/**
 * The first child element of an element within a range of tags.
 *
 * @param tags - The tags.
 * @param parent - The element's index.
 * @param until - The end of the range.
 * @returns The child's index, or -1.
 */
const firstChild = (tags: readonly Tag[], parent: number, until: number): number => {
  for (let index = parent + 1; index < until; index += 1) {
    const tag = tags[index];
    if (tag !== undefined && tag.kind !== "end" && tag.parent === parent) {
      return index;
    }
  }

  return -1;
};

/**
 * What an item gives the fix of one outcome: the document, its tags, the root's children, the
 * processing's span.
 */
interface Program {
  readonly children: readonly number[];
  readonly rp: number;
  readonly rpClose: number;
  readonly tags: readonly Tag[];
  readonly xml: string;
}

/**
 * What a declaration's fix reads: its own values' count and whether they are numbers, how the
 * processing reads the outcome, and the literals assigned to it.
 */
interface DeclarationFacts {
  readonly literals: readonly number[];
  readonly ownCount: number;
  readonly ownNumeric: boolean;
  readonly reads: number;
  readonly sets: number;
}

/**
 * A declaration's fix: its edits, and the attributes to add.
 */
interface DeclarationFix {
  readonly added: readonly string[];
  readonly edits: readonly Edit[];
}

/**
 * The cardinality part of a declaration's fix.
 *
 * @param cardinality - Its cardinality, if written.
 * @param facts - What the fix reads.
 * @returns The fix, `undefined` where the outcome is outside the class.
 */
const cardinalityFix = (
  cardinality: Attribute | undefined,
  facts: DeclarationFacts,
): DeclarationFix | undefined => {
  if (cardinality === undefined) {
    return { added: [' cardinality="single"'], edits: [] };
  }

  if (cardinality.value === "multiple" || cardinality.value === "ordered") {
    return facts.reads > 0 || facts.ownCount > 1
      ? undefined
      : {
          added: [],
          edits: [{ at: cardinality.valueStart, text: "single", to: cardinality.valueEnd }],
        };
  }

  return cardinality.value === "single" ? { added: [], edits: [] } : undefined;
};

/**
 * The base type part of a declaration's fix.
 *
 * @param program - The item.
 * @param base - Its base type, if written.
 * @param facts - What the fix reads.
 * @returns The fix, `undefined` where the outcome is outside the class.
 */
const baseFix = (
  program: Program,
  base: Attribute | undefined,
  facts: DeclarationFacts,
): DeclarationFix | undefined => {
  const { tags, xml } = program;
  if (base === undefined) {
    return facts.ownNumeric ? { added: [' base-type="float"'], edits: [] } : undefined;
  }

  const float = { added: [], edits: [{ at: base.valueStart, text: "float", to: base.valueEnd }] };
  if (base.value === "integer") {
    return float;
  }

  if (base.value === "string") {
    return facts.reads > 0 ||
      !facts.ownNumeric ||
      facts.literals.length !== facts.sets ||
      !facts.literals.every((index) => numericLiteral(xml, tags, index))
      ? undefined
      : float;
  }

  return base.value === "float" ? { added: [], edits: [] } : undefined;
};

/**
 * The edits of a declaration that exists, making it a single float.
 *
 * @param program - The item.
 * @param decl - The declaration's index.
 * @param uses - How the processing reads and sets the outcome.
 * @param literals - The literals assigned to it.
 * @returns The edits, `undefined` where it is outside the class.
 */
const declarationEdits = (
  program: Program,
  decl: number,
  uses: Uses,
  literals: readonly number[],
): Edit[] | undefined => {
  const { tags, xml } = program;
  const tag = tags[decl];
  const close = closeOf(tags, decl);
  const own = tags.flatMap((each, index) =>
    index > decl && index < close && each.kind !== "end" && each.local === "qti-value"
      ? [index]
      : [],
  );
  const facts: DeclarationFacts = {
    literals,
    ownCount: own.length,
    ownNumeric: own.every((index) => numericLiteral(xml, tags, index)),
    reads: uses.reads,
    sets: uses.sets.length,
  };
  const cardinality = cardinalityFix(attribute(xml, tag, "cardinality"), facts);
  const base =
    cardinality === undefined
      ? undefined
      : baseFix(program, attribute(xml, tag, "base-type"), facts);
  if (tag === undefined || cardinality === undefined || base === undefined) {
    return undefined;
  }

  const edits = [...cardinality.edits, ...base.edits];
  const added = [...cardinality.added, ...base.added];
  if (added.length > 0) {
    const at = tag.end - (tag.kind === "empty" ? 2 : 1);
    edits.push({ at, text: added.join(""), to: at });
  }

  return edits;
};

/**
 * The edits that write each integer or numeric-string literal assigned to an outcome as a float.
 *
 * @param program - The item.
 * @param literals - The literals.
 * @returns The edits.
 */
const literalEdits = (program: Program, literals: readonly number[]): Edit[] =>
  literals.flatMap((index) => {
    const base = attribute(program.xml, program.tags[index], "base-type");

    return base !== undefined &&
      (base.value === "integer" || base.value === "string") &&
      numericLiteral(program.xml, program.tags, index)
      ? [{ at: base.valueStart, text: "float", to: base.valueEnd }]
      : [];
  });

/**
 * How a program uses an outcome: its assignments, lookups and reads.
 */
interface Uses {
  readonly lookups: number;
  readonly reads: number;
  readonly sets: readonly number[];
}

/**
 * How the processing uses an outcome.
 *
 * @param program - The item.
 * @param named - Whether a tag names the outcome.
 * @returns Its uses.
 */
const usesOf = (program: Program, named: (index: number) => boolean): Uses => {
  const { rp, rpClose, tags } = program;
  const sets: number[] = [];
  let lookups = 0;
  let reads = 0;
  for (let index = rp + 1; index < rpClose; index += 1) {
    const local = tags[index]?.kind === "end" || !named(index) ? undefined : tags[index]?.local;
    if (local === "qti-set-outcome-value") {
      sets.push(index);
    } else if (local === "qti-lookup-outcome-value") {
      lookups += 1;
    } else if (local === "qti-variable") {
      reads += 1;
    }
  }

  return { lookups, reads, sets };
};

/**
 * The literals assigned to an outcome, where every assignment is a single expression and every
 * literal a number (as float, integer or string).
 *
 * @param program - The item.
 * @param sets - Its assignments.
 * @returns The literals, `undefined` where the outcome is outside the class.
 */
const literalsOf = (program: Program, sets: readonly number[]): readonly number[] | undefined => {
  const { rpClose, tags, xml } = program;
  const literals: number[] = [];
  for (const set of sets) {
    const expression = firstChild(tags, set, rpClose);
    const local = tags[expression]?.local ?? "";
    if (
      expression === -1 ||
      local === "qti-multiple" ||
      local === "qti-ordered" ||
      local.startsWith("qti-record")
    ) {
      return undefined;
    }

    if (local === "qti-base-value") {
      literals.push(expression);
    }
  }

  const numeric = literals.every((index) => {
    const base = attribute(xml, tags[index], "base-type")?.value;

    return (
      (base === "float" || base === "integer" || base === "string") &&
      numericLiteral(xml, tags, index)
    );
  });

  return numeric ? literals : undefined;
};

/**
 * The edits that make an outcome a single float, and whether it needs a new declaration.
 *
 * @param program - The item.
 * @param id - The outcome.
 * @param templateSets - Whether a standard template sets it.
 * @param unsetIsZero - Whether a program free of qti-and and qti-or leaves it unset.
 * @returns The edits, `undefined` where the item is outside the class for it.
 */
const fix = (
  program: Program,
  id: string,
  templateSets: boolean,
  unsetIsZero: boolean,
): { readonly edits: readonly Edit[]; readonly insert: boolean } | undefined => {
  const { children, tags, xml } = program;
  const named = (index: number): boolean => attribute(xml, tags[index], "identifier")?.value === id;
  const decls = children.filter(
    (index) => declarationName.test(tags[index]?.local ?? "") && named(index),
  );
  const [decl] = decls;
  if (decls.length > 1 || (decl !== undefined && tags[decl]?.local !== "qti-outcome-declaration")) {
    return undefined;
  }

  const uses = usesOf(program, named);
  const used = uses.sets.length > 0 || templateSets || (unsetIsZero && uses.reads === 0);
  const literals = uses.lookups > 0 || !used ? undefined : literalsOf(program, uses.sets);
  const declared =
    literals === undefined || decl === undefined
      ? []
      : declarationEdits(program, decl, uses, literals);
  if (literals === undefined || declared === undefined) {
    return undefined;
  }

  const edits = [...declared, ...literalEdits(program, literals)];
  const insert = decl === undefined;

  return edits.length > 0 || insert ? { edits, insert } : undefined;
};

/**
 * An identifier an outcome may be declared under.
 */
const outcomeIdentifier = regex("^[A-Za-z_][\\w.-]*$");

/**
 * The declared variables' types, by identifier: `undefined` where one is declared twice or without
 * a cardinality or base type.
 *
 * @param program - The item.
 * @returns The types.
 */
const declaredTypes = (
  program: Program,
): ReadonlyMap<string, readonly [string, string] | undefined> => {
  const { children, tags, xml } = program;
  const declared = new Map<string, readonly [string, string] | undefined>();
  for (const index of children) {
    const tag = tags[index];
    const id =
      tag !== undefined && declarationName.test(tag.local)
        ? attribute(xml, tag, "identifier")?.value
        : undefined;
    if (id === undefined) {
      continue;
    }

    const cardinality = attribute(xml, tag, "cardinality")?.value;
    const base = attribute(xml, tag, "base-type")?.value;
    declared.set(
      id,
      declared.has(id) || cardinality === undefined || base === undefined
        ? undefined
        : [cardinality, base],
    );
  }

  return declared;
};

/**
 * The type one assignment gives an outcome: a base value's, single; a declared variable's.
 *
 * @param program - The item.
 * @param declared - The declared types.
 * @param set - The assignment's index.
 * @returns The type, `undefined` where none.
 */
const assignedType = (
  program: Program,
  declared: ReadonlyMap<string, readonly [string, string] | undefined>,
  set: number,
): readonly [string, string] | undefined => {
  const { rpClose, tags, xml } = program;
  const expression = firstChild(tags, set, rpClose);
  const tag = tags[expression];
  if (tag?.local === "qti-base-value") {
    const base = attribute(xml, tag, "base-type")?.value;

    return base === undefined ? undefined : ["single", base];
  }

  return tag?.local === "qti-variable"
    ? declared.get(attribute(xml, tag, "identifier")?.value ?? "")
    : undefined;
};

/**
 * The outcomes but SCORE and MAXSCORE that the rules set and nothing declares, each with the one
 * type every assignment gives it, in order of first assignment.
 *
 * @param program - The item.
 * @returns Each outcome's identifier, cardinality and base type.
 */
const otherOutcomes = (program: Program): readonly (readonly [string, string, string])[] => {
  const { rp, rpClose, tags, xml } = program;
  const declared = declaredTypes(program);
  const types = new Map<string, readonly [string, string] | undefined>();
  const looked = new Set<string>();
  for (let index = rp + 1; index < rpClose; index += 1) {
    const tag = tags[index];
    const id =
      tag === undefined || tag.kind === "end"
        ? undefined
        : attribute(xml, tag, "identifier")?.value;
    if (id !== undefined && id !== "SCORE" && id !== "MAXSCORE" && !declared.has(id)) {
      if (tag?.local === "qti-lookup-outcome-value") {
        looked.add(id);
      } else if (tag?.local === "qti-set-outcome-value") {
        const type = assignedType(program, declared, index);
        const previous = types.get(id);
        const same =
          previous !== undefined &&
          type !== undefined &&
          previous[0] === type[0] &&
          previous[1] === type[1];
        if (types.has(id)) {
          types.set(id, same ? previous : undefined);
        } else {
          types.set(id, type);
        }
      }
    }
  }

  return [...types].flatMap(([id, type]): (readonly [string, string, string])[] =>
    type === undefined || looked.has(id) || type[0] === "record" || !outcomeIdentifier.test(id)
      ? []
      : [[id, type[0], type[1]]],
  );
};

/**
 * The outcomes the core's credit reads.
 */
const creditOutcomes = ["SCORE", "MAXSCORE"] as const;

/**
 * The item's program: its tags, the root, the root's children and its one response processing.
 *
 * @param xml - The item's XML.
 * @returns The program and root, `undefined` where the item is outside the class.
 */
const programOf = (xml: string): { readonly program: Program; readonly root: Tag } | undefined => {
  const tags = scan(xml);
  const rootIndex = tags === undefined ? -1 : tags.findIndex((tag) => tag.kind !== "end");
  const root = tags?.[rootIndex];
  if (tags === undefined || root?.local !== "qti-assessment-item") {
    return undefined;
  }

  const children = tags.flatMap((tag, index) =>
    index > rootIndex && tag.kind !== "end" && tag.parent === rootIndex ? [index] : [],
  );
  const rps = children.filter((index) => tags[index]?.local === "qti-response-processing");
  const [rp] = rps;

  return rp === undefined || rps.length !== 1
    ? undefined
    : { program: { children, rp, rpClose: closeOf(tags, rp), tags, xml }, root };
};

/**
 * The insertion of new outcome declarations: after the last outcome declaration, else the last
 * response, else the last context declaration, else the root's start tag, led by the anchor's own
 * white space.
 *
 * @param program - The item.
 * @param root - Its root's start tag.
 * @param inserted - The declarations.
 * @returns The edit.
 */
const insertion = (program: Program, root: Tag, inserted: readonly string[]): Edit => {
  const { children, tags, xml } = program;
  const anchorOf = (local: string): number | undefined =>
    children.findLast((index) => tags[index]?.local === local);
  const anchor =
    anchorOf("qti-outcome-declaration") ??
    anchorOf("qti-response-declaration") ??
    anchorOf("qti-context-declaration");
  const [first] = children;
  const leader = anchor ?? first;
  const lead = leader === undefined ? "" : leadOf(xml, tags[leader]?.start ?? 0);
  const at = anchor === undefined ? root.end : (tags[closeOf(tags, anchor)]?.end ?? root.end);

  return { at, text: inserted.map((each) => lead + each).join(""), to: at };
};

/**
 * Whether a standard template sets SCORE, and whether a program of rules free of qti-and and
 * qti-or leaves it unset.
 */
interface ScoreFacts {
  readonly template: boolean;
  readonly verdictFree: boolean;
}

/**
 * Whether SCORE is set by a standard template, and whether a program of rules free of qti-and and
 * qti-or would leave it unset at 0.
 *
 * @param program - The item.
 * @returns The two facts.
 */
const scoreFacts = (program: Program): ScoreFacts => {
  const { rp, rpClose, tags, xml } = program;
  const rpHasChildElements = firstChild(tags, rp, rpClose) !== -1;
  const template = attribute(xml, tags[rp], "template")?.value;

  return {
    template:
      !rpHasChildElements && template !== undefined && scoreTemplates.has(templateName(template)),
    verdictFree:
      rpHasChildElements &&
      template === undefined &&
      !tags
        .slice(rp + 1, rpClose)
        .some((tag) => tag.kind !== "end" && (tag.local === "qti-and" || tag.local === "qti-or")),
  };
};

/**
 * The item with SCORE, MAXSCORE and every undeclared set outcome declared as the rule declares
 * them, or `undefined` where it is outside the class.
 *
 * @param xml - The item's XML.
 * @returns The rewritten XML, or `undefined` for no change.
 */
export const scoreDecl = (xml: string): string | undefined => {
  const read = programOf(xml);
  if (read === undefined) {
    return undefined;
  }

  const { program, root } = read;
  const prefix = root.qname.includes(":") ? root.qname.slice(0, root.qname.indexOf(":") + 1) : "";
  const facts = scoreFacts(program);
  const edits: Edit[] = [];
  const inserted: string[] = [];
  for (const id of creditOutcomes) {
    const score = id === "SCORE";
    const fixed = fix(program, id, score && facts.template, score && facts.verdictFree);
    for (const edit of fixed?.edits ?? []) {
      edits.push(edit);
    }

    if (fixed?.insert === true) {
      inserted.push(
        `<${prefix}qti-outcome-declaration identifier="${id}" cardinality="single" base-type="float"/>`,
      );
    }
  }

  for (const [id, cardinality, base] of otherOutcomes(program)) {
    inserted.push(
      `<${prefix}qti-outcome-declaration identifier="${id}" cardinality="${cardinality}" base-type="${base}"/>`,
    );
  }

  if (inserted.length > 0) {
    edits.push(insertion(program, root, inserted));
  }

  const out = edits.length === 0 ? xml : splice(xml, edits);

  return out === xml ? undefined : out;
};
