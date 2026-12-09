/**
 * Fixtures the tests share: single and multiple values built by hand, and a
 * configuration's `assets` built by hand. It imports no Node module: the determinism fixture loads
 * it as a page would, held to the browser modules' allowlist.
 *
 * Test support only: nothing under `src/` outside `src/test/` and test files imports it.
 *
 * @module
 */
import { Option, Predicate } from "effect";
import { isPackagePath } from "#plate/model/url.ts";
import type { Asset, PackagePath } from "#plate/model/url.ts";
import { container, isText, single, textValue } from "@qti-pie/processing/value.ts";
import type { Value } from "@qti-pie/processing/value.ts";

/**
 * The `JSON.stringify` replacer the tests write a model value's JSON text with: a bigint, such as
 * an integer value or a count, as its decimal digits, and a `Map` or a `Set` as the array of its
 * entries, which plain JSON writes as `{}`; every other field as it is. It is generic in the field,
 * since `JSON.stringify` hands it every field of the value, of every type.
 *
 * @param _key The field's key, unread.
 * @param field The field.
 * @returns The field, or its JSON form.
 */
export const jsonField = <A>(_key: string, field: A): A | string | readonly unknown[] => {
  if (Predicate.isBigInt(field)) {
    return String(field);
  }

  return field instanceof Map || field instanceof Set ? [...field] : field;
};

/**
 * Read a test's literal path from the package root as a `PackagePath`, as a host reads the
 * locations it names documents by.
 *
 * @param text The path, a literal of the test.
 * @returns The path, branded.
 * @throws {Error} When the literal is no `PackagePath`: the test is written wrong.
 */
export const packagePathOf = (text: string): PackagePath =>
  Option.getOrThrowWith(
    Option.liftPredicate(text, isPackagePath),
    () => new Error(`The test's location ${JSON.stringify(text)} is no PackagePath.`),
  );

/**
 * Build what a configuration's `assets` holds, as `configure` would decode it from the same
 * entries, for a test that builds a configuration by hand.
 *
 * @param entries Each file's path from the package root and its address, `null` for a file the
 *   host withholds.
 * @returns The map from each path to what the host gives it.
 * @throws {Error} Where a path is no `PackagePath`, which `configure` refuses, so a test never
 *   builds by hand what no configuration holds.
 */
export const assetsOf = (
  entries: readonly (readonly [string, string | null])[],
): ReadonlyMap<PackagePath, Asset> =>
  new Map(
    entries.map(([file, address]) => {
      if (!isPackagePath(file)) {
        throw new Error(
          `assetsOf: ${JSON.stringify(file)} is no package path; name a file of the package.`,
        );
      }

      return [
        file,
        address === null ? ({ kind: "withheld" } as const) : ({ address, kind: "served" } as const),
      ] as const;
    }),
  );

/**
 * Construct a single integer value.
 *
 * @param value The integer.
 * @returns The value holding it.
 */
export const integer = (value: bigint): Value => single("integer", value);

/**
 * Construct a single float value.
 *
 * @param value The number.
 * @returns The value holding it.
 */
export const float = (value: number): Value => single("float", value);

/**
 * Construct a single identifier value.
 *
 * @param name The identifier.
 * @returns The value.
 */
export const identifier = (name: string): Value => textValue("identifier", name);

/**
 * Construct a multiple identifier value, NULL when it holds none.
 *
 * @param members Its members.
 * @returns The value.
 * @throws {Error} Where a member is empty, which no identifier is.
 */
export const identifiers = (...members: readonly string[]): Value =>
  container(
    "multiple",
    "identifier",
    members.map((member) => {
      if (!isText(member)) {
        throw new Error(
          "identifiers: a member is empty, which no identifier is; name each member.",
        );
      }

      return member;
    }),
  );
