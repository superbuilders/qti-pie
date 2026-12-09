/**
 * The views a composition's host reads off its data (`GrammarFacts` of
 * `#pantry/grammar/compose.ts`): `Admission`, each family's sources and shared positions, name
 * resolution and the declared types, each index built once, on its first read, from the data's
 * rows. A composition run
 * by `compose` and production's stored one (`#pantry/grammar/production.ts`) read their views
 * through {@link grammarOf} alike, so the two answer alike; and this module loads no generator and
 * no vocabulary, so a process that reads the stored composition loads none.
 *
 * @module
 */
import { Array as Arr, Option } from "effect";
import type { Admission, AdmittedChild } from "#pantry/grammar/admission.ts";
import type { AttributeGrammar, Use } from "#pantry/grammar/attributes.ts";
import { once, tupleKey } from "#pantry/grammar/closed.ts";
import type { Roster } from "#pantry/grammar/closed.ts";
import type { Grammar, GrammarFacts } from "#pantry/grammar/compose.ts";
import type { ContentFacts, ContentGrammar } from "#pantry/grammar/content.ts";
import { resolution } from "#pantry/grammar/rosters.ts";
import type { XsiFacts, XsiTypes } from "#pantry/grammar/xsi.ts";
import type { Source } from "#pantry/vocab/inventory/types.ts";

/**
 * Read a content grammar's views off its data: `Admission`, through each family's admission map,
 * and each family's sources and shared positions, every index built once. A stored composition
 * and a fresh one read their views through this one function, so the two answer alike.
 *
 * @param content - The content grammar as data.
 * @returns `Admission` and the content grammar with its views.
 */
export const contentViews = <K extends string>(
  content: ContentFacts<K>,
): { readonly admission: Admission; readonly content: ContentGrammar<K> } => {
  const families = once(
    () => new Map(content.positionSources.map((family) => [family.parent, family])),
  );
  const sharedNumbers = once(
    () =>
      new Map(
        content.sharedNumbers.map(({ kind, model, numbers }) => [tupleKey([model, kind]), numbers]),
      ),
  );
  const statedSources = once(
    () =>
      new Map(
        content.stated.map(({ child, parent, source }) => [tupleKey([parent, child]), source]),
      ),
  );
  const sourceOf = (key: {
    readonly parent: string;
    readonly position: string;
  }): Option.Option<Source> =>
    Option.flatMap(Option.fromNullishOr(families().get(key.parent)), (family) => {
      const number = Number(key.position);

      return number === 0
        ? Option.some(family.source)
        : Arr.findFirst(family.positions, (held) => held.number === number).pipe(
            Option.map(({ source }) => source),
          );
    });
  const lookup = (key: AdmittedChild) =>
    Option.flatMap(content.contentModelOf.lookup(key), ({ admission }) =>
      content.admissionIn.lookup({ child: key.child, map: admission }),
    );

  return {
    admission: {
      lookup,
      sourceOf: (key) =>
        Option.flatMap(lookup(key), ({ position: at }) =>
          Option.orElse(
            Option.fromUndefinedOr(statedSources().get(tupleKey([key.parent, key.child]))),
            () => sourceOf({ parent: key.parent, position: at }),
          ),
        ),
    },
    content: {
      ...content,
      sharedPositions: ({ kind, parent }) =>
        Option.match(content.sharedModelOf.lookup({ parent }), {
          onNone: () => [],
          onSome: ({ model: shared }) => sharedNumbers().get(tupleKey([shared, kind])) ?? [],
        }),
      sourceOf,
    },
  };
};

/**
 * Read the `xsi:type` relations' views off their data: the declared types, indexed once by kind.
 *
 * @param facts - The relations as data.
 * @returns The relations with {@link XsiTypes.declaredType}.
 */
export const xsiViews = <K extends string>(facts: XsiFacts<K>): XsiTypes<K> => {
  const declared = once(
    () => new Map(facts.declared.map(({ kind, type }) => [kind, type] as const)),
  );

  return { ...facts, declaredType: (kind) => Option.fromNullishOr(declared().get(kind)) };
};

/**
 * Read a composition's views off its data: `Admission` and the content grammar's views
 * ({@link contentViews}), name resolution ({@link resolution}) and the declared types
 * ({@link xsiViews}), each index built once. A composition run here and production's stored one
 * (`#pantry/grammar/production.ts`) read their views through this one function.
 *
 * @param facts - The composition's data.
 * @returns The grammar.
 */
export const grammarOf = <K extends string, N extends string>(
  facts: GrammarFacts<K, N>,
): Grammar<K, N> => {
  const { admission, content } = contentViews(facts.content);

  return {
    ...facts,
    admission,
    content,
    kinds: resolution(facts.kinds, (parent, kind) =>
      Option.isSome(admission.lookup({ child: kind, parent })),
    ),
    xsi: xsiViews(facts.xsi),
  };
};

/**
 * An element's governing type and where it stands: the key an element's attributes and text are
 * read under.
 */
export interface GoverningKey {
  /**
   * The element's governing type, a `TypeName` handle, where a named type governs it: none for an
   * element of an anonymous declared type, a foreign element its `xsi:type` gives no type, and a
   * node that is no element.
   */
  readonly governs: Option.Option<string>;
  readonly kind: string;
}

/**
 * Find the governor of an element: the (kind, type) pair its governing type makes it, where that
 * type governs it in place of its kind's declared type (spec reading `governing-type`), or is a
 * simple type that governs a foreign element's text (spec reading `wildcard-xsi-type`).
 *
 * @param grammar - The attribute grammar.
 * @param key - The element's kind and governing type.
 * @returns The `Governor` handle, or none where the element reads its kind's own rows: its
 *   declared type governs it, or no named type, or a complex type a foreign element is not checked
 *   against (spec reading `unchecked-xsi-type`).
 */
export const governorOf = (grammar: AttributeGrammar, key: GoverningKey): Option.Option<string> =>
  key.governs.pipe(
    Option.flatMap((governs) =>
      Option.map(grammar.governor.lookup({ governs, kind: key.kind }), ({ governor }) => governor),
    ),
  );

/**
 * Find the row of an attribute name an element admits: its governor's, where one governs it, else
 * its kind's.
 *
 * @param grammar - The attribute grammar.
 * @param key - The element's kind and governing type, and the attribute's name.
 * @returns The admitted name's domain, use and position, or none where the element does not admit
 *   it.
 */
export const admissionOf = (
  grammar: AttributeGrammar,
  key: GoverningKey & { readonly name: string },
): Option.Option<{ readonly domain: string; readonly position: number; readonly use: Use }> => {
  const read = ({
    domain,
    position,
    use,
  }: {
    readonly domain: string;
    readonly position: string;
    readonly use: Use;
  }) => ({ domain, position: Number(position), use });

  return Option.match(governorOf(grammar, key), {
    onNone: () => Option.map(grammar.admission.lookup(key), read),
    onSome: (governor) => Option.map(grammar.governed.lookup({ governor, name: key.name }), read),
  });
};

/**
 * Read the attributes an element admits, by position: each admitted name with its domain and use,
 * positions ascending, under its governor where one governs it ({@link admissionOf}).
 *
 * @param grammar - The attribute grammar.
 * @param names - The `AttributeName` roster.
 * @param kind - The kind.
 * @param governs - The element's governing type, its kind's own rows for none or one that is no
 *   governor.
 * @returns The element's admitted attributes, in position order.
 */
export const admittedOf = (
  grammar: AttributeGrammar,
  names: Roster<string>,
  kind: string,
  governs: Option.Option<string>,
): readonly {
  readonly domain: string;
  readonly name: string;
  readonly position: number;
  readonly use: Use;
}[] =>
  names.handles
    .flatMap((name) =>
      Option.match(admissionOf(grammar, { governs, kind, name }), {
        onNone: () => [],
        onSome: (row) => [{ ...row, name }],
      }),
    )
    .toSorted((left, right) => left.position - right.position);

/**
 * Read `Required`'s row for an element: the positions of the attributes it must carry, the side of
 * its governor's or its kind's admission that `use = required` selects. An element's `attrs` must
 * contain it, `bit_count(required & ~attrs) = 0` (AL3).
 *
 * @param grammar - The attribute grammar.
 * @param names - The `AttributeName` roster.
 * @param kind - The kind.
 * @param governs - The element's governing type, its kind's own rows for none or one that is no
 *   governor.
 * @returns The required positions.
 */
export const requiredOf = (
  grammar: AttributeGrammar,
  names: Roster<string>,
  kind: string,
  governs: Option.Option<string>,
): ReadonlySet<number> =>
  new Set(
    admittedOf(grammar, names, kind, governs)
      .filter(({ use }) => use === "required")
      .map(({ position }) => position),
  );

/**
 * Find the domain an element's text is read in: its governing type's simple content, where a
 * governor governs it, else its kind's `TextDomain`.
 *
 * @param grammar - The attribute grammar.
 * @param key - The element's kind and governing type.
 * @returns The `ValueDomain` handle, or none where the element's text is in no domain: its kind or
 *   its governing type has no simple content.
 */
export const textDomainOf = (grammar: AttributeGrammar, key: GoverningKey): Option.Option<string> =>
  Option.match(governorOf(grammar, key), {
    onNone: () => Option.map(grammar.text.lookup(key), ({ domain }) => domain),
    onSome: () =>
      key.governs.pipe(
        Option.flatMap((governs) =>
          Option.map(grammar.typeText.lookup({ governs }), ({ domain }) => domain),
        ),
      ),
  });
