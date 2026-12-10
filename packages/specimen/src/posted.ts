/**
 * The child's responses as a case holds them, typed as plate holds a response's value: one
 * constructor per kind of value a kind's interaction writes, each in the cardinality the kind's
 * item declares, and {@link responding}, which names a value under its response and leaves a
 * response the child left untouched out, so a case's response stays sparse.
 *
 * @module
 */
import { container, nullOf, single, textOf } from "@qti-pie/processing/value.ts";
import type {
  BaseType,
  ContainerCardinality,
  ContainerOf,
  Null,
  Scalars,
  SingleOf,
  Text,
  Value,
} from "@qti-pie/processing/value.ts";
import type { Responses } from "@qti-pie/plate";

/**
 * The cardinality of a response of a base type.
 */
type Cardinality = "single" | ContainerCardinality;

/**
 * A value of one base type in a declared cardinality: a `single`'s first member, a container of
 * every member, each NULL when there is none (QTI 3.0.1 information model §2.2.2).
 *
 * @param base The base type.
 * @param cardinality The response's declared cardinality.
 * @param members The members, in order.
 * @returns The value.
 */
const valueOf = <B extends BaseType, C extends ContainerCardinality>(
  base: B,
  cardinality: "single" | C,
  members: readonly Scalars[B][],
): ContainerOf<B, C> | Null | SingleOf<B> => {
  if (cardinality !== "single") {
    return container(cardinality, base, members);
  }

  const [first] = members;

  return first === undefined ? nullOf({ base, cardinality }) : single(base, first);
};

/**
 * The texts the strings say, each its NFC, the empty ones left out, as a value's members.
 *
 * @param strings The strings, in order.
 * @returns The texts, in order.
 */
const textsOf = (strings: readonly string[]): Text[] =>
  strings.flatMap((string) => {
    const text = textOf(string);

    return text === undefined ? [] : [text];
  });

/**
 * A value of identifiers, as a Choice, a Hotspot, a Hot Text, an Inline Choice, an Order or a
 * Graphic Order holds one.
 *
 * @param cardinality The response's declared cardinality.
 * @param identifiers The identifiers, in order.
 * @returns The value.
 */
export const identifierValue = (cardinality: Cardinality, identifiers: readonly string[]): Value =>
  valueOf("identifier", cardinality, textsOf(identifiers));

/**
 * A value of pairs, as an Associate or a Graphic Associate holds one: each pair's two identifiers
 * as the child made it.
 *
 * @param cardinality The response's declared cardinality.
 * @param pairs The pairs, in order.
 * @returns The value.
 */
export const pairValue = (
  cardinality: Cardinality,
  pairs: readonly (readonly [string, string])[],
): Value =>
  valueOf(
    "pair",
    cardinality,
    pairs.flatMap(([one, other]) => {
      const first = textOf(one);
      const second = textOf(other);

      return first === undefined || second === undefined ? [] : [{ first, second }];
    }),
  );

/**
 * A value of directed pairs, as a Match, a Gap Match or a Graphic Gap Match holds one: each pair's
 * source, then its target.
 *
 * @param cardinality The response's declared cardinality.
 * @param pairs The pairs, in order.
 * @returns The value.
 */
export const directedPairValue = (
  cardinality: Cardinality,
  pairs: readonly (readonly [string, string])[],
): Value =>
  valueOf(
    "directedPair",
    cardinality,
    pairs.flatMap(([from, to]) => {
      const source = textOf(from);
      const target = textOf(to);

      return source === undefined || target === undefined ? [] : [{ source, target }];
    }),
  );

/**
 * A value of points, as a Select Point or a Position Object holds one: each point x then y, in the
 * picture's whole pixels.
 *
 * @param cardinality The response's declared cardinality.
 * @param points The points, in order.
 * @returns The value.
 */
export const pointValue = (
  cardinality: Cardinality,
  points: readonly (readonly [x: number, y: number])[],
): Value =>
  valueOf(
    "point",
    cardinality,
    points.map(([x, y]) => ({ x: BigInt(x), y: BigInt(y) })),
  );

/**
 * A value of strings, as a Text Entry or an Extended Text holds one: each text as the child typed
 * it, an empty one NULL.
 *
 * @param cardinality The response's declared cardinality.
 * @param texts The texts, in order.
 * @returns The value.
 */
export const stringValue = (cardinality: Cardinality, texts: readonly string[]): Value =>
  valueOf("string", cardinality, textsOf(texts));

/**
 * A single integer, as a Media's count of plays or a Portable Custom Interaction's answer holds
 * one.
 *
 * @param integer The integer, exact.
 * @returns The value.
 */
export const integerValue = (integer: bigint): Value => single("integer", integer);

/**
 * A single number of a Slider's base type: an `integer`, exact, or a `float`.
 *
 * @param baseType The response's declared base type.
 * @param number The number; a whole one for an `integer`.
 * @returns The value.
 */
export const numberValue = (baseType: "float" | "integer", number: number): Value =>
  baseType === "integer" ? integerValue(BigInt(number)) : single("float", number);

/**
 * A single boolean, as an End Attempt holds one.
 *
 * @param boolean The boolean.
 * @returns The value.
 */
export const booleanValue = (boolean: boolean): Value => single("boolean", boolean);

/**
 * Name a value under its response, as a case's response holds it: a value the child gave is named,
 * and a NULL one is left out, since the child left the response untouched and the attempt's start
 * holds it.
 *
 * @param response The response's identifier.
 * @param value The value.
 * @returns The response, or none.
 */
export const responding = (response: string, value: Value): Responses =>
  value.kind === "null" ? {} : { [response]: value };
