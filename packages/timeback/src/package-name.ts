/**
 * Timeback's package names (`ContentPackageName` of `#timeback/schema.ts`): `p` and seven base-36
 * digits, lowercase and zero-padded, so every name is 8 bytes and text order is number order. A
 * writer mints a new package's name as the successor of the greatest stored one (the writer login's
 * `lastPackage`), after `bundleOf` found its bundle unstored; a bulk load mints a whole batch of
 * successive names from one such read, each writer a disjoint ascending range. Names are
 * increasing and unique, never gapless: a race to one name meets `Package`'s key, or
 * `PackageBundle`'s,, and the loser reads again.
 *
 * @module
 */

/**
 * The radix of a name's digits.
 */
const radix = 36;

/**
 * The digits of a name after its `p`.
 */
const width = 7;

/**
 * How many names there are: 36^7.
 */
export const packageNameCount = radix ** width;

/**
 * The name of a package number.
 *
 * @param number - The number, an integer from 0 below {@link packageNameCount}.
 * @returns `p` and the number in base 36, zero-padded to seven digits.
 * @throws RangeError where the number is not such an integer: a defect of its caller, which
 *   counted past every name.
 */
export const packageNameOf = (number: number): string => {
  if (!Number.isSafeInteger(number) || number < 0 || number >= packageNameCount) {
    throw new RangeError(`package number ${number} is outside 0 to ${packageNameCount - 1}`);
  }

  return `p${number.toString(radix).padStart(width, "0")}`;
};

/**
 * The number a package name spells.
 *
 * @param name - A name of the form {@link packageNameOf} writes, as `lastPackage` read it.
 * @returns Its number.
 * @throws RangeError where the name is not of that form: a stored name always is, since the
 *   schema's `ContentPackageName` admits no other.
 */
export const packageNumberOf = (name: string): number => {
  const digits = name.slice(1);
  const number = Number.parseInt(digits, radix);

  if (!name.startsWith("p") || !Number.isSafeInteger(number) || packageNameOf(number) !== name) {
    throw new RangeError(`package name ${JSON.stringify(name)} is not p and seven base-36 digits`);
  }

  return number;
};

/**
 * Mint `count` successive package names after the greatest stored one.
 *
 * @param last - The greatest stored name (`lastPackage`'s one row), or `undefined` where none is
 *   stored.
 * @param count - How many names to mint, a nonnegative integer.
 * @returns The names, ascending, the first the successor of `last` (`p0000000` where none).
 */
export const mintPackageNames = (last: string | undefined, count: number): readonly string[] => {
  const first = last === undefined ? 0 : packageNumberOf(last) + 1;

  return Array.from({ length: count }, (_, offset) => packageNameOf(first + offset));
};
