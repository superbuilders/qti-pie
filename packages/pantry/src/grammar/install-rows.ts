/**
 * The rows `#pantry/grammar/install.ts` declares that it derives from the composition rather than
 * reads off it: the shared step and each symbol set's first position, the attribute models and
 * their families, the counted models, `GoverningOf`, `BarredOf`'s slots, `FollowSetOf`'s endings
 * and the widest kind namespace. Each is a pure function of the grammar, so the
 * composition derives them once (`composeFacts` of `#pantry/grammar/compose.ts`) and production's
 * stored grammar holds them (`installRows`), and a process that declares the relations reads them
 * there: deriving them at load took a third of `install.ts`'s own load (lane PANTRY-LOAD,
 * 2026-12-09). The functions read the grammar's data and views only, never grizzle.
 *
 * @module
 */
import { Option } from "effect";
import type { AttributeCount, AttributeGrammar, Use } from "#pantry/grammar/attributes.ts";
import { rowsAt, tupleKey } from "#pantry/grammar/closed.ts";
import type { Roster } from "#pantry/grammar/closed.ts";
import type { ContentGrammar } from "#pantry/grammar/content.ts";
import type { XsiFacts } from "#pantry/grammar/xsi.ts";

/**
 * What the derivations read of a composition: its content grammar with its views, its attribute
 * grammar, its kinds, its `xsi:type` relations and its attribute counts.
 */
export interface InstallInput<K extends string, N extends string> {
  readonly attributeCounts: readonly AttributeCount[];
  readonly attributes: AttributeGrammar<K, N>;
  readonly barredBy: {
    readonly rows: readonly {
      readonly name: string;
      readonly parent: K;
      readonly position: string;
    }[];
  };
  readonly content: ContentGrammar;
  readonly kinds: {
    readonly elementName: { readonly rows: readonly { readonly namespace: string }[] };
    readonly nodeKind: Roster<string>;
  };
  readonly xsi: Pick<XsiFacts<K>, "typeName" | "xsiType">;
}

/**
 * One row of the attribute grammar under its governor: a kind's own row or a governing type's.
 */
export interface AttributeRow<N extends string = string> {
  readonly domain: string;
  readonly governor: string;
  readonly name: N;
  readonly position: string;
  readonly use: Use;
}

/**
 * The rows `install.ts` declares from {@link installRowsOf}.
 */
export interface InstallRows<K extends string = string, N extends string = string> {
  /**
   * `AttributeModelOf`'s rows: each governor's attribute model, in `Governor` code order.
   */
  readonly attributeModelOf: readonly { readonly governor: string; readonly model: string }[];
  /**
   * Every distinct attribute grammar of a governor, named by its first governor, with its rows in
   * slot order: `AttributeModel`'s handles, `AttributeSlots`' and `AttributeGrammar`'s rows.
   */
  readonly attributeModels: readonly {
    readonly handle: string;
    readonly rows: readonly AttributeRow<N>[];
  }[];
  /**
   * `BarredOf`'s rows: each barring's family, position, and the slot its attribute takes under the
   * family's own governor.
   */
  readonly barredOf: readonly {
    readonly parent: K;
    readonly position: string;
    readonly slot: string;
  }[];
  /**
   * The counted models: `CountedSlot`'s and `AttributeCountOf`'s rows.
   */
  readonly countedModels: readonly {
    readonly max: bigint;
    readonly min: bigint;
    readonly model: string;
    readonly slots: readonly string[];
  }[];
  /**
   * `FollowSetOf`'s rows: each model state's follow set, and whether a family may end there
   * (`Last`).
   */
  readonly followSetOf: readonly {
    readonly ends: boolean;
    readonly from: string;
    readonly model: string;
    readonly set: string;
  }[];
  /**
   * `GoverningOf`'s rows ({@link governingRowsOf}).
   */
  readonly governingOf: readonly {
    readonly governor: string;
    readonly governs: string;
    readonly kind: K;
  }[];
  /**
   * The UTF-8 bytes of the longest namespace name a vocabulary declares an element kind in.
   */
  readonly kindNamespaceBytes: number;
  /**
   * `SharedStep`'s rows.
   */
  readonly sharedStep: readonly {
    readonly follow: string;
    readonly symbols: string;
    readonly to: string;
  }[];
  /**
   * `SymbolFirst`'s rows.
   */
  readonly symbolFirst: readonly { readonly position: string; readonly set: string }[];
}

/**
 * The attribute grammar as the generators state it, a row per (governor, name): each attribute an
 * element may carry under its governor, with its value domain, its use and its slot among the names
 * the governor admits, slots 0 to n − 1. A kind's own rows are the grammar's `AttributeGrammar`, a
 * governing type's its `GovernedAttribute`.
 *
 * @param attributes - The attribute grammar.
 * @returns The rows, the kinds' first.
 */
export const attributeRowsOf = <K extends string, N extends string>(
  attributes: AttributeGrammar<K, N>,
): readonly AttributeRow<N>[] => [
  ...attributes.admission.rows.map(({ domain, kind, name, position, use }) => ({
    domain,
    governor: kind,
    name,
    position,
    use,
  })),
  ...attributes.governed.rows.map(({ domain, governor, name, position, use }) => ({
    domain,
    governor,
    name,
    position,
    use,
  })),
];

/**
 * The `Governor` roster's handles: the document layer's and every vocabulary's kinds, then the
 * (kind, type) governors the attribute grammar states, in its order.
 *
 * @param input - The composition.
 * @returns The handles, in code order.
 */
export const governorHandlesOf = <K extends string, N extends string>(
  input: Pick<InstallInput<K, N>, "attributes" | "kinds">,
) => [...input.kinds.nodeKind.handles, ...input.attributes.governor.payload[0].roster.handles];

/**
 * `GoverningOf`'s rows, on every (kind, governs) a law admits an element's named governing type at:
 * each `XsiType` row, and each foreign kind under every type. The two are disjoint, since a foreign
 * kind has no content model and so no `XsiType` row, and each is a set by its key, so every pair
 * has one row.
 *
 * @param input - The composition.
 * @param foreignKinds - The foreign element classes' kinds.
 * @returns The rows.
 */
export const governingRowsOf = <K extends string, N extends string>(
  input: Pick<InstallInput<K, N>, "attributes" | "xsi">,
  foreignKinds: readonly K[],
): readonly { readonly governor: string; readonly governs: string; readonly kind: K }[] => {
  const governing = (kind: K, governs: string) => ({
    governor: Option.match(input.attributes.governor.lookup({ governs, kind }), {
      onNone: () => kind,
      onSome: ({ governor }) => governor,
    }),
    governs,
    kind,
  });

  return [
    ...input.xsi.xsiType.rows.map(({ kind, type }) => governing(kind, type)),
    ...foreignKinds.flatMap((kind) =>
      input.xsi.typeName.handles.map((type) => governing(kind, type)),
    ),
  ];
};

/**
 * Each set's members, by set: a follow set's positions (`FollowMember`), a symbol set's
 * (`SymbolMember`).
 *
 * @param rows - The membership rows.
 * @param member - The member a row holds.
 * @returns The members by set.
 */
const membersBySet = <R extends { readonly set: string }>(
  rows: readonly R[],
  member: (row: R) => string,
): ReadonlyMap<string, ReadonlySet<string>> =>
  new Map(
    [...Map.groupBy(rows, ({ set }) => set)].map(
      ([set, held]) => [set, new Set(held.map(member))] as const,
    ),
  );

/**
 * The shared step's rows: for each follow set a state of a shared family's model reaches and each
 * symbol set its shared model names a kind at, the one position the two share, where they share
 * exactly one (`placedStep`'s `shared` arm, `#pantry/grammar/content.ts`: "a `shared` one to the
 * one of its positions the set holds"). A pair that shares none or several has no row: the member
 * claims a state instead (`SymbolFirst`), which N5 refuses.
 *
 * @param content - The content grammar.
 * @returns The rows.
 */
const sharedStepOf = (content: ContentGrammar): InstallRows["sharedStep"] => {
  const follows = membersBySet(content.followMember.rows, ({ to }) => to);
  const symbols = membersBySet(content.symbolMember.rows, ({ position }) => position);
  const modelOf = new Map(
    content.contentModelOf.rows.map(({ model, parent }) => [parent, model] as const),
  );
  const setsOf = Map.groupBy(content.followSetOf.rows, ({ model }) => model);
  const symbolSetsOf = Map.groupBy(content.symbolSetOf.rows, ({ model }) => model);
  const rows = new Map<string, InstallRows["sharedStep"][number]>();
  for (const { model: shared, parent } of content.sharedModelOf.rows) {
    const model = modelOf.get(parent);
    for (const { set: follow } of model === undefined ? [] : (setsOf.get(model) ?? [])) {
      for (const { set: symbolSet } of symbolSetsOf.get(shared) ?? []) {
        const held = follows.get(follow) ?? new Set<string>();
        const both = [...(symbols.get(symbolSet) ?? [])].filter((position) => held.has(position));
        const [to] = both;
        if (both.length === 1 && to !== undefined) {
          rows.set(tupleKey([follow, symbolSet]), { follow, symbols: symbolSet, to });
        }
      }
    }
  }

  return [...rows.values()];
};

/**
 * The first of the positions each symbol set holds, in the order the content grammar lists a
 * shared kind's positions (`sharedPositions`): the state a member of a shared kind claims where no
 * one of its positions follows and its predecessor's state is none of them.
 *
 * @param content - The content grammar.
 * @returns The rows.
 * @throws {Error} When a symbol set lists two positions first under two shared models, which a
 *   symbol set, one list of positions, cannot.
 */
const symbolFirstOf = (content: ContentGrammar): InstallRows["symbolFirst"] => {
  const sharedOf = new Map(
    content.sharedModelOf.rows.map(({ model, parent }) => [model, parent] as const),
  );
  const firsts = new Map<string, string>();
  for (const { kind, model, set } of content.symbolSetOf.rows) {
    const parent = sharedOf.get(model);
    const [first] = parent === undefined ? [] : content.sharedPositions({ kind, parent });
    const position = first === undefined ? undefined : String(first);
    const held = firsts.get(set);
    if (position !== undefined && held !== undefined && held !== position) {
      throw new Error(
        `The symbol set ${set} lists ${held} first under one shared model and ${position} under another, but a symbol set is one list of positions. Number the content grammar's symbol sets by their positions in order.`,
      );
    }
    if (position !== undefined) {
      firsts.set(set, position);
    }
  }

  return [...firsts].map(([set, position]) => ({ position, set }));
};

/**
 * The attribute models the grammar is keyed by: two governors whose rows are equal, name, domain,
 * use and slot alike, are one model (rule 0), so a few hundred models stand for every governor the
 * `Governor` roster holds, read in code order, the empty set among them. A model is named by its
 * first governor, which no earlier model took, since each governor is read once, so every handle
 * is a governor's, within a PostgreSQL name.
 *
 * @param input - The composition.
 * @returns Each governor's model, and the models with their rows.
 */
const attributeModelsOf = <K extends string, N extends string>(
  input: Pick<InstallInput<K, N>, "attributes" | "kinds">,
): Pick<InstallRows<K, N>, "attributeModelOf" | "attributeModels"> => {
  const byGovernor = Map.groupBy(attributeRowsOf(input.attributes), ({ governor }) => governor);
  const models: { readonly handle: string; readonly rows: readonly AttributeRow<N>[] }[] = [];
  const bySignature = new Map<string, string>();
  const attributeModelOf = governorHandlesOf(input).map((governor) => {
    /**
     * A governor no attribute row names admits the empty set.
     */
    const rows = rowsAt(byGovernor, governor).toSorted(
      (left, right) => Number(left.position) - Number(right.position),
    );
    const signature = tupleKey(
      rows.flatMap(({ domain, name, position, use }) => [position, name, domain, use]),
    );
    const model = bySignature.getOrInsertComputed(signature, () => {
      models.push({ handle: governor, rows });

      return governor;
    });

    return { governor, model };
  });

  return { attributeModelOf, attributeModels: models };
};

/**
 * The attribute models a count of `attributeCounts` judges (spec readings `ssml-meta-name` and
 * `ssml-voice-prosody-attributes`), each with its count: the model each element of a counted kind
 * reads under its governor, its counted slots the slots of the count's names the model admits, and
 * its bounds, an unbounded `max` written as the number of those slots, which no count exceeds. A
 * name a model does not admit has no slot, so it counts nothing, as the oracle reads it.
 *
 * @param input - The composition.
 * @param models - The attribute models and each governor's.
 * @param governing - `GoverningOf`'s rows.
 * @returns The counted models.
 * @throws {Error} When a counted model is read by another kind or by two counts: a model is shared
 *   by every governor of one attribute grammar, so either would judge a kind by a count not its
 *   own. The grammar has neither, and a change that makes one throws here rather than install it.
 */
const countedModelsOf = (
  input: Pick<InstallInput<string, string>, "attributeCounts">,
  models: Pick<InstallRows, "attributeModelOf" | "attributeModels">,
  governing: readonly { readonly governor: string; readonly kind: string }[],
): InstallRows["countedModels"] => {
  const modelAt = new Map(models.attributeModelOf.map(({ governor, model }) => [governor, model]));
  const modelOfRow = ({ governor }: { readonly governor: string }) => {
    const model = modelAt.get(governor);
    if (model === undefined) {
      throw new Error(
        `The governor ${governor} has no attribute model, though AttributeModelOf is total; correct its rows.`,
      );
    }

    return model;
  };
  const counts = new Map<string, AttributeCount>();
  for (const row of governing) {
    const count = input.attributeCounts.find(({ kind }) => kind === row.kind);
    if (count === undefined) {
      continue;
    }

    const model = modelOfRow(row);
    const earlier = counts.get(model);
    if (earlier !== undefined && earlier !== count) {
      throw new Error(
        `The attribute model ${model} is read by the counted kinds ${earlier.kind} and ${count.kind}, whose counts differ; give each its own model.`,
      );
    }

    counts.set(model, count);
  }

  for (const row of governing) {
    const model = modelOfRow(row);
    const counted = counts.get(model);
    if (counted !== undefined && !input.attributeCounts.some(({ kind }) => kind === row.kind)) {
      throw new Error(
        `The attribute model ${model} is read by ${row.kind}, which no attribute count names, and by ${counted.kind}, which one does; give the counted kind its own model.`,
      );
    }
  }

  const rowsOf = new Map(models.attributeModels.map(({ handle, rows }) => [handle, rows]));

  return [...counts].map(([model, { max, min, names }]) => {
    const slots = (rowsOf.get(model) ?? [])
      .filter((row) => names.includes(row.name))
      .map(({ position }) => position);

    return { max: BigInt(Math.min(max, slots.length)), min: BigInt(min), model, slots };
  });
};

/**
 * Derive the rows `install.ts` declares beyond the grammar's own.
 *
 * @param input - The composition.
 * @param foreignKinds - The foreign element classes' kinds, which `GoverningOf` holds under every
 *   type.
 * @returns The rows.
 */
export const installRowsOf = <K extends string, N extends string>(
  input: InstallInput<K, N>,
  foreignKinds: readonly K[],
): InstallRows<K, N> => {
  const models = attributeModelsOf(input);
  const governingOf = governingRowsOf(input, foreignKinds);
  const ending = new Set(
    input.content.last.rows.map(({ model, position }) => tupleKey([model, position])),
  );

  return {
    ...models,
    barredOf: input.barredBy.rows.map(({ name, parent, position }) => ({
      parent,
      position,
      slot: barringSlot(input, { name, parent }),
    })),
    countedModels: countedModelsOf(input, models, governingOf),
    followSetOf: input.content.followSetOf.rows.map(({ from, model, set }) => ({
      ends: ending.has(tupleKey([model, from])),
      from,
      model,
      set,
    })),
    governingOf,
    kindNamespaceBytes: input.kinds.elementName.rows.reduce(
      (most, { namespace }) => Math.max(most, new TextEncoder().encode(namespace).length),
      Number.NEGATIVE_INFINITY,
    ),
    sharedStep: sharedStepOf(input.content),
    symbolFirst: symbolFirstOf(input.content),
  };
};

/**
 * Read the attribute slot a barring's attribute takes under its parent's own governor.
 *
 * @param input - The composition.
 * @param barring - The barring's family and attribute.
 * @param barring.name - The attribute whose presence bars.
 * @param barring.parent - The parent kind.
 * @returns The attribute's slot in the parent's `AttributeGrammar`.
 * @throws {Error} When the parent admits no such attribute, so the barring names a slot it has
 *   not; `ChildBarredBy` is stated only for attributes its parents declare.
 */
const barringSlot = <K extends string, N extends string>(
  input: Pick<InstallInput<K, N>, "attributes">,
  barring: { readonly name: string; readonly parent: string },
): string =>
  Option.getOrThrowWith(
    Option.map(
      input.attributes.admission.lookup({ kind: barring.parent, name: barring.name }),
      ({ position }) => position,
    ),
    () =>
      new Error(
        `BarredOf bars ${barring.parent}'s children by its attribute ${barring.name}, which ${barring.parent}'s attribute grammar does not admit, so the barring has no slot. Bar by an attribute ${barring.parent} declares.`,
      ),
  );
