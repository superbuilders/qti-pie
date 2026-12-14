/**
 * The reader of one of Alpha's PCI modules' properties, as `generate-pci-modules.ts` writes it into
 * the module's source, between its properties marks (`#plate/alpha/pci-sources.ts`), from the
 * module's entry in
 * `#plate/alpha/pci-modules.ts`. A module file imports nothing, so its properties are read by code
 * written into it: the module's id and type identifier, the readers of `pci-properties.part` its
 * record needs (the part's `base`, and its section for each grammar, for a deciding property and
 * for a group the record holds), and `propertiesOf`, which reads each set the record admits, each
 * integer as its number, and refuses any other, naming the property. `propertiesOf` returns the
 * record's own type (`PropertiesReadOf`), so the compiler holds the reader to the entry, and the
 * module keeps only its rules tying one property to another. `pci-modules.test.ts` holds each
 * source to what this writes, byte for byte.
 *
 * @module
 */
import { Data } from "effect";
import type {
  AlphaPciGrammar,
  AlphaPciModule,
  AlphaPciPresence,
  AlphaPciProperties,
} from "#plate/alpha/pci-modules.ts";

/**
 * A module's entry, or its part, cannot be written as a reader: the part lacks a section, or the
 * record names a deciding property that is no enumeration of it.
 */
export class PciPropertiesUnwritable extends Data.TaggedError("PciPropertiesUnwritable")<{
  readonly message: string;
}> {}

/**
 * The sections of `pci-properties.part`, each between `/// <name>` and `/// </name>`: the readers
 * every module's reader takes (`base`), and those it takes when its record holds an enumeration, an
 * integer or a text, a deciding property (`form`), or a group (`group`).
 */
const sections = ["base", "enumeration", "integer", "text", "form", "group"] as const;

/**
 * A section of `pci-properties.part`.
 */
type Section = (typeof sections)[number];

/**
 * The calls of the readers of each section but `base`, which every reader takes: a reader that
 * makes one of them takes its section.
 */
const callsOf: Readonly<Record<Exclude<Section, "base">, string>> = {
  enumeration: "enumerationIn(",
  form: "formIn(",
  group: "groupIn(",
  integer: "integerIn(",
  text: "textIn(",
};

/**
 * The width oxfmt writes a line to.
 */
const lineWidth = 100;

/**
 * How a property stands in a form: always written, written as the item likes with its group, or
 * never.
 */
type Standing =
  | { readonly kind: "absent" }
  | { readonly kind: "optional"; readonly group: string }
  | { readonly kind: "required" };

/**
 * One form of a record as its reader reads it: every property it reads, and its groups, each its
 * properties, in the record's order.
 */
interface Form {
  readonly groups: readonly (readonly string[])[];
  readonly reads: readonly string[];
}

/**
 * The form a record takes where its deciding property has one of its values.
 */
interface DecidedForm {
  readonly form: Form;
  readonly value: string;
}

/**
 * The forms of a record: one, where no property decides another's presence; or, by the deciding
 * property, named, one for each of its values, in the enumeration's order.
 */
type Forms =
  | { readonly form: Form; readonly kind: "one" }
  | { readonly forms: readonly DecidedForm[]; readonly kind: "decided"; readonly name: string };

/**
 * Take a section's text from the part: the lines between its marks, less blank lines at either
 * end.
 *
 * @param part The text of `pci-properties.part`.
 * @param section The section.
 * @returns Its text, ending in a newline.
 * @throws {PciPropertiesUnwritable} When the part lacks it.
 */
const sectionOf = (part: string, section: Section): string => {
  const open = `  /// <${section}>\n`;
  const close = `  /// </${section}>\n`;
  const start = part.indexOf(open);
  const end = part.indexOf(close, start);

  if (start === -1 || end === -1) {
    throw new PciPropertiesUnwritable({
      message: `pci-properties.part holds no ${section} section between ${open.trim()} and ${close.trim()}.`,
    });
  }

  const lines = part.slice(start + open.length, end).split("\n");
  const first = lines.findIndex((line) => line !== "");
  const last = lines.findLastIndex((line) => line !== "");

  return `${lines.slice(first, last + 1).join("\n")}\n`;
};

/**
 * How a property stands in a form.
 *
 * @param presence The property's presence.
 * @param decides Whether the form's value of the deciding property is one of some values.
 * @returns How it stands.
 */
const standingOf = (
  presence: AlphaPciPresence,
  decides: (values: readonly string[]) => boolean,
): Standing => {
  switch (presence.kind) {
    case "optional": {
      return { group: presence.group, kind: "optional" };
    }
    case "required": {
      return { kind: "required" };
    }
    case "optional-when": {
      return decides(presence.values)
        ? { group: presence.group, kind: "optional" }
        : { kind: "absent" };
    }
    case "required-when": {
      return decides(presence.values) ? { kind: "required" } : { kind: "absent" };
    }
  }
};

/**
 * The property deciding the others' presence in a record, with its values: none for a record where
 * no property does.
 *
 * @param record The record.
 * @returns The decider's name and values, none for none.
 * @throws {PciPropertiesUnwritable} When the property the record names is no enumeration of it.
 */
const deciderOf = (
  record: AlphaPciProperties,
): { readonly name: string; readonly values: readonly string[] } | undefined => {
  const name = Object.values(record).flatMap(({ presence }) =>
    presence.kind === "optional-when" || presence.kind === "required-when"
      ? [presence.property]
      : [],
  )[0];

  if (name === undefined) {
    return undefined;
  }

  const grammar = record[name]?.grammar;

  if (grammar?.kind !== "enumeration") {
    throw new PciPropertiesUnwritable({
      message: `a record decides presence by ${name}, which is no enumeration of it.`,
    });
  }

  return { name, values: grammar.values };
};

/**
 * Read one form of a record.
 *
 * @param record The record.
 * @param decides Whether the form's value of the deciding property is one of some values.
 * @returns The form.
 */
const formOf = (
  record: AlphaPciProperties,
  decides: (values: readonly string[]) => boolean,
): Form => {
  const standings = Object.entries(record).map(
    ([name, { presence }]) => [name, standingOf(presence, decides)] as const,
  );
  const optional = standings.flatMap(([name, standing]) =>
    standing.kind === "optional" ? [{ group: standing.group, name }] : [],
  );

  return {
    groups: [...new Set(optional.map(({ group }) => group))].map((group) =>
      optional.filter((each) => each.group === group).map(({ name }) => name),
    ),
    reads: standings.flatMap(([name, standing]) => (standing.kind === "absent" ? [] : [name])),
  };
};

/**
 * Read the forms of a record: one where no property decides another's presence, which no presence
 * of it is decided by; and otherwise one for each of the deciding property's values.
 *
 * @param record The record.
 * @returns The forms.
 * @throws {PciPropertiesUnwritable} When the property the record names as deciding is no
 *   enumeration of it.
 */
const formsOf = (record: AlphaPciProperties): Forms => {
  const decider = deciderOf(record);

  return decider === undefined
    ? { form: formOf(record, () => false), kind: "one" }
    : {
        forms: decider.values.map((value) => ({
          form: formOf(record, (values) => values.includes(value)),
          value,
        })),
        kind: "decided",
        name: decider.name,
      };
};

/**
 * Write an integer as the source writes a number: its digits, grouped in threes by `_` from five
 * digits up (`1_000_000`).
 *
 * @param value The integer.
 * @returns Its numeral.
 */
const numeralOf = (value: number): string => {
  const digits = String(value);

  if (digits.length < 5) {
    return digits;
  }

  const lead = digits.length % 3 === 0 ? 3 : digits.length % 3;
  const groups = [digits.slice(0, lead)];

  for (let at = lead; at < digits.length; at += 3) {
    groups.push(digits.slice(at, at + 3));
  }

  return groups.join("_");
};

/**
 * Write a list of texts as the source writes an array of them, on one line.
 *
 * @param texts The texts.
 * @returns The array.
 */
const arrayOf = (texts: readonly string[]): string =>
  `[${texts.map((text) => JSON.stringify(text)).join(", ")}]`;

/**
 * Write the call that reads a property of a grammar.
 *
 * @param name The property's dataset name.
 * @param grammar Its grammar.
 * @returns The call.
 */
const readerOf = (name: string, grammar: AlphaPciGrammar): string => {
  switch (grammar.kind) {
    case "enumeration": {
      return `enumerationIn(written, ${JSON.stringify(name)}, ${arrayOf(grammar.values)})`;
    }
    case "integer": {
      return `integerIn(written, ${JSON.stringify(name)}, ${numeralOf(grammar.least)}, ${numeralOf(grammar.most)})`;
    }
    case "text": {
      return `textIn(written, ${JSON.stringify(name)}, ${numeralOf(grammar.least)}, ${numeralOf(grammar.most)})`;
    }
  }
};

/**
 * Write a property as a form's reader returns it: its name, and the call that reads it.
 *
 * @param name The property's dataset name.
 * @param grammar Its grammar.
 * @returns The field.
 */
const fieldOf = (name: string, grammar: AlphaPciGrammar): string =>
  `${name}: ${readerOf(name, grammar)}`;

/**
 * Write a call whose last argument is an array of texts, as oxfmt writes it: on one line where it
 * fits, and otherwise with the array hugged, a text a line.
 *
 * @param indent The line's indentation.
 * @param head What comes before the array.
 * @param texts The array's texts.
 * @param tail What comes after it.
 * @returns The lines.
 */
const calledWith = (
  indent: string,
  head: string,
  texts: readonly string[],
  tail: string,
): readonly string[] => {
  const line = `${indent}${head}${arrayOf(texts)}${tail}`;

  return line.length <= lineWidth
    ? [line]
    : [
        `${indent}${head}[`,
        ...texts.map((text) => `${indent}  ${JSON.stringify(text)},`),
        `${indent}]${tail}`,
      ];
};

/**
 * Write a `return` of an object literal, as oxfmt writes it: on one line where it fits, and
 * otherwise a property a line.
 *
 * @param indent The line's indentation.
 * @param fields The object's properties, each `name: value`.
 * @returns The lines.
 */
const returned = (indent: string, fields: readonly string[]): readonly string[] => {
  const line = `${indent}return { ${fields.join(", ")} };`;

  return line.length <= lineWidth
    ? [line]
    : [`${indent}return {`, ...fields.map((field) => `${indent}  ${field},`), `${indent}};`];
};

/**
 * Write what a form returns, by its groups: each group not written returns the properties so far,
 * and each written adds its own, so every choice of the groups returns its whole set. A group of
 * one property, which no item writes in part, is tested by its property alone.
 *
 * @param record The record.
 * @param indent The lines' indentation.
 * @param groups The groups yet to choose.
 * @param names The properties read so far, by name.
 * @param field How the form returns each property: {@link fieldOf}, but for a deciding property,
 *   which it returns as read.
 * @returns The lines.
 */
const choicesOf = (
  record: AlphaPciProperties,
  indent: string,
  groups: readonly (readonly string[])[],
  names: readonly string[],
  field: (name: string, grammar: AlphaPciGrammar) => string,
): readonly string[] => {
  const [group, ...rest] = groups;

  if (group === undefined) {
    return returned(
      indent,
      Object.entries(record)
        .filter(([name]) => names.includes(name))
        .map(([name, { grammar }]) => field(name, grammar)),
    );
  }

  const [alone, ...others] = group;
  const test =
    alone !== undefined && others.length === 0
      ? [`${indent}if (written[${JSON.stringify(alone)}] === undefined) {`]
      : calledWith(indent, "if (!groupIn(written, ", group, ")) {");

  return [
    ...test,
    ...choicesOf(record, `${indent}  `, rest, names, field),
    `${indent}}`,
    "",
    ...choicesOf(record, indent, rest, [...names, ...group], field),
  ];
};

/**
 * Give the properties of a form that it always writes: those in none of its groups.
 *
 * @param form The form.
 * @returns Their names.
 */
const requiredOf = (form: Form): readonly string[] => {
  const grouped = new Set(form.groups.flat());

  return form.reads.filter((name) => !grouped.has(name));
};

/**
 * Write the readers of a record's forms by its deciding property's value: each form's but the
 * last under the test of its value, the last's alone, the value left. Each refuses another form's
 * property where it reads fewer than the record holds, then returns.
 *
 * @param record The record.
 * @param decider The deciding property's name.
 * @param forms The forms yet to write.
 * @returns The lines.
 */
const decidedLines = (
  record: AlphaPciProperties,
  decider: string,
  forms: readonly DecidedForm[],
): readonly string[] => {
  const [decided, ...rest] = forms;

  if (decided === undefined) {
    return [];
  }

  const indent = rest.length === 0 ? "    " : "      ";
  const { form } = decided;
  const lines = [
    ...(form.reads.length === Object.keys(record).length
      ? []
      : [
          ...calledWith(
            indent,
            `formIn(written, ${JSON.stringify(decider)}, decided, `,
            form.reads,
            ");",
          ),
          "",
        ]),
    ...choicesOf(record, indent, form.groups, requiredOf(form), (name, grammar) =>
      name === decider ? `${name}: decided` : fieldOf(name, grammar),
    ),
  ];

  return rest.length === 0
    ? lines
    : [
        `    if (decided === ${JSON.stringify(decided.value)}) {`,
        ...lines,
        "    }",
        "",
        ...decidedLines(record, decider, rest),
      ];
};

/**
 * Write the body of `propertiesOf`: the refusal of a property outside the record, then, by the
 * deciding property's value where the record has one, each form's reader.
 *
 * @param record The record.
 * @returns The lines.
 * @throws {PciPropertiesUnwritable} When the property the record names as deciding is no
 *   enumeration of it.
 */
const bodyOf = (record: AlphaPciProperties): readonly string[] => {
  const forms = formsOf(record);
  const strays = [...calledWith("    ", "straysIn(written, ", Object.keys(record), ");"), ""];

  if (forms.kind === "one") {
    return [
      ...strays,
      ...choicesOf(record, "    ", forms.form.groups, requiredOf(forms.form), fieldOf),
    ];
  }

  return [
    ...strays,
    ...calledWith(
      "    ",
      `const decided = enumerationIn(written, ${JSON.stringify(forms.name)}, `,
      forms.forms.map(({ value }) => value),
      ");",
    ),
    "",
    ...decidedLines(record, forms.name, forms.forms),
  ];
};

/**
 * Write the reader of a module's properties, as the generator writes it between the module
 * source's properties marks.
 *
 * @param module The module's entry.
 * @param part The text of `pci-properties.part`.
 * @returns The reader, ending in a newline.
 * @throws {PciPropertiesUnwritable} When the part lacks a section the reader takes, or the record's
 *   deciding property is no enumeration of it.
 */
export const propertiesBlockOf = (module: AlphaPciModule<string>, part: string): string => {
  const body = bodyOf(module.properties);
  const code = body.join("\n");
  const taken = sections.filter((section) => section === "base" || code.includes(callsOf[section]));

  return [
    "  /**",
    "   * The module's id, its entry's in `#plate/alpha/pci-modules.ts`, which a refusal names it by.",
    "   */",
    `  const moduleId = ${JSON.stringify(module.id)};`,
    "",
    "  /**",
    "   * The type identifier the factory serves, the items' `custom-interaction-type-identifier`.",
    "   */",
    `  const typeIdentifier = ${JSON.stringify(module.typeIdentifier)};`,
    "",
    ...taken.map((section) => sectionOf(part, section)),
    "  /**",
    "   * Read the PCI's properties: each set its entry's record admits, and no other, each refusal",
    "   * naming a property; written from the record by `generate-pci-modules.ts`. The module's rules",
    "   * tying one property to another are its own.",
    "   *",
    "   * @param written The PCI's properties.",
    "   * @returns The properties, each integer read as its number.",
    "   * @throws {AlphaPciRefusedError} When they are no set the record admits.",
    "   */",
    `  const propertiesOf = (written: Written): PropertiesReadOf<${JSON.stringify(module.id)}> => {`,
    ...body,
    "  };",
    "",
  ].join("\n");
};
