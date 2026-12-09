/**
 * The property contract of one of Alpha's PCI modules, drawn from the record its entry in
 * `@qti-pie/plate/alpha/pci-modules` exports, as cases a suite boots the module on: each property
 * set the record admits and the suite's own rules accept boots; a set with a property outside the
 * record (one of another module's record, or a made-up name) is refused naming that property and
 * every name the record holds; a set without a property its form always writes, or without one of
 * a group it writes, is refused naming it; a set with a property of another form is refused naming
 * it; and a set writing one property just outside its grammar is refused.
 *
 * A module file imports nothing, so its reader holds its names apart from the record. These cases
 * hold the two together: a module that stops refusing a stray boots a stray's case, and a module
 * that reads a name the record lacks lists it in its refusal, which the case compares with the
 * record. The values a set writes are each grammar's edges, its every value for an enumeration, so
 * a record looser than the module at an edge fails a set that boots or leaves a value no accepted
 * set writes; and the values just outside each edge (one below the least, one above the most, a
 * leading zero, no value of an enumeration, a text padded with a space), so a record tighter than
 * the module at an edge fails a case that must be refused.
 *
 * Test support for the suites of `src/alpha/`.
 *
 * @module
 */
import { assert } from "@effect/vitest";
import { regex } from "arkregex";
import { finite, int, map } from "@bjornpagen/testing/gen";
import type { FiniteSpace } from "@bjornpagen/testing/gen";
import { alphaPciModules } from "@qti-pie/plate/alpha/pci-modules";
import type {
  AlphaPciGrammar,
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
type ContractCase =
  | { readonly kind: "boots"; readonly properties: Written }
  | {
      readonly kind: "missing" | "other-form" | "outside" | "stray";
      readonly name: string;
      readonly properties: Written;
    };

/**
 * A module's contract as a suite runs it: its cases, as a space an exhaustion runs every case of,
 * how many there are, and each grammar value no set the suite accepts writes in a form that writes
 * its property, by the form's deciding value and the property (`whole=set: parts=8`).
 */
interface Contract {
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
 * Write a property's dataset name as the attribute an item writes, `perRow` as `data-per-row`.
 *
 * @param name The dataset name.
 * @returns The attribute's name.
 */
export const attributeOf = (name: string): string =>
  `data-${name.replaceAll(regex("[A-Z]", "gu"), (letter) => `-${letter.toLowerCase()}`)}`;

/**
 * The values a set writes for a grammar: an enumeration's every value; an integer's two least and
 * two greatest; a text at its least and its most length.
 *
 * @param grammar The grammar.
 * @returns The values, none twice.
 */
const valuesOf = (grammar: AlphaPciGrammar): readonly string[] => {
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
    case "text": {
      return [...new Set([grammar.least, grammar.most])].map((length) => "T".repeat(length));
    }
  }
};

/**
 * The values just outside a grammar, each beside the edge value it steps from, so a set at that
 * edge with it alone changed breaks the grammar: no value of an enumeration (one longer than every
 * value it holds), beside its first; an integer one below its least and its least with a leading
 * zero, beside its least, and one above its most, beside its most; a text one character shorter
 * than its least (where its least is a character or more) and its least padded with a space,
 * beside its least, and one longer than its most, beside its most. Such a set may break a
 * rule tying the property to another too (a line's end of 0 is no end past its start, a shown
 * model's 4 shaded parts are no fewer than its parts), where that rule already holds the property
 * inside the edge, and its case cannot tell the two refusals apart.
 *
 * @param grammar The grammar.
 * @returns Each value outside, with the edge value it steps from.
 */
export const outsideValuesOf = (
  grammar: AlphaPciGrammar,
): readonly { readonly edge: string; readonly outside: string }[] => {
  switch (grammar.kind) {
    case "enumeration": {
      return [
        {
          edge: grammar.values[0],
          outside: "x".repeat(
            grammar.values.reduce((longest, value) => Math.max(longest, value.length), 0) + 1,
          ),
        },
      ];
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
    case "text": {
      const least = "T".repeat(grammar.least);
      const most = "T".repeat(grammar.most);

      return [
        ...(grammar.least > 0 ? [{ edge: least, outside: "T".repeat(grammar.least - 1) }] : []),
        { edge: least, outside: `${least} ` },
        { edge: most, outside: `${most}T` },
      ];
    }
  }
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
 * The property deciding the others' presence in a record, none when no property does. A record
 * holds at most one (`AlphaPciPresence`), which plate's `alphaPciModule` holds every module to; a
 * record with two is refused here, naming them, rather than read by the first alone.
 *
 * @param record The record.
 * @returns Its name.
 */
const deciderOf = (record: AlphaPciProperties): string | undefined => {
  const deciders = [
    ...new Set(
      Object.values(record).flatMap(({ presence }) =>
        presence.kind === "optional-when" || presence.kind === "required-when"
          ? [presence.property]
          : [],
      ),
    ),
  ].toSorted();

  return deciders.length > 1
    ? assert.fail(`at most one property decides the others: ${deciders.join(" and ")} do`)
    : deciders[0];
};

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
    decider === undefined
      ? [undefined]
      : valuesOf(record[decider]?.grammar ?? assert.fail(decider));

  return decidedValues.map((decided) => {
    const entries = Object.entries(record);
    const choicesOf = (name: string, grammar: AlphaPciGrammar): readonly Written[] =>
      (name === decider && decided !== undefined ? [decided] : valuesOf(grammar)).map((value) => ({
        [name]: value,
      }));
    const required = entries.filter(
      ([, { presence }]) => standingOf(presence, decided) === "required",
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
      ...productOf(
        names.map((name) => choicesOf(name, record[name]?.grammar ?? assert.fail(name))),
      ),
    ]);

    return {
      decided,
      groups,
      sets: productOf([
        ...required.map(([name, { grammar }]) => choicesOf(name, grammar)),
        ...groupChoices,
      ]),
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
  const decider = deciderOf(record);
  const formPlace = (decided: string | undefined, place: string): string =>
    decider === undefined || decided === undefined ? place : `${decider}=${decided}: ${place}`;
  const written = new Set(
    forms.flatMap(({ decided, sets }) =>
      sets.flatMap((set) => names.map((name) => formPlace(decided, placeOf(set, name)))),
    ),
  );
  const unwritten = forms.flatMap(({ decided }) =>
    names.flatMap((name) => {
      const property = record[name] ?? assert.fail(name);

      return standingOf(property.presence, decided) === "absent"
        ? []
        : (name === decider && decided !== undefined ? [decided] : valuesOf(property.grammar))
            .map((value) => formPlace(decided, placeOf({ [name]: value }, name)))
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
                  properties: { ...base, [name]: valuesOf(property.grammar)[0] ?? "1" },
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
      outsideValuesOf((record[name] ?? assert.fail(name)).grammar).map(
        ({ edge, outside }): ContractCase => ({
          kind: "outside",
          name,
          properties: {
            ...(forms.flatMap(({ sets }) => sets).find((set) => set[name] === edge) ??
              assert.fail(`no set the suite accepts writes ${placeOf({ [name]: edge }, name)}`)),
            [name]: outside,
          },
        }),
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
 * How a module's refusal of its properties opens: the error its generated properties reader throws,
 * `AlphaPciRefusedError` (`#plate/alpha/pci-properties.part`), naming the module and its type
 * identifier, or, for a rule across its properties the module keeps itself, its own error, its id
 * in Pascal case then `RefusedError` (`ShadePartsRefusedError`).
 *
 * @param module The module.
 * @returns The openings.
 */
const refusalsOf = (module: AlphaPciModule<string>): readonly string[] => [
  `AlphaPciRefusedError: The ${module.id} PCI (${module.typeIdentifier}) cannot run: `,
  `${module.id
    .split("-")
    .map((word) => `${word.slice(0, 1).toUpperCase()}${word.slice(1)}`)
    .join("")}RefusedError: `,
];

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
 * refused by the module's own refusal (its `RefusedError`) naming the property, never by any other
 * error, which a crash would throw as well: a stray, a missing or another form's property, or a
 * value outside its grammar; a stray's refusal names every property of the record and no other.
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

  const attribute = attributeOf(contractCase.name);
  const refusals = refusalsOf(module);
  const naming = thrown.filter(
    (message) =>
      refusals.some((refusal) => message.startsWith(refusal)) && names(message, attribute),
  );

  assert.isNotEmpty(
    naming,
    `${name} is refused by the module naming ${attribute}: it threw ${thrown.join(" | ")}`,
  );

  if (contractCase.kind === "stray") {
    assert.deepStrictEqual(
      readsOf(naming[0] ?? ""),
      Object.keys(module.properties).map(attributeOf).toSorted(),
      `${name}: the refusal lists the record's names: it threw ${naming.join(" | ")}`,
    );
  }
};
