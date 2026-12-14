/**
 * The range of values a response's mapping can give, proved from the item alone: what the scoring
 * law holds within [0, the item's maximum] for every mapping SCORE reads (reading
 * `mapping-bounds`).
 *
 * A mapping maps each distinct value of a response once, by the first entry whose key it is, else
 * by its `default-value` (§2.11.1.5: "If a container contains multiple instances of the same value
 * then that value is counted once only"; §5.88.3), and holds a container's sum within its
 * `lower-bound` and `upper-bound`, each "If unspecified there is no" bound (§5.88.1, §5.88.2). So
 * the extremes of a container's sum are the sums of the most values of one sign a response can
 * hold, each as often as distinct values can reach it, and an absent bound leaves them as they
 * are:
 *
 * - Where the response's one interaction presents its values (a Choice's, Hotspot's, Hottext's or
 *   Order's choices, a Graphic Order's areas, the pairs of an Associate's choices or a Graphic
 *   Associate's areas, the directed pairs of a Match's sources and targets, a Gap Match's sources
 *   and gaps, a Graphic Gap Match's choices and areas), each presented value maps once, and a
 *   response holds at most its `max-choices` or `max-associations` of them where above 0 (reading
 *   `response-limits`: admission refuses a value no interaction presents, a repeat and a count past
 *   the limit, so no processing reads one).
 * - Elsewhere the values are open: each entry an earlier one does not shadow is reached once, but
 *   `default-value` is reached once by every distinct value no entry maps, and a string entry that
 *   is not case-sensitive and has a cased letter once by each of its key's case forms, which are
 *   distinct values (`York` and `YORK`), as often as the response holds values: a Select Point's or
 *   Position Object's `max-choices` where above 0, else without end.
 * - An area mapping maps each area at most once and adds its default once for each distinct point in
 *   no area (reading `area-mapping`), its points open.
 *
 * A single response maps to the one value it holds, unbounded, or 0 where it is NULL; a
 * `min-choices` bounds no extreme, since a response that misses it may be accepted (reading
 * `response-limits`). The range is exact where the values are presented; where they are open it
 * counts an area the earlier ones cover, and a point outside them on an image they fill, as
 * reachable.
 *
 * @module
 */
import type { Interaction } from "#processing/compile/body.ts";
import type { AreaMapping, Mapping } from "#processing/ir.ts";
import {
  addExact,
  exactOfFloat,
  exactOfInteger,
  exactSum,
  multiplyExact,
  nearestFloat,
} from "#processing/numbers.ts";
import { entryOf, mappedValueOf } from "#processing/operators/mapping.ts";
import { foldCase } from "#processing/operators/strings.ts";
import { textValue } from "#processing/value.ts";
import type { BaseType, Single, Text } from "#processing/value.ts";

/**
 * The values a mapping can give one distinct value of a response: those reached once, and those
 * reached once by each of any number of distinct values.
 */
interface Reach {
  readonly once: readonly number[];
  readonly repeated: readonly number[];
}

/**
 * The values a response may hold, as its interaction presents them: the values, and the most of
 * them it holds (none: every one).
 */
interface Presented {
  readonly most: bigint | undefined;
  readonly values: readonly Single[];
}

/**
 * The range a mapping can give a response, and what makes an extreme endless, if one is.
 */
export interface MappedRange {
  /**
   * Whether an extreme is endless because a value open values reach repeatedly meets no limit on
   * how many values the response holds.
   */
  readonly endless: boolean;
  readonly lower: number;
  readonly upper: number;
}

/**
 * A limit of 0 as no limit, as `max-choices` and `max-associations` read it (§5.30.2, §5.8).
 *
 * @param limit - The limit.
 * @returns It, or none for 0.
 */
const limitOf = (limit: bigint | undefined): bigint | undefined =>
  limit === undefined || limit === 0n ? undefined : limit;

/**
 * Identifiers as single values of a base type.
 *
 * @param base - `identifier`.
 * @param identifiers - The identifiers.
 * @returns Their single values.
 */
const identifiersOf = (base: "identifier", identifiers: readonly string[]): readonly Single[] =>
  identifiers.flatMap((identifier) => {
    const value = textValue(base, identifier);

    return value.kind === "single" ? [value] : [];
  });

/**
 * The identifiers that are text.
 *
 * @param identifiers - The identifiers.
 * @returns Those with a character.
 */
const textsOf = (identifiers: readonly string[]): readonly Text[] =>
  identifiers.flatMap((identifier) => {
    const value = textValue("identifier", identifier);

    return value.kind === "single" ? [value.value] : [];
  });

/**
 * The pairs of two different members, each once (reading `associate-pairs`).
 *
 * @param identifiers - The members.
 * @returns The pairs.
 */
const pairsOf = (identifiers: readonly string[]): readonly Single[] => {
  const texts = [...new Set(textsOf(identifiers))];

  return texts.flatMap((first, index) =>
    texts.slice(index + 1).map((second): Single => ({
      base: "pair",
      kind: "single",
      value: { first, second },
    })),
  );
};

/**
 * The directed pairs of a source and a target.
 *
 * @param sources - The sources.
 * @param targets - The targets.
 * @returns The directed pairs.
 */
const directedPairsOf = (
  sources: readonly string[],
  targets: readonly string[],
): readonly Single[] =>
  [...new Set(textsOf(sources))].flatMap((source) =>
    [...new Set(textsOf(targets))].map((target): Single => ({
      base: "directedPair",
      kind: "single",
      value: { source, target },
    })),
  );

/**
 * The identifiers of an interaction's members.
 *
 * @param members - The members.
 * @returns Their identifiers.
 */
const idsOf = (members: readonly { readonly identifier: string }[]): readonly string[] =>
  members.map((member) => member.identifier);

/**
 * The values an interaction presents for its response, where it presents them.
 *
 * @param interaction - The interaction.
 * @returns The values and the most a response holds; none where its values are open.
 */
const presentedBy = (interaction: Interaction): Presented | undefined => {
  switch (interaction.kind) {
    case "choice":
    case "hotspot":
    case "hottext":
    case "inline-choice":
    case "order": {
      return {
        most: interaction.kind === "inline-choice" ? 1n : limitOf(interaction.maxChoices),
        values: identifiersOf("identifier", idsOf(interaction.choices)),
      };
    }
    case "graphic-order": {
      return {
        most: limitOf(interaction.maxChoices),
        values: identifiersOf("identifier", interaction.areas),
      };
    }
    case "associate": {
      return {
        most: limitOf(interaction.maxAssociations),
        values: pairsOf(idsOf(interaction.choices)),
      };
    }
    case "graphic-associate": {
      return {
        most: limitOf(interaction.maxAssociations),
        values: pairsOf(idsOf(interaction.areas)),
      };
    }
    case "match": {
      return {
        most: limitOf(interaction.maxAssociations),
        values: directedPairsOf(idsOf(interaction.sources), idsOf(interaction.targets)),
      };
    }
    case "gap-match": {
      return {
        most: limitOf(interaction.maxAssociations),
        values: directedPairsOf(idsOf(interaction.sources), idsOf(interaction.gaps)),
      };
    }
    case "graphic-gap-match": {
      return {
        most: limitOf(interaction.maxAssociations),
        values: directedPairsOf(idsOf(interaction.choices), idsOf(interaction.areas)),
      };
    }
    case "end-attempt":
    case "extended-text":
    case "media":
    case "portable-custom":
    case "position-object":
    case "select-point":
    case "slider":
    case "text-entry": {
      return undefined;
    }
  }
};

/**
 * The most distinct values a response with open values holds: a Select Point's or Position
 * Object's `max-choices` where above 0.
 *
 * @param interaction - The response's one interaction, if it has one.
 * @returns The most; none where nothing limits it.
 */
const openMost = (interaction: Interaction | undefined): bigint | undefined =>
  interaction?.kind === "select-point" || interaction?.kind === "position-object"
    ? limitOf(interaction.maxChoices)
    : undefined;

/**
 * Whether a string has a letter of two cases, so that other strings fold to its fold.
 *
 * @param text - The string.
 * @returns Whether it has.
 */
const cased = (text: string): boolean => text.toUpperCase() !== text.toLowerCase();

/**
 * What a mapping gives open values: each entry no earlier one shadows once, a string entry that is
 * not case-sensitive and has a cased letter, and the default, repeatedly.
 *
 * @param mapping - The mapping.
 * @returns Its reach.
 */
const openReach = (mapping: Mapping): Reach => {
  const once: number[] = [];
  const repeated: number[] = [mapping.defaultValue];
  mapping.entries.forEach((entry, index) => {
    const key = entry.key;
    const folds =
      key.base === "string" && !entry.caseSensitive && cased(key.value) ? key.value : undefined;
    if (folds === undefined) {
      if (entryOf(mapping, key) === entry) {
        once.push(entry.value);
      }
    } else if (
      !mapping.entries
        .slice(0, index)
        .some(
          (earlier) =>
            !earlier.caseSensitive &&
            earlier.key.base === "string" &&
            foldCase(earlier.key.value) === foldCase(folds),
        )
    ) {
      repeated.push(entry.value);
    }
  });

  return { once, repeated };
};

/**
 * The largest sum of at most `most` values of a reach, each `once` value at most once and each
 * repeated one any number of times: its positive values, the largest first, computed exactly and
 * rounded once as `qti-map-response` sums (D2).
 *
 * @param reach - The reach.
 * @param most - The most values; none for no limit.
 * @returns The sum; +INF where a repeated positive value meets no limit; NaN where a value is.
 */
const largestSum = (reach: Reach, most: bigint | undefined): number => {
  const all = [...reach.once, ...reach.repeated];
  if (all.some((value) => Number.isNaN(value))) {
    return Number.NaN;
  }

  const repeat = reach.repeated.reduce((larger, value) => Math.max(larger, value), 0);
  const rising = reach.once.filter((value) => value > repeat).toSorted((a, b) => b - a);
  if (most === undefined) {
    return repeat > 0 ? Number.POSITIVE_INFINITY : exactSum(rising);
  }

  const taken = rising.slice(0, Number(most < BigInt(rising.length) ? most : rising.length));
  const rest = repeat > 0 ? most - BigInt(taken.length) : 0n;
  if (rest === 0n) {
    return exactSum(taken);
  }

  return [...taken, repeat].every(Number.isFinite)
    ? nearestFloat(
        taken.reduce(
          (total, value) => addExact(total, exactOfFloat(value)),
          multiplyExact(exactOfFloat(repeat), exactOfInteger(rest)),
        ),
      )
    : exactSum([...taken, repeat]);
};

/**
 * The reach with every value negated.
 *
 * @param reach - The reach.
 * @returns Its negation.
 */
const negated = (reach: Reach): Reach => ({
  once: reach.once.map((value) => -value),
  repeated: reach.repeated.map((value) => -value),
});

/**
 * The range of a reach's sums of at most `most` values, held to a container's bounds; NaN where a
 * sum can be NaN, a value NaN or two values infinities of both signs, since `qti-map-response`'s
 * sum is then NaN and the bounds hold no NaN (`Math.max`).
 *
 * @param reach - The reach.
 * @param most - The most values.
 * @param bounds - The bounds of a container's sum; none for a single response.
 * @returns The range.
 */
const rangeOf = (
  reach: Reach,
  most: bigint | undefined,
  bounds: { readonly lowerBound: number; readonly upperBound: number } | undefined,
): MappedRange => {
  const held = (sum: number): number =>
    bounds === undefined ? sum : Math.min(bounds.upperBound, Math.max(bounds.lowerBound, sum));
  const all = [...reach.once, ...reach.repeated];
  if (
    (most === undefined || most > 1n) &&
    all.includes(Number.POSITIVE_INFINITY) &&
    all.includes(Number.NEGATIVE_INFINITY)
  ) {
    return { endless: false, lower: Number.NaN, upper: Number.NaN };
  }

  return {
    endless: most === undefined && reach.repeated.some((value) => value !== 0),
    lower: held(-largestSum(negated(reach), most)),
    upper: held(largestSum(reach, most)),
  };
};

/**
 * The range a response's mapping can give it: `qti-map-response`'s for a mapping,
 * `qti-map-response-point`'s for an area mapping, a container's held to the mapping's bounds.
 *
 * @param response - The response: its cardinality and base type, and the interactions bound to it.
 * @param response.base - Its base type.
 * @param response.container - Whether it is multiple or ordered.
 * @param response.interactions - The interactions bound to it; its values are presented only where
 *   one alone is.
 * @param mapping - Its mapping or area mapping.
 * @returns The range.
 */
export const mappedRangeOf = (
  response: {
    readonly base: BaseType;
    readonly container: boolean;
    readonly interactions: readonly Interaction[];
  },
  mapping:
    | { readonly kind: "area"; readonly areas: AreaMapping }
    | {
        readonly kind: "mapping";
        readonly mapping: Mapping;
      },
): MappedRange => {
  const [interaction, ...more] = response.interactions;
  const only = more.length === 0 ? interaction : undefined;
  const bounds = response.container
    ? mapping.kind === "area"
      ? mapping.areas
      : mapping.mapping
    : undefined;
  const presented =
    mapping.kind === "mapping" && only !== undefined ? presentedBy(only) : undefined;
  const count = (most: bigint | undefined): bigint | undefined => (response.container ? most : 1n);
  if (mapping.kind === "area") {
    return rangeOf(
      {
        once: mapping.areas.entries.map((entry) => entry.value),
        repeated: [mapping.areas.defaultValue],
      },
      count(openMost(only)),
      bounds,
    );
  }

  if (presented === undefined) {
    return rangeOf(openReach(mapping.mapping), count(openMost(only)), bounds);
  }

  return rangeOf(
    {
      once: presented.values.map((value) => mappedValueOf(mapping.mapping, value)),
      repeated: [],
    },
    count(presented.most),
    bounds,
  );
};
