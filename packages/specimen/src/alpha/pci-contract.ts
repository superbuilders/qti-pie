/**
 * The property contract of one of Alpha's PCI modules, drawn from the record its entry in
 * `@qti-pie/plate/alpha/pci-modules` exports, as cases a suite boots the module on: each property
 * set the record admits and the suite's own rules accept boots; a set with a property outside the
 * record (one of another module's record, or a made-up name) is refused naming that property and
 * every name the record holds; a set without a property its form always writes, or without one of
 * a group it writes, is refused naming it; a set with a property of another form is refused naming
 * it; and a set writing one property just outside its grammar is refused. On every set that boots,
 * each accessible name the module writes is the value of the `name` property its part reads
 * ({@link namedAs}), so a module that says a part in a word of its own fails.
 *
 * A module file imports nothing, so its reader holds its names apart from the record. These cases
 * hold the two together: a module that stops refusing a stray boots a stray's case, and a module
 * that reads a name the record lacks lists it in its refusal, which the case compares with the
 * record. The values a set writes are each grammar's edges, its every value for an enumeration, so
 * a record looser than the module at an edge fails a set that boots or leaves a value no accepted
 * set writes; and the values just outside each edge (one below the least, one above the most, a
 * leading zero, no value of an enumeration, a text padded with a space), so a record tighter than
 * the module at an edge fails a case that must be refused. A `name` property writes two values, a
 * one-letter name and a name of words, each its own property's alone, so a module that writes one
 * part's name on another fails; every `name` property of a form writes the same one of the two in
 * one set, so the names add two sets to a form, never a factor of two each.
 *
 * Test support for the suites of `src/alpha/`.
 *
 * @module
 */
import { assert } from "@effect/vitest";
import { regex } from "arkregex";
import { finite, int, map } from "@bjornpagen/testing/gen";
import type { FiniteSpace } from "@bjornpagen/testing/gen";
import { alphaPciModules, alphaPciNameSeparator } from "@qti-pie/plate/alpha/pci-modules";
import type {
  AlphaPciModule,
  AlphaPciPresence,
  AlphaPciProperties,
} from "@qti-pie/plate/alpha/pci-modules";

/**
 * Properties as an item writes them, by the name HTML's `dataset` gives each `data-*` attribute.
 */
export type Written = Readonly<Record<string, string>>;

/**
 * One case of a module's contract: a property set that boots; one refused naming `name`, a
 * property outside the record, one the form or a group it writes holds left out, or one of another
 * form; or one refused for writing `name` just outside its grammar.
 */
export type ContractCase =
  | { readonly kind: "boots"; readonly properties: Written }
  | {
      readonly kind: "missing" | "other-form" | "outside" | "stray";
      readonly name: string;
      readonly properties: Written;
    };

/**
 * A module's contract as a suite runs it: its cases, as a space an exhaustion runs every case of,
 * how many there are, and each grammar value no set the suite accepts writes, by its property.
 */
export interface Contract {
  readonly cases: FiniteSpace<ContractCase>;
  readonly count: number;
  readonly unwritten: readonly string[];
}

/**
 * Names outside every record, which no module reads: a target, a colour and speech markup.
 *
 * @formatConstant
 */
const madeUp = ["colour", "ssml", "target"] as const;

/**
 * A value no enumeration of any record holds.
 */
const noValue = "none";

/**
 * Write a property's dataset name as the attribute an item writes, `perRow` as `data-per-row`.
 *
 * @param name The dataset name.
 * @returns The attribute's name.
 */
export const attributeOf = (name: string): string =>
  `data-${name.replaceAll(regex("[A-Z]", "gu"), (letter) => `-${letter.toLowerCase()}`)}`;

/**
 * The two values a `name` property writes, each its own property's alone: a one-letter name, the
 * property's place in its record as a capital letter (`A` for the first), and a name of words, the
 * property's dataset name said as words after "the" (`tickName` as "the tick name"). Synthetic, as
 * a name a part table would give, never an item's.
 *
 * @param record The record.
 * @param name The property's dataset name.
 * @returns The one-letter name and the name of words.
 */
const namesOf = (
  record: AlphaPciProperties,
  name: string,
): readonly [letter: string, words: string] => [
  String.fromCodePoint(0x41 + Object.keys(record).indexOf(name)),
  `the ${name.replaceAll(regex("[A-Z]", "gu"), (letter) => ` ${letter.toLowerCase()}`)}`,
];

/**
 * The list a `names` property writes for a count of parts, in one of its two forms: its one-letter
 * name or its name of words ({@link namesOf}) with each part's place from 1 after it, `A1|A2|A3` or
 * `the part names 1|the part names 2|the part names 3`, so no two entries and no two properties'
 * entries are alike, and a module that writes one part's name on another, or one name on every
 * part, fails.
 *
 * @param record The record.
 * @param name The property's dataset name.
 * @param count The parts.
 * @param form 0 for the one-letter form, 1 for the words.
 * @returns The list.
 */
const listOf = (record: AlphaPciProperties, name: string, count: number, form: number): string =>
  Array.from(
    { length: count },
    (_unused, place) =>
      `${namesOf(record, name)[form] ?? ""}${form === 0 ? "" : " "}${String(place + 1)}`,
  ).join(alphaPciNameSeparator);

/**
 * Write the names a set's form writes, in one of their two forms: each `name` property's one
 * name, and each `names` property's list for the count its set writes ({@link listOf}).
 *
 * @param record The record.
 * @param names The `name` and `names` properties the set writes.
 * @param set The set.
 * @param form 0 for the one-letter form, 1 for the words.
 * @returns The names, by property.
 */
const namedIn = (
  record: AlphaPciProperties,
  names: readonly string[],
  set: Written,
  form: number,
): Written =>
  Object.fromEntries(
    names.map((name) => {
      const { grammar } = record[name] ?? assert.fail(name);

      return [
        name,
        grammar.kind === "names"
          ? listOf(record, name, Number(set[grammar.count]), form)
          : (namesOf(record, name)[form] ?? ""),
      ];
    }),
  );

/**
 * The values a set writes for a property's grammar: an enumeration's every value; an integer's two
 * least and two greatest; a text at its least and its most length; a name's two
 * ({@link namesOf}); and none for `names`, whose list each set writes for its own count
 * ({@link namedIn}).
 *
 * @param record The record.
 * @param name The property's dataset name.
 * @returns The values, none twice.
 */
const valuesOf = (record: AlphaPciProperties, name: string): readonly string[] => {
  const { grammar } = record[name] ?? assert.fail(name);

  switch (grammar.kind) {
    case "enumeration": {
      return grammar.values;
    }
    case "integer": {
      const { least, most } = grammar;

      return [
        ...new Set(
          [least, least + 1, most - 1, most].filter((value) => value >= least && value <= most),
        ),
      ].map(String);
    }
    case "name": {
      return namesOf(record, name);
    }
    case "names": {
      return [];
    }
    case "text": {
      return [...new Set([grammar.least, grammar.most])].map((length) => "T".repeat(length));
    }
  }
};

/**
 * The values just outside a grammar, each beside the edge value it steps from, so a set at that
 * edge with it alone changed breaks the grammar: no value of an enumeration, beside its first; an
 * integer one below its least and its least with a leading zero, beside its least, and one above
 * its most, beside its most; a text one character shorter than its least and its least padded with
 * a space, beside its least, and one longer than its most, beside its most; a name empty, and its
 * one-letter name padded with a space, beside it. Such a set may break a
 * rule tying the property to another too (a line's end of 0 is no end past its start, a shown
 * model's 4 shaded parts are no fewer than its parts), where that rule already holds the property
 * inside the edge, and its case cannot tell the two refusals apart.
 *
 * @param grammar The grammar.
 * @returns Each value outside, with the edge value it steps from.
 */
const outsideOf = (
  record: AlphaPciProperties,
  name: string,
): readonly { readonly edge: string; readonly outside: string }[] => {
  const { grammar } = record[name] ?? assert.fail(name);

  switch (grammar.kind) {
    case "enumeration": {
      return [{ edge: grammar.values[0], outside: noValue }];
    }
    case "integer": {
      const least = String(grammar.least);
      const most = String(grammar.most);

      return [
        { edge: least, outside: String(grammar.least - 1) },
        { edge: least, outside: `0${least}` },
        { edge: most, outside: String(grammar.most + 1) },
      ];
    }
    case "name": {
      const [letter] = namesOf(record, name);

      return [
        { edge: letter, outside: "" },
        { edge: letter, outside: `${letter} ` },
      ];
    }
    case "names": {
      return [];
    }
    case "text": {
      const least = "T".repeat(grammar.least);
      const most = "T".repeat(grammar.most);

      return [
        { edge: least, outside: "T".repeat(grammar.least - 1) },
        { edge: least, outside: `${least} ` },
        { edge: most, outside: `${most}T` },
      ];
    }
  }
};

/**
 * The cases of a `names` property's list just outside its grammar, each a set the suite accepts
 * with its list alone changed: one entry short, one entry long, an entry holding the separator (so
 * read as two, one long), an empty entry, and a padded entry.
 *
 * @param record The record.
 * @param name The property's dataset name.
 * @param sets The sets the suite accepts.
 * @returns The cases, none for a property of another grammar.
 */
const listsOutside = (
  record: AlphaPciProperties,
  name: string,
  sets: readonly Written[],
): readonly ContractCase[] => {
  if ((record[name] ?? assert.fail(name)).grammar.kind !== "names") {
    return [];
  }

  const set =
    sets.find((each) => each[name] !== undefined) ??
    assert.fail(`no set the suite accepts writes ${name}`);
  const entries = (set[name] ?? "").split(alphaPciNameSeparator);
  const [first = "", ...rest] = entries;
  const lists = [
    entries.slice(0, -1),
    [...entries, `${first}x`],
    [`${first}${alphaPciNameSeparator}${first}x`, ...rest],
    ["", ...rest],
    [`${first} `, ...rest],
  ];

  return lists.map((list) => ({
    kind: "outside",
    name,
    properties: { ...set, [name]: list.join(alphaPciNameSeparator) },
  }));
};

/**
 * How a property stands in a form: always written, written as the item likes with its group, or
 * never.
 *
 * @param presence The property's presence.
 * @param decided The deciding property's value in the form, none for a record with no decider.
 * @returns How it stands.
 */
const standingOf = (
  presence: AlphaPciPresence,
  decided: string | undefined,
): "absent" | "optional" | "required" => {
  switch (presence.kind) {
    case "optional":
    case "required": {
      return presence.kind;
    }
    case "optional-when":
    case "required-when": {
      if (decided === undefined || !presence.values.includes(decided)) {
        return "absent";
      }

      return presence.kind === "required-when" ? "required" : "optional";
    }
  }
};

/**
 * The group of a property written as the item likes, none for one always written.
 *
 * @param presence The property's presence.
 * @returns The group.
 */
const groupOf = (presence: AlphaPciPresence): string | undefined =>
  presence.kind === "optional" || presence.kind === "optional-when" ? presence.group : undefined;

/**
 * The property deciding the others' presence in a record, none when no property does.
 *
 * @param record The record.
 * @returns Its name.
 */
const deciderOf = (record: AlphaPciProperties): string | undefined =>
  Object.values(record).flatMap(({ presence }) =>
    presence.kind === "optional-when" || presence.kind === "required-when"
      ? [presence.property]
      : [],
  )[0];

/**
 * Every set one of each list's sets, merged: the product of the lists.
 *
 * @param lists The lists.
 * @returns The sets.
 */
const productOf = (lists: readonly (readonly Written[])[]): readonly Written[] => {
  const [first, ...rest] = lists;

  return first === undefined
    ? [{}]
    : first.flatMap((head) => productOf(rest).map((tail) => ({ ...head, ...tail })));
};

/**
 * A form of a record: the deciding property's value, none for a record with no decider, its groups
 * by name with their properties, and every property set it writes.
 */
interface Form {
  readonly decided: string | undefined;
  readonly groups: ReadonlyMap<string, readonly string[]>;
  readonly sets: readonly Written[];
}

/**
 * Every property set a record writes, by form: each property the form always writes at each of
 * its values, each group it writes as the item likes left out or written whole at each of its
 * properties' values, and nothing else.
 *
 * @param record The record.
 * @returns The forms.
 */
const formsOf = (record: AlphaPciProperties): readonly Form[] => {
  const decider = deciderOf(record);
  const decidedValues: readonly (string | undefined)[] =
    decider === undefined ? [undefined] : valuesOf(record, decider);

  return decidedValues.map((decided) => {
    const entries = Object.entries(record);
    const choicesOf = (name: string): readonly Written[] =>
      (name === decider && decided !== undefined ? [decided] : valuesOf(record, name)).map(
        (value) => ({ [name]: value }),
      );
    const required = entries.filter(
      ([, { presence }]) => standingOf(presence, decided) === "required",
    );
    const requiredNames = required.flatMap(([name, { grammar }]) =>
      grammar.kind === "name" || grammar.kind === "names" ? [name] : [],
    );
    const optional = entries.filter(
      ([, { presence }]) => standingOf(presence, decided) === "optional",
    );
    const groups = new Map(
      [...new Set(optional.map(([, { presence }]) => groupOf(presence)))].map((group) => [
        group ?? assert.fail("an optional property has a group"),
        optional.filter(([, { presence }]) => groupOf(presence) === group).map(([name]) => name),
      ]),
    );
    const groupChoices = [...groups.values()].map((names): readonly Written[] => [
      {},
      ...productOf(names.map(choicesOf)),
    ]);

    return {
      decided,
      groups,
      sets: productOf([
        ...required.flatMap(([name]) => (requiredNames.includes(name) ? [] : [choicesOf(name)])),
        ...groupChoices,
      ]).flatMap((set) =>
        requiredNames.length === 0
          ? [set]
          : [0, 1].map((form) => ({ ...set, ...namedIn(record, requiredNames, set, form) })),
      ),
    };
  });
};

/**
 * Name a property's place in a set: its value, or absent.
 *
 * @param set The set.
 * @param name The property.
 * @returns The place.
 */
const placeOf = (set: Written, name: string): string => `${name}=${set[name] ?? "(absent)"}`;

/**
 * A set less one of its properties.
 *
 * @param set The set.
 * @param name The property.
 * @returns The set without it.
 */
const without = (set: Written, name: string): Written =>
  Object.fromEntries(Object.entries(set).filter(([key]) => key !== name));

/**
 * Draw a module's contract from its record, with the suite's own rules tying one property to
 * another.
 *
 * @param module The module.
 * @param accepts Whether the suite's rules accept a set the record writes.
 * @returns The contract.
 */
export const contractOf = (
  module: AlphaPciModule<string>,
  accepts: (properties: Written) => boolean,
): Contract => {
  const record = module.properties;
  const names = Object.keys(record);
  const forms = formsOf(record).map((form) => ({ ...form, sets: form.sets.filter(accepts) }));
  const written = new Set(
    forms.flatMap(({ sets }) => sets.flatMap((set) => names.map((name) => placeOf(set, name)))),
  );
  const unwritten = forms.flatMap(({ decided }) =>
    names.flatMap((name) => {
      const property = record[name] ?? assert.fail(name);

      return standingOf(property.presence, decided) === "absent"
        ? []
        : valuesOf(record, name)
            .map((value) => placeOf({ [name]: value }, name))
            .filter((place) => !written.has(place));
    }),
  );
  const covered = new Set<string>();
  const booting = forms.map((form) => ({
    ...form,
    sets: form.sets.filter((set) => {
      const places = names.map((name) => `${form.decided ?? ""} ${placeOf(set, name)}`);
      const fresh = places.some((place) => !covered.has(place));

      for (const place of places) {
        covered.add(place);
      }

      return fresh;
    }),
  }));
  const everyBooting = booting.flatMap(({ sets }) => sets);
  const strays = [
    ...new Set([...alphaPciModules.flatMap((each) => Object.keys(each.properties)), ...madeUp]),
  ]
    .filter((name) => !names.includes(name))
    .toSorted();
  const cases: readonly ContractCase[] = [
    ...everyBooting.map((properties): ContractCase => ({ kind: "boots", properties })),
    ...strays.map((name, at): ContractCase => ({
      kind: "stray",
      name,
      properties: {
        ...(everyBooting[at % everyBooting.length] ?? assert.fail("no set boots")),
        [name]: "1",
      },
    })),
    ...booting.flatMap(({ decided, groups, sets }) => {
      const base = sets[0] ?? assert.fail(`no set the suite accepts in the form ${decided ?? ""}`);

      return [
        ...names.flatMap((name): readonly ContractCase[] => {
          const property = record[name] ?? assert.fail(name);
          const standing = standingOf(property.presence, decided);

          if (standing === "required") {
            return [{ kind: "missing", name, properties: without(base, name) }];
          }

          return standing === "absent"
            ? [
                {
                  kind: "other-form",
                  name,
                  properties: { ...base, [name]: valuesOf(record, name)[0] ?? "1" },
                },
              ]
            : [];
        }),
        ...[...groups.values()]
          .filter((members) => members.length > 1)
          .flatMap((members): readonly ContractCase[] => {
            const whole =
              sets.find((set) => members.every((name) => set[name] !== undefined)) ??
              assert.fail(`no set the suite accepts writes ${members.join(", ")}`);

            return members.map((name) => ({
              kind: "missing",
              name,
              properties: without(whole, name),
            }));
          }),
      ];
    }),
    ...names.flatMap((name) =>
      outsideOf(record, name).map(({ edge, outside }): ContractCase => ({
        kind: "outside",
        name,
        properties: {
          ...(forms.flatMap(({ sets }) => sets).find((set) => set[name] === edge) ??
            assert.fail(`no set the suite accepts writes ${placeOf({ [name]: edge }, name)}`)),
          [name]: outside,
        },
      })),
    ),
    ...names.flatMap((name) =>
      listsOutside(
        record,
        name,
        forms.flatMap(({ sets }) => sets),
      ),
    ),
  ];

  return {
    cases: finite(
      map(int(0, cases.length - 1), (at) => cases[at] ?? assert.fail(`no case ${String(at)}`)),
    ),
    count: cases.length,
    unwritten,
  };
};

/**
 * Name a case for a report: its kind, the property it is about, and its set.
 *
 * @param contractCase The case.
 * @returns Its name.
 */
export const caseName = (contractCase: ContractCase): string =>
  `${contractCase.kind}${contractCase.kind === "boots" ? "" : ` ${attributeOf(contractCase.name)}`} ${JSON.stringify(contractCase.properties)}`;

/**
 * Whether a message names an attribute as a whole word: `data-parts`, never inside
 * `data-shown-parts`.
 *
 * @param message The message.
 * @param attribute The attribute.
 * @returns Whether it names it.
 */
const names = (message: string, attribute: string): boolean =>
  message.split(regex("[^a-z-]+", "u")).some((word) => word === attribute);

/**
 * The attributes a refusal says the module reads: those its `it reads … alone` lists.
 *
 * @param message The refusal.
 * @returns The attributes, sorted; none when it lists none.
 */
const readsOf = (message: string): readonly string[] =>
  (regex("it reads (?<listed>.+?) alone", "u").exec(message)?.groups.listed ?? "")
    .split(regex(", | and ", "u"))
    .filter((each) => each !== "")
    .toSorted();

/**
 * Judge how a module met a case of its contract: a set that boots is running, and any other is
 * refused; a stray, a missing or another form's property by an error naming it, a stray's naming
 * every property of the record and no other; a value outside its grammar by the module's refusal,
 * which may name the rule tying it to another property rather than it.
 *
 * @param module The module.
 * @param contractCase The case.
 * @param started How the frame came up.
 * @param thrown The messages of the errors the frame threw.
 */
export const judge = (
  module: AlphaPciModule<string>,
  contractCase: ContractCase,
  started: "failed" | "ready",
  thrown: readonly string[],
): void => {
  const name = caseName(contractCase);

  if (contractCase.kind === "boots") {
    assert.strictEqual(started, "ready", `${name} boots: it threw ${thrown.join(" | ")}`);

    return;
  }

  assert.strictEqual(started, "failed", `${name} is refused`);

  if (contractCase.kind === "outside") {
    return;
  }

  const attribute = attributeOf(contractCase.name);
  const naming = thrown.filter((message) => names(message, attribute));

  assert.isNotEmpty(
    naming,
    `${name} is refused naming ${attribute}: it threw ${thrown.join(" | ")}`,
  );

  if (contractCase.kind === "stray") {
    assert.deepStrictEqual(
      readsOf(naming[0] ?? ""),
      Object.keys(module.properties).map(attributeOf).toSorted(),
      `${name}: the refusal lists the record's names: it threw ${naming.join(" | ")}`,
    );
  }
};

/**
 * Give the name of words a suite's item takes for a `name` property ({@link withNames}): "the tick
 * name" for `tickName`.
 *
 * @param module The module.
 * @param name The property's dataset name.
 * @returns The name.
 */
export const wordsNameOf = (module: AlphaPciModule<string>, name: string): string =>
  namesOf(module.properties, name)[1];

/**
 * Give an item's properties the names its form writes, as a part table would: each `name`
 * property the form always writes, and each of a group the item writes another property of, its
 * name of words ({@link namesOf}, "the tick name"), and each `names` property its list of words for
 * the count the item writes ({@link listOf}). The suites' items are documents the database
 * admitted as they are, which write the module's other properties alone; a suite hosts each with
 * its names given here, so every name it reads back is its property's own.
 *
 * @param module The module.
 * @param properties The item's properties.
 * @returns The properties with the names.
 */
export const withNames = (module: AlphaPciModule<string>, properties: Written): Written => {
  const record = module.properties;
  const decider = deciderOf(record);
  const decided = decider === undefined ? undefined : properties[decider];

  const given = Object.entries(record).flatMap(
    ([name, { grammar, presence }]): readonly (readonly [string, string])[] => {
      const standing = standingOf(presence, decided);
      const group = groupOf(presence);
      const writes =
        standing === "required" ||
        (standing === "optional" &&
          Object.entries(record).some(
            ([other, each]) =>
              other !== name && groupOf(each.presence) === group && properties[other] !== undefined,
          ));

      if (!writes) {
        return [];
      }

      if (grammar.kind === "names") {
        return [[name, listOf(record, name, Number(properties[grammar.count]), 1)]];
      }

      return grammar.kind === "name" ? [[name, wordsNameOf(module, name)]] : [];
    },
  );

  return Object.fromEntries([...Object.entries(properties), ...given]);
};

/**
 * One element of a PCI's frame that carries an accessible name of its own, an `aria-label`: its
 * name, its tag, its role and its `data-*` attributes by dataset name, in document order.
 */
export interface Labelled {
  readonly data: Readonly<Record<string, string>>;
  readonly label: string;
  readonly role: string;
  readonly tag: string;
}

/**
 * Read every element of the PCI's markup in the frame that carries an `aria-label`, in document
 * order: run in the frame's document by a hosted page's `read`, so it reaches nothing outside
 * itself.
 *
 * @returns The labelled elements.
 */
export const readLabelled = (): readonly Labelled[] =>
  [...document.querySelectorAll("[data-pci-dom] [aria-label]")].map((element) => ({
    data: Object.fromEntries(
      Object.entries(
        element instanceof HTMLElement || element instanceof SVGElement ? element.dataset : {},
      ).flatMap(([name, value]) => (value === undefined ? [] : [[name, value]])),
    ),
    label: element.getAttribute("aria-label") ?? "",
    role: element.getAttribute("role") ?? "",
    tag: element.localName,
  }));

/**
 * Require each accessible name a module writes to be the value of the `name` property its part
 * reads, as the item wrote it, or for a `names` property the entry of the part's place, the parts
 * that read one list taken in document order, which is their place order: `nameFor` says which
 * property each labelled element's part reads, none for an element no part of the module is, which
 * fails. A module that says a part in a word of its own, joins a name to another text, writes one
 * part's name on another, or one entry on every part, fails.
 *
 * @param module The module.
 * @param properties The properties the PCI was made with.
 * @param labelled Each labelled element of its frame, in document order ({@link readLabelled}).
 * @param nameFor The `name` property an element's part reads, by dataset name, given its place
 *   among the labelled elements.
 * @param why The case.
 */
export const namedAs = (
  module: AlphaPciModule<string>,
  properties: Written,
  labelled: readonly Labelled[],
  nameFor: (element: Labelled, at: number) => string | undefined,
  why: string,
): void => {
  assert.isNotEmpty(labelled, `${why}: the PCI names its parts`);

  const places = new Map<string, number>();

  for (const [at, element] of labelled.entries()) {
    const name = nameFor(element, at);

    assert.isDefined(
      name,
      `${why}: the ${element.tag} ${JSON.stringify(element.data)} named "${element.label}" is a part the module names`,
    );

    const kind = module.properties[name]?.grammar.kind;

    assert.include(
      ["name", "names"],
      kind,
      `${why}: ${attributeOf(name)} is a name property of the module's record`,
    );

    const place = places.get(name) ?? 0;

    places.set(name, place + 1);

    assert.strictEqual(
      element.label,
      kind === "names"
        ? (properties[name] ?? "").split(alphaPciNameSeparator)[place]
        : properties[name],
      `${why}: the ${element.tag} ${JSON.stringify(element.data)} is named by ${attributeOf(name)}${kind === "names" ? `'s entry ${String(place + 1)}` : ""} as written`,
    );
  }
};
