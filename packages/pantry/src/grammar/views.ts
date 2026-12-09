/**
 * The views a composition's host reads off its data (`GrammarFacts` of
 * `#pantry/grammar/compose.ts`): `Admission`, each family's sources and shared positions, name
 * resolution and the declared types, each index built once from the data's rows. A composition run
 * by `compose` and production's stored one (`#pantry/grammar/production.ts`) read their views
 * through {@link grammarOf} alike, so the two answer alike; and this module loads no generator and
 * no vocabulary, so a process that reads the stored composition loads none.
 *
 * @module
 */
import { Array as Arr, Option } from "effect";
import type { Admission, AdmittedChild } from "#pantry/grammar/admission.ts";
import { tupleKey } from "#pantry/grammar/closed.ts";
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
  const families = new Map(content.positionSources.map((family) => [family.parent, family]));
  const sharedNumbers = new Map(
    content.sharedNumbers.map(({ kind, model, numbers }) => [tupleKey([model, kind]), numbers]),
  );
  const statedSources = new Map(
    content.stated.map(({ child, parent, source }) => [tupleKey([parent, child]), source]),
  );
  const sourceOf = (key: {
    readonly parent: string;
    readonly position: string;
  }): Option.Option<Source> =>
    Option.flatMap(Option.fromNullishOr(families.get(key.parent)), (family) => {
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
            Option.fromUndefinedOr(statedSources.get(tupleKey([key.parent, key.child]))),
            () => sourceOf({ parent: key.parent, position: at }),
          ),
        ),
    },
    content: {
      ...content,
      sharedPositions: ({ kind, parent }) =>
        Option.match(content.sharedModelOf.lookup({ parent }), {
          onNone: () => [],
          onSome: ({ model: shared }) => sharedNumbers.get(tupleKey([shared, kind])) ?? [],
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
  const declared = new Map(facts.declared.map(({ kind, type }) => [kind, type] as const));

  return { ...facts, declaredType: (kind) => Option.fromNullishOr(declared.get(kind)) };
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
