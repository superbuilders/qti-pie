/**
 * A set of the integers below a bound, kept as a tree of 32-bit words: a word of each level
 * marks which words of the level below hold a member, so adding, removing, and finding the next or
 * the previous member each read one word a level. A text's places have fewer than 2^31 code points
 * (a JavaScript string's length is below 2^30 UTF-16 units), so no tree is deeper than seven levels
 * and every operation is a constant number of word reads.
 *
 * @module
 */

/**
 * The lowest set bit's index in a word that has one.
 *
 * @param word - The word, not zero.
 * @returns The index, from 0.
 */
const lowestBit = (word: number): number => 31 - Math.clz32(word & -word);

/**
 * The highest set bit's index in a word that has one.
 *
 * @param word - The word, not zero.
 * @returns The index, from 0.
 */
const highestBit = (word: number): number => 31 - Math.clz32(word);

/**
 * A set of the integers from 0 to below its bound, in order.
 */
export class OrderSet {
  /**
   * The levels, the members' own bits first, then each level's non-empty words.
   */
  private readonly levels: readonly Uint32Array[];

  /**
   * The bound: every member is below it.
   */
  private readonly bound: number;

  /**
   * @param bound - The bound: every member is below it.
   */
  constructor(bound: number) {
    const levels: Uint32Array[] = [];
    let size = Math.max(bound, 1);
    for (;;) {
      const words = (size + 31) >>> 5;
      levels.push(new Uint32Array(words));
      if (words === 1) {
        break;
      }

      size = words;
    }
    this.levels = levels;
    this.bound = bound;
  }

  /**
   * Add a member.
   *
   * @param member - The member, below the bound.
   */
  add(member: number): void {
    let at = member;
    for (const level of this.levels) {
      const word = at >>> 5;
      const was = level[word] ?? 0;
      level[word] = was | (1 << (at & 31));
      if (was !== 0) {
        return;
      }

      at = word;
    }
  }

  /**
   * Remove a member, if it is one.
   *
   * @param member - The member, below the bound.
   */
  remove(member: number): void {
    let at = member;
    for (const level of this.levels) {
      const word = at >>> 5;
      const now = (level[word] ?? 0) & ~(1 << (at & 31));
      level[word] = now;
      if (now !== 0) {
        return;
      }

      at = word;
    }
  }

  /**
   * Whether an integer is a member.
   *
   * @param member - The integer, below the bound.
   * @returns Whether it is.
   */
  has(member: number): boolean {
    const word = this.levels[0]?.[member >>> 5] ?? 0;

    return ((word >>> (member & 31)) & 1) === 1;
  }

  /**
   * The least member at or after an integer.
   *
   * @param from - The integer.
   * @returns The member, or -1 for none.
   */
  next(from: number): number {
    return from >= this.bound ? -1 : this.nextAt(0, Math.max(from, 0));
  }

  /**
   * The greatest member at or before an integer.
   *
   * @param from - The integer.
   * @returns The member, or -1 for none.
   */
  previous(from: number): number {
    return from < 0 ? -1 : this.previousAt(0, Math.min(from, this.bound - 1));
  }

  /**
   * The least member.
   *
   * @returns It, or -1 for none.
   */
  first(): number {
    return this.next(0);
  }

  /**
   * The least set index at or after `from` of one level.
   *
   * @param depth - The level.
   * @param from - The index.
   * @returns The index, or -1 for none.
   */
  private nextAt(depth: number, from: number): number {
    const level = this.levels[depth];
    const word = from >>> 5;
    if (level === undefined || word >= level.length) {
      return -1;
    }

    const bits = (level[word] ?? 0) & (-1 << (from & 31));
    if (bits !== 0) {
      return (word << 5) | lowestBit(bits);
    }

    const up = this.nextAt(depth + 1, word + 1);

    return up < 0 ? -1 : (up << 5) | lowestBit(level[up] ?? 0);
  }

  /**
   * The greatest set index at or before `from` of one level.
   *
   * @param depth - The level.
   * @param from - The index.
   * @returns The index, or -1 for none.
   */
  private previousAt(depth: number, from: number): number {
    const level = this.levels[depth];
    if (level === undefined || from < 0) {
      return -1;
    }

    const word = from >>> 5;
    const bit = from & 31;
    const bits = (level[word] ?? 0) & (bit === 31 ? -1 : (1 << (bit + 1)) - 1);
    if (bits !== 0) {
      return (word << 5) | highestBit(bits);
    }

    const up = this.previousAt(depth + 1, word - 1);

    return up < 0 ? -1 : (up << 5) | highestBit(level[up] ?? 0);
  }
}
