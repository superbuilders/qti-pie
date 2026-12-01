/**
 * The MathML align rosters (spec reading `mathml-validity`): the states an element stands in within
 * its table cell, {@link AlignState}, and the directions a `dir` spells, {@link AlignDirection}, with
 * each direction's lexical form, {@link AlignDirectionLexical}. The laws "MathML maction selection",
 * "MathML align placement" and "MathML align first" are rules over queries of `Node` and
 * `Attribute` (`#pantry/qti/overlay-queries/mathml-align.ts`): no row the import writes holds an
 * alignment fact.
 */
import * as g from "@bjornpagen/grizzle";
import { anyText, NodeKind } from "#pantry/grammar/install.ts";

/**
 * The `AlignState` roster: where an element stands in its table cell, `closed` where an element
 * between it and the cell stops an alignment group, `open` where one lets it through, and
 * `unjudged` where an `maction` shows another child (MathML 3 §3.5.5.2 and §3.5.5.9).
 */
export const AlignState = g.closed.ordered("AlignState", ["closed", "open", "unjudged"]);

/**
 * The `AlignDirection` roster: the directions a `dir` takes (MathML 3 §3.1.5.1).
 */
export const AlignDirection = g.closed.ordered("AlignDirection", ["ltr", "rtl"]);

/**
 * `AlignDirectionLexical`: code → lexical, each {@link AlignDirection}'s lexical form (C17), which a
 * `dir`'s `value` spells, as the align laws read it (`SpelledDir`,
 * `#pantry/qti/overlay-queries/mathml-align.ts`).
 */
export const AlignDirectionLexical = g.closed.relation(
  "AlignDirectionLexical",
  { code: g.closedId(AlignDirection), lexical: anyText },
  ["code"],
  AlignDirection.handles.map((code) => ({ code, lexical: code })),
);

/**
 * The `AlignClass` roster: how an element's kind lets an alignment group through to its cell
 * (MathML 3 §3.5.5.2): `let` whatever its direction (a cell, an `maction`'s selected child,
 * `mfenced`, `mphantom`, `semantics`), `directed` where it changes no direction (`mrow`, `mstyle`),
 * and `other`, never.
 */
export const AlignClass = g.closed.ordered("AlignClass", ["directed", "let", "other"]);

/**
 * The `AlignTurn` roster: whether an element's direction is the one it inherits (`kept`) or
 * another its `dir` spells (`turned`), operator decision 321's change of direction.
 */
export const AlignTurn = g.closed.ordered("AlignTurn", ["kept", "turned"]);

/**
 * The kinds that let a group through whatever their direction, and those that let it through where
 * they change no direction.
 */
const letKinds: ReadonlySet<string> = new Set([
  "m:maction",
  "m:mfenced",
  "m:mphantom",
  "m:semantics",
  "m:mtd",
]);
const directedKinds: ReadonlySet<string> = new Set(["m:mrow", "m:mstyle"]);

/**
 * Read a kind's {@link AlignClass}.
 *
 * @param kind - The kind.
 * @returns Its class.
 */
const classOf = (kind: string): (typeof AlignClass.handles)[number] =>
  letKinds.has(kind) ? "let" : directedKinds.has(kind) ? "directed" : "other";

/**
 * Read what an element passes to its children ({@link AlignPassOf}).
 *
 * @param state - Its state.
 * @param cls - Its kind's class.
 * @param turn - Whether its direction is the one it inherits.
 * @returns What it passes.
 */
const passesOf = (
  state: (typeof AlignState.handles)[number],
  cls: (typeof AlignClass.handles)[number],
  turn: (typeof AlignTurn.handles)[number],
): (typeof AlignState.handles)[number] => {
  if (state !== "open") {
    return state;
  }

  return cls === "let" || (cls === "directed" && turn === "kept") ? "open" : "closed";
};

/**
 * `AlignKindClass`: kind → class, each kind's {@link AlignClass}.
 */
export const AlignKindClass = g.closed.relation(
  "AlignKindClass",
  { class: g.closedId(AlignClass), kind: g.closedId(NodeKind) },
  ["kind"],
  NodeKind.handles.map((kind) => ({
    class: classOf(kind),
    kind,
  })),
);

/**
 * `AlignPassOf`: (state, class, turn) → passes, what an element passes to its children: its state
 * where it is `closed` or `unjudged`; `open` where it is open and its kind lets a group through,
 * a `directed` kind only where its direction is kept; else `closed`.
 */
export const AlignPassOf = g.closed.relation(
  "AlignPassOf",
  {
    class: g.closedId(AlignClass),
    passes: g.closedId(AlignState),
    state: g.closedId(AlignState),
    turn: g.closedId(AlignTurn),
  },
  ["state", "class", "turn"],
  AlignState.handles.flatMap((state) =>
    AlignClass.handles.flatMap((cls) =>
      AlignTurn.handles.map((turn) => ({
        class: cls,
        passes: passesOf(state, cls, turn),
        state,
        turn,
      })),
    ),
  ),
);

/**
 * The rosters the align laws declare, in one list, as `#pantry/qti/schema.ts` composes them.
 */
export const alignRelations = [
  AlignClass,
  AlignDirection,
  AlignDirectionLexical,
  AlignKindClass,
  AlignPassOf,
  AlignState,
  AlignTurn,
] as const;
