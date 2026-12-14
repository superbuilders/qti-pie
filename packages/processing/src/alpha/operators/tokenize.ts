/**
 * `tokenize(text, separator)` (composable-operators.md §2.1 P5): XPath F&O 3.1 `fn:tokenize($input,
 * $pattern)` with no flags, the pattern an XML Schema regular expression (Appendix F). Its
 * separators are found in one reading of the text: left to right, without overlap, each the match
 * F&O chooses at the leftmost position where one begins, the first of two alternatives that both
 * match there, quantifiers greedy. The pieces between them, in order; none where any piece is
 * empty, since an ordered container holds no NULL.
 *
 * A separator is read once, where its literal is admitted ({@link separatorOf}): a pattern outside
 * Appendix F's grammar, one that matches the empty string (F&O FORX0003), one that repeats a body
 * matching the empty string a varying number of times, or one whose program is past
 * {@link programBound}, is no separator, so publication refuses it and `tokenize` never meets one.
 * Its reading keeps the pattern's structure (branches in order, groups, quantifiers) and takes each
 * atom's characters from grizzle-text's Appendix F reader, so every class means what Appendix F
 * says (`\s` the four XML white space characters, `\d` every decimal digit, `\i` and `\c` XML's
 * name characters, the block names).
 *
 * **What it costs.** A separator is a program of `m` states, a Thompson automaton whose choices are
 * ordered: a branch before the next, a greedy quantifier's iteration before its exit. The text's
 * `n` code points are read twice and never backtracked over ({@link tokenized}): once from the end,
 * marking each state at each place from which the program can still reach its end, and once from
 * the start, which at each choice takes the first alternative so marked. That first alternative is
 * the one a backtracking matcher would end in, since it explores an alternative wholly before the
 * next and the mark says whether one succeeds; so the matches are F&O's, and the work is at most
 * `3(n + 1)m + n` state visits whatever the text, which `tokenize.test.ts` holds. A pattern whose
 * program repeats a body that may match nothing (`(a?)*`) is refused at admission: there a
 * backtracking matcher refuses an empty iteration, a rule no ordered automaton without counters
 * states, and refusing it keeps every loop of the program consuming, so a place's marks are read in
 * one sweep.
 *
 * @module
 */
import { regexDfaMaxStates } from "@bjornpagen/grizzle-text/regex/limits";
import { xsdPattern } from "@bjornpagen/grizzle-text/regex/xsd";
import { charsOf } from "#processing/alpha/text.ts";
import { container, textOf } from "#processing/value.ts";
import type { Text, Value } from "#processing/value.ts";
import { alphaDefinitionPrefix, inlineOperator } from "#processing/operator.ts";

/**
 * The most states a separator's program holds: grizzle-text's bound on the automaton states one
 * pattern's matcher may build, which an application that matches its own patterns over
 * grizzle-text holds them to (`regex/limits.ts`), so no second bound stands beside it. A program's
 * states are what each code point of the text costs to read, twice ({@link tokenized}).
 */
export const programBound = regexDfaMaxStates;

/**
 * The characters of one atom: inclusive code point ranges in ascending order, none overlapping.
 */
type Ranges = readonly (readonly [number, number])[];

/**
 * A separator's pattern as written, its structure kept: an atom's characters, a sequence, branches
 * in order, or a greedy repetition from `min` to `max` (`Infinity` for none) times. Each node
 * carries its program's size and whether it matches the empty string.
 */
type Node = { readonly nullable: boolean; readonly size: number } & (
  | { readonly kind: "set"; readonly ranges: Ranges }
  | { readonly items: readonly Node[]; readonly kind: "seq" }
  | { readonly arms: readonly Node[]; readonly kind: "alt" }
  | { readonly body: Node; readonly kind: "repeat"; readonly max: number; readonly min: number }
);

/**
 * The empty sequence, which matches the empty string and costs no state.
 */
const emptySeq: Node = { items: [], kind: "seq", nullable: true, size: 0 };

/**
 * A sequence of nodes, nested sequences flattened and empty ones dropped: one item is itself.
 *
 * @param items - The items in order.
 * @returns The sequence.
 */
const seqOf = (items: readonly Node[]): Node => {
  const flat = items.flatMap((item) => (item.kind === "seq" ? item.items : [item]));
  const [only] = flat;
  if (flat.length === 1 && only !== undefined) {
    return only;
  }

  return {
    items: flat,
    kind: "seq",
    nullable: flat.every((item) => item.nullable),
    size: flat.reduce((total, item) => total + item.size, 0),
  };
};

/**
 * Branches in order: one branch is itself. Each branch but the last costs a choice and a jump.
 *
 * @param arms - The branches, at least one.
 * @returns The alternation.
 */
const altOf = (arms: readonly Node[]): Node => {
  const [only] = arms;
  if (arms.length === 1 && only !== undefined) {
    return only;
  }

  return {
    arms,
    kind: "alt",
    nullable: arms.some((arm) => arm.nullable),
    size: arms.reduce((total, arm) => total + arm.size, 0) + 2 * (arms.length - 1),
  };
};

/**
 * A greedy repetition: `min` copies of the body, then each further one a choice before its copy,
 * or, unbounded, one loop of a choice, the body and a jump back; the empty sequence where the count
 * is zero or the body costs no state (so matches only the empty string). None where the body
 * matches the empty string and the count varies (see the module's note), so every loop of the
 * program consumes.
 *
 * @param body - The body.
 * @param min - The least count.
 * @param max - The greatest count, `Infinity` for none.
 * @returns The repetition, or none.
 */
const repeatOf = (body: Node, min: number, max: number): Node | undefined => {
  if (max === 0 || body.size === 0) {
    return emptySeq;
  }

  if (min === 1 && max === 1) {
    return body;
  }

  if (body.nullable && max > min) {
    return undefined;
  }

  const optional = max === Number.POSITIVE_INFINITY ? body.size + 2 : (max - min) * (body.size + 1);

  return {
    body,
    kind: "repeat",
    max,
    min,
    nullable: min === 0 || body.nullable,
    size: min * body.size + optional,
  };
};

/**
 * An atom's characters, from grizzle-text's reading of the atom alone (anchored at both ends, the
 * set between); none where it reads as no set of characters.
 *
 * @param atom - The atom as written: a character, an escape, a class expression or `.`.
 * @returns Its ranges, or none.
 */
const rangesOf = (atom: string): Ranges | undefined => {
  const read = xsdPattern(atom);
  if (!read.ok) {
    return undefined;
  }

  const node = read.value;
  if (node.kind === "never") {
    return [];
  }

  const middle = node.kind === "seq" && node.items.length === 3 ? node.items[1] : undefined;

  return middle?.kind === "set" ? middle.set : undefined;
};

/**
 * How many characters the escape at `at` spans: a category or block escape to its `}`, any other
 * two.
 *
 * @param chars - The pattern's characters.
 * @param at - The place of its `\`.
 * @returns Its length.
 */
const escapeLength = (chars: readonly string[], at: number): number => {
  if (chars[at + 1] !== "p" && chars[at + 1] !== "P") {
    return 2;
  }

  const close = chars.indexOf("}", at);

  return close === -1 ? chars.length - at : close - at + 1;
};

/**
 * Where the class expression opening at `at` closes: after its `]`, nested subtractions and escapes
 * read through.
 *
 * @param chars - The pattern's characters.
 * @param at - The place of its `[`, from 0.
 * @returns The place after its `]`.
 */
const classEnd = (chars: readonly string[], at: number): number => {
  let depth = 0;
  let i = at;
  while (i < chars.length) {
    const c = chars[i];
    if (c === "\\") {
      i += chars[i + 1] === "p" || chars[i + 1] === "P" ? escapeLength(chars, i) : 2;
      continue;
    }

    if (c === "[") {
      depth += 1;
    } else if (c === "]") {
      depth -= 1;
      if (depth === 0) {
        return i + 1;
      }
    }

    i += 1;
  }

  return i;
};

/**
 * How many characters the atom at `at` spans: a class expression to its `]`, an escape, or one
 * character.
 *
 * @param chars - The pattern's characters.
 * @param at - The atom's place.
 * @returns Its length.
 */
const atomLength = (chars: readonly string[], at: number): number => {
  if (chars[at] === "[") {
    return classEnd(chars, at) - at;
  }

  return chars[at] === "\\" ? escapeLength(chars, at) : 1;
};

/**
 * A quantifier's counts as written: `?`, `*`, `+`, `{n}`, `{n,}` or `{n,m}`.
 *
 * @param text - The quantifier.
 * @returns Its least and greatest counts, the greatest `Infinity` for none.
 */
const countsOf = (text: string): readonly [number, number] => {
  if (text === "?") {
    return [0, 1];
  }

  if (text === "*" || text === "+") {
    return [text === "*" ? 0 : 1, Number.POSITIVE_INFINITY];
  }

  const [least = "", most] = text.slice(1, -1).split(",");

  return [
    Number(least),
    most === undefined ? Number(least) : most === "" ? Number.POSITIVE_INFINITY : Number(most),
  ];
};

/**
 * One group being read: its finished branches and the pieces of the branch being read.
 */
interface Frame {
  readonly arms: Node[];
  pieces: Node[];
}

/**
 * The pattern's structure, read without recursion: none where an atom reads as no set, a
 * repetition is refused ({@link repeatOf}), or the program grows past {@link programBound}, which
 * every node is checked against as it is built, so no count is ever expanded past it.
 *
 * @param chars - The pattern's characters, admitted by Appendix F's grammar.
 * @returns Its structure, or none.
 */
const structureOf = (chars: readonly string[]): Node | undefined => {
  const frames: Frame[] = [{ arms: [], pieces: [] }];
  let i = 0;
  while (i < chars.length) {
    const c = chars[i] ?? "";
    const frame = frames.at(-1);
    if (frame === undefined) {
      return undefined;
    }

    let built: Node | undefined;
    if (c === "(") {
      frames.push({ arms: [], pieces: [] });
      i += 1;
      continue;
    } else if (c === "|") {
      frame.arms.push(seqOf(frame.pieces));
      frame.pieces = [];
      i += 1;
      continue;
    } else if (c === ")") {
      frames.pop();
      built = altOf([...frame.arms, seqOf(frame.pieces)]);
      i += 1;
    } else if (c === "?" || c === "*" || c === "+" || c === "{") {
      const end = c === "{" ? chars.indexOf("}", i) + 1 : i + 1;
      const [min, max] = countsOf(chars.slice(i, end).join(""));
      const body = frame.pieces.pop();
      built = body === undefined ? undefined : repeatOf(body, min, max);
      if (built === undefined) {
        return undefined;
      }

      i = end;
    } else {
      const length = atomLength(chars, i);
      const ranges = rangesOf(chars.slice(i, i + length).join(""));
      if (ranges === undefined) {
        return undefined;
      }

      built = { kind: "set", nullable: false, ranges, size: 1 };
      i += length;
    }

    if (built.size > programBound) {
      return undefined;
    }

    const into = c === ")" ? frames.at(-1) : frame;
    into?.pieces.push(built);
  }

  const [top, ...open] = frames;
  if (top === undefined || open.length > 0) {
    return undefined;
  }

  const whole = altOf([...top.arms, seqOf(top.pieces)]);

  return whole.size <= programBound ? whole : undefined;
};

/**
 * A program state that reads one character of its ranges and goes on to `next`.
 */
const read = 0;

/**
 * A program state that chooses `next` first and `other` second.
 */
const choose = 1;

/**
 * A program state that goes on to `next`, reading nothing.
 */
const jump = 2;

/**
 * The program's one final state.
 */
const final = 3;

/**
 * The brand only {@link separatorOf} mints.
 */
const separatorBrand: unique symbol = Symbol("Separator");

/**
 * An admitted separator: a pattern of Appendix F that matches no empty string, as F&O reads it,
 * compiled to its program. State 0 is its start; `order` lists every state so that each comes after
 * the states it reaches without reading (its choices' and its jump's), which is an order since no
 * loop of the program reads nothing.
 */
export interface Separator {
  readonly [separatorBrand]: true;
  readonly kinds: Uint8Array;
  readonly next: Int32Array;
  readonly order: Int32Array;
  readonly other: Int32Array;
  readonly ranges: readonly Ranges[];
}

/**
 * A program being written: each state's kind, its targets and its ranges.
 */
interface Program {
  readonly kinds: number[];
  readonly next: number[];
  readonly other: number[];
  readonly ranges: Ranges[];
}

/**
 * Adds a state to a program.
 *
 * @param program - The program.
 * @param kind - The state's kind.
 * @param ranges - A reading state's characters, none for any other.
 * @returns The state's number; its targets are set by its writer.
 */
const added = (program: Program, kind: number, ranges: Ranges): number => {
  program.kinds.push(kind);
  program.next.push(-1);
  program.other.push(-1);
  program.ranges.push(ranges);

  return program.kinds.length - 1;
};

/**
 * Writes a node's states, which go on to the state written after them. The recursion is as deep as
 * the structure, which is at most its program's size ({@link structureOf} flattens a sequence in a
 * sequence and drops what costs no state), so at most {@link programBound}.
 *
 * @param program - The program.
 * @param node - The node.
 */
const write = (program: Program, node: Node): void => {
  switch (node.kind) {
    case "set": {
      const state = added(program, read, node.ranges);
      program.next[state] = state + 1;

      return;
    }
    case "seq": {
      for (const item of node.items) {
        write(program, item);
      }

      return;
    }
    case "alt": {
      const jumps: number[] = [];
      node.arms.forEach((arm, at) => {
        const last = at === node.arms.length - 1;
        const choice = last ? -1 : added(program, choose, []);
        if (choice !== -1) {
          program.next[choice] = choice + 1;
        }

        write(program, arm);
        if (!last) {
          jumps.push(added(program, jump, []));
          program.other[choice] = program.kinds.length;
        }
      });
      for (const state of jumps) {
        program.next[state] = program.kinds.length;
      }

      return;
    }
    case "repeat": {
      for (let k = 0; k < node.min; k += 1) {
        write(program, node.body);
      }

      if (node.max === Number.POSITIVE_INFINITY) {
        const loop = added(program, choose, []);
        program.next[loop] = loop + 1;
        write(program, node.body);
        const back = added(program, jump, []);
        program.next[back] = loop;
        program.other[loop] = program.kinds.length;

        return;
      }

      const choices: number[] = [];
      for (let k = node.min; k < node.max; k += 1) {
        const choice = added(program, choose, []);
        program.next[choice] = choice + 1;
        choices.push(choice);
        write(program, node.body);
      }

      for (const choice of choices) {
        program.other[choice] = program.kinds.length;
      }
    }
  }
};

/**
 * A program's states in an order where each follows the states it reaches without reading: a
 * depth-first post-order over those moves, kept on the heap.
 *
 * @param program - The program, no loop of which reads nothing.
 * @returns The order.
 */
const orderOf = (program: Program): Int32Array => {
  const states = program.kinds.length;
  const order = new Int32Array(states);
  const placed = new Uint8Array(states);
  let filled = 0;
  for (let root = 0; root < states; root += 1) {
    const stack = [root];
    while (stack.length > 0) {
      const state = stack.at(-1) ?? 0;
      if (placed[state] === 1) {
        stack.pop();
        continue;
      }

      const kind = program.kinds[state];
      const moves =
        kind === choose
          ? [program.next[state] ?? 0, program.other[state] ?? 0]
          : kind === jump
            ? [program.next[state] ?? 0]
            : [];
      const pending = moves.filter((target) => placed[target] === 0);
      if (pending.length === 0) {
        placed[state] = 1;
        order[filled] = state;
        filled += 1;
        stack.pop();
      } else {
        for (const target of pending) {
          stack.push(target);
        }
      }
    }
  }

  return order;
};

/**
 * A separator, read from its pattern: none where the pattern is outside Appendix F's grammar,
 * matches the empty string (F&O FORX0003), repeats a body that may match nothing a varying number
 * of times, or compiles past {@link programBound} states; publication refuses each.
 *
 * @param pattern - The pattern as the content writes it.
 * @returns The separator, or none.
 */
export const separatorOf = (pattern: string): Separator | undefined => {
  if (!xsdPattern(pattern).ok) {
    return undefined;
  }

  const structure = structureOf(charsOf(pattern));
  if (structure === undefined || structure.nullable) {
    return undefined;
  }

  const program: Program = { kinds: [], next: [], other: [], ranges: [] };
  write(program, structure);
  added(program, final, []);

  return {
    kinds: Uint8Array.from(program.kinds),
    next: Int32Array.from(program.next),
    order: orderOf(program),
    other: Int32Array.from(program.other),
    ranges: program.ranges,
    [separatorBrand]: true,
  };
};

/**
 * Whether a code point lies in ranges, by halving.
 *
 * @param ranges - The ranges.
 * @param point - The code point.
 * @returns Whether it does.
 */
const holds = (ranges: Ranges, point: number): boolean => {
  let lo = 0;
  let hi = ranges.length - 1;
  while (lo <= hi) {
    const middle = (lo + hi) >>> 1;
    const [low, high] = ranges[middle] ?? [0, -1];
    if (point < low) {
      hi = middle - 1;
    } else if (point > high) {
      lo = middle + 1;
    } else {
      return true;
    }
  }

  return false;
};

/**
 * A text's pieces between its separators, and the state visits that cost: at most `3(n + 1)m + n`
 * for a text of `n` code points and a program of `m` states, whatever either spells: `(n + 1)m` for
 * the marks, `n` for the search, and at most `2m` at each place for the matches, since a match
 * visits a state at most once at a place (no loop reads nothing) and two matches meet only where
 * one ends and the next begins.
 *
 * First, from the end of the text to its start, each state at each place is marked live where the
 * program can reach its final state from it there: the final state always, a reading state where
 * the place's code point is in its ranges and its next state is live at the next place, a jump
 * where its target is, a choice where either is; the states of a place are visited in the
 * separator's `order`, so what a state reaches without reading is marked before it. Then, from the
 * start, the leftmost place where the start state is live begins the next separator, and its match
 * follows the program, at each choice taking its first target where that is live: that is where a
 * backtracking matcher, which tries a first target wholly before the second, ends; the next search
 * starts where the match ends.
 *
 * @param text - The text.
 * @param separator - The separator.
 * @returns The pieces in order and the visits spent.
 */
export const tokenized = (
  text: string,
  separator: Separator,
): { readonly pieces: readonly string[]; readonly visits: number } => {
  const points = Array.from(text, (c) => c.codePointAt(0) ?? 0);
  const offsets = new Int32Array(points.length + 1);
  for (let i = 0; i < points.length; i += 1) {
    offsets[i + 1] = (offsets[i] ?? 0) + ((points[i] ?? 0) > 0xff_ff ? 2 : 1);
  }

  const { kinds, next, order, other, ranges } = separator;
  const states = kinds.length;
  const words = Math.ceil(states / 32);
  const live = new Uint32Array((points.length + 1) * words);
  const isLive = (place: number, state: number): boolean =>
    ((live[place * words + (state >>> 5)] ?? 0) & (1 << (state & 31))) !== 0;
  let visits = 0;
  for (let place = points.length; place >= 0; place -= 1) {
    for (const state of order) {
      visits += 1;
      const kind = kinds[state];
      const target = next[state] ?? 0;
      const marked =
        kind === final ||
        (kind === read &&
          place < points.length &&
          holds(ranges[state] ?? [], points[place] ?? 0) &&
          isLive(place + 1, target)) ||
        (kind === jump && isLive(place, target)) ||
        (kind === choose && (isLive(place, target) || isLive(place, other[state] ?? 0)));
      if (marked) {
        const word = place * words + (state >>> 5);
        live[word] = (live[word] ?? 0) | (1 << (state & 31));
      }
    }
  }

  const pieces: string[] = [];
  let from = 0;
  let place = 0;
  while (place < points.length) {
    visits += 1;
    if (!isLive(place, 0)) {
      place += 1;
      continue;
    }

    pieces.push(text.slice(offsets[from], offsets[place]));
    let state = 0;
    while (kinds[state] !== final) {
      visits += 1;
      const kind = kinds[state];
      const target = next[state] ?? 0;
      if (kind === read) {
        place += 1;
        state = target;
      } else if (kind === choose && !isLive(place, target)) {
        state = other[state] ?? 0;
      } else {
        state = target;
      }
    }

    from = place;
  }
  pieces.push(text.slice(offsets[from]));

  return { pieces, visits };
};

/**
 * A text's pieces between its separators ({@link tokenized}).
 *
 * @param text - The text.
 * @param separator - The separator.
 * @returns The pieces in order, each its NFC; none where any piece is empty.
 */
export const tokenize = (text: string, separator: Separator): readonly Text[] => {
  const { pieces } = tokenized(text, separator);
  const texts = pieces.map(textOf);

  return texts.every((piece): piece is Text => piece !== undefined) ? texts : [];
};

/**
 * A separator literal: a string pattern that is a separator ({@link separatorOf}); none for NULL,
 * which separates nothing, or any other value.
 *
 * @param value - The literal as written.
 * @returns The separator, or none.
 */
const separatorLiteral = (value: Value): Separator | undefined =>
  value.kind === "single" && value.base === "string" ? separatorOf(value.value) : undefined;

/**
 * The `tokenize` operator's registry entry.
 */
export const tokenizeOperator = inlineOperator({
  apply: ([text, separator]) => container("ordered", "string", tokenize(text.value, separator)),
  definition: `${alphaDefinitionPrefix}tokenize`,
  operands: [
    { form: "expression", name: "text", type: { base: "string", cardinality: "single" } },
    {
      form: "literal",
      name: "separator",
      parse: (value: Value) => separatorLiteral(value),
      type: { base: "string", cardinality: "single" },
    },
  ],
  result: { base: "string", cardinality: "ordered" },
});
