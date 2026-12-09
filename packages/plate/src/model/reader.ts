/**
 * The attribute readers of `#plate/model/attributes.ts` as a module's `parse` is handed them: each
 * reader that takes the model walk bound to it, the pure ones as they are, in one object the item
 * model builds for each element it hands a module.
 *
 * An interaction module reads its element through this kit, which `#plate/model/item.ts` hands its
 * `parse`, so it never holds the walk itself. The kit's members are typed from the readers
 * themselves, so a reader that changes changes the kit with it.
 *
 * @module
 */
import type { Option } from "effect";
import type { SourceAttribute, SourceElement } from "#plate/document/source.ts";
import {
  attributeOf,
  childrenNamed,
  coordsOf,
  countAttribute,
  elementsOf,
  enumerated,
  floatAttribute,
  identifierAttribute,
  identifierOf,
  inadmissible,
  inQti,
  isQti,
  listed,
  nameOf,
  pathOf,
  requiredAttribute,
  requiredChild,
  requiredValue,
  textOf,
  valueOf,
  xsBoolean,
  xsInt,
} from "#plate/model/attributes.ts";
import type { ModelWalk } from "#plate/model/attributes.ts";

/**
 * A reader of `#plate/model/attributes.ts` with its model walk bound: the same arguments but the
 * first, the same result.
 *
 * @template F The reader.
 */
export type Bound<F> = F extends (walk: ModelWalk, ...rest: infer R) => infer O
  ? (...rest: R) => O
  : never;

/**
 * The attribute readers a module's `parse` reads its element with, each named and typed as
 * `#plate/model/attributes.ts` names and types it, the ones that take the model walk bound to the
 * build's. The generic readers (`enumerated`, `listed`) keep their type parameters, which
 * {@link Bound} cannot carry.
 */
export interface AttributeReaders {
  readonly attributeOf: typeof attributeOf;
  readonly childrenNamed: typeof childrenNamed;
  readonly coordsOf: Bound<typeof coordsOf>;
  readonly countAttribute: Bound<typeof countAttribute>;
  readonly elementsOf: typeof elementsOf;
  /**
   * Read an attribute whose XSD type is a string enumeration, none when the element does not carry
   * it, as `enumerated` reads one.
   *
   * @param element The element.
   * @param name The attribute's name.
   * @param allowed The values the XSD enumerates.
   * @returns The value, none when absent.
   */
  readonly enumerated: <const T extends string>(
    element: SourceElement,
    name: string,
    allowed: readonly T[],
  ) => Option.Option<T>;
  readonly floatAttribute: Bound<typeof floatAttribute>;
  readonly identifierAttribute: Bound<typeof identifierAttribute>;
  readonly identifierOf: typeof identifierOf;
  readonly inadmissible: Bound<typeof inadmissible>;
  readonly inQti: typeof inQti;
  readonly isQti: typeof isQti;
  /**
   * Read an attribute the element carries against the values the XSD lists for it, as `listed`
   * reads one.
   *
   * @param element The element.
   * @param name The attribute's name.
   * @param attribute The attribute, as `attributeOf` found it.
   * @param allowed The values the XSD lists.
   * @returns The value.
   */
  readonly listed: <const T extends string>(
    element: SourceElement,
    name: string,
    attribute: SourceAttribute,
    allowed: readonly T[],
  ) => T;
  readonly nameOf: typeof nameOf;
  readonly pathOf: Bound<typeof pathOf>;
  readonly requiredAttribute: Bound<typeof requiredAttribute>;
  readonly requiredChild: Bound<typeof requiredChild>;
  readonly requiredValue: Bound<typeof requiredValue>;
  readonly textOf: typeof textOf;
  readonly valueOf: typeof valueOf;
  readonly xsBoolean: Bound<typeof xsBoolean>;
  readonly xsInt: Bound<typeof xsInt>;
}

/**
 * Bind the attribute readers to one model walk.
 *
 * @param walk The walk of the document being read.
 * @returns The readers, each one that takes the walk bound to it.
 */
export const readersOf = (walk: ModelWalk): AttributeReaders => ({
  attributeOf,
  childrenNamed,
  coordsOf: (element) => coordsOf(walk, element),
  countAttribute: (element, name) => countAttribute(walk, element, name),
  elementsOf,
  enumerated: (element, name, allowed) => enumerated(walk, element, name, allowed),
  floatAttribute: (element, name) => floatAttribute(walk, element, name),
  identifierAttribute: (element, name) => identifierAttribute(walk, element, name),
  identifierOf,
  inQti,
  inadmissible: (fault, path, detail) => inadmissible(walk, fault, path, detail),
  isQti,
  listed: (element, name, attribute, allowed) => listed(walk, element, name, attribute, allowed),
  nameOf,
  pathOf: (element) => pathOf(walk, element),
  requiredAttribute: (element, name) => requiredAttribute(walk, element, name),
  requiredChild: (element, local) => requiredChild(walk, element, local),
  requiredValue: (element, name) => requiredValue(walk, element, name),
  textOf,
  valueOf,
  xsBoolean: (element, name, absent) => xsBoolean(walk, element, name, absent),
  xsInt: (element, name) => xsInt(walk, element, name),
});
