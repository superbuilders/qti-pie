/**
 * The MathML align laws as the database derives them (spec reading `mathml-validity`, MathML 3
 * validity): "MathML maction selection", "MathML align placement" and "MathML align first", each a
 * rule over a query of `Node` and `Attribute`, so no row the import writes restates the tree.
 *
 * An `maction` shows one child, the one its `selection` numbers (MathML 3 §3.7.1.1, "If the value
 * specified is out of range, it is an error"). In a table cell, an alignment group stands directly
 * or inside an `mrow` or `mstyle` that changes no direction, `mphantom`, `mfenced`, the selected
 * child of an `maction`, or `semantics` (§3.5.5.2), and a cell with a group that stands there
 * starts with one: its first complete element, the first element with no element child, is a group.
 * Only an `maction`'s selected child is checked (§3.5.5.9), a group outside every cell is ignored,
 * and a change of direction is a `dir` other than the one the element inherits (operator decision
 * 321).
 *
 * - **{@link ActionCount}**: each `m:maction`'s `selection` (1 where it writes none, the collapsed
 *   form's integer in `integerForm` where it is one and not negative, else 0) beside its element
 *   count. `MathML_maction_selection` holds the selection between 1 and the count.
 * - **{@link alignWalk}**: each element inside a table cell, walked down from each `m:mtd`, with its
 *   `cell`, its `state` there ({@link AlignState}: `open` stands in the cell, `unjudged` is any
 *   child of an `maction` but the selected one and what stands below it, `closed` any other), its
 *   own direction and what it `passes` to its children. A cell's root is `open`, its direction the
 *   one its nearest ancestor up to its `m:math` spells, else `ltr` ({@link CellRootDir}). An
 *   element below takes its parent's `passes` as its state, unless its parent is an `maction` that
 *   selects another child; its own direction is the one its `dir` spells ({@link SpelledDir}), else
 *   its parent's (MathML 3 §2.2.1 and §3.1.5.1, reading `mathml-direction`); it passes `open` where
 *   it is open and lets a group through (a cell, an `maction`, `mfenced`, `mphantom` or
 *   `semantics`, or an `mrow` or `mstyle` whose direction is its parent's), else its state,
 *   `closed` for an open one that does not. `MathML_align_placement` holds no `m:maligngroup`
 *   closed.
 * - **{@link FirstLeaf}**: each cell holding an open `m:maligngroup` beside its first complete
 *   element, the least `start` among its walked elements with no element child, an `m:mtd` apart
 *   (an empty cell nested in another is no leaf of the outer one). `MathML_align_first` holds it a
 *   group.
 *
 * @see {@link https://www.w3.org/TR/MathML3/chapter3.html#presm.maction | MathML 3 §3.7.1, maction}
 * @see {@link https://www.w3.org/TR/MathML3/chapter3.html#presm.malign.group | MathML 3 §3.5.5.2, maligngroup}
 */
import * as g from "@bjornpagen/grizzle";
import { nonElementKinds } from "#pantry/grammar/kinds.ts";
import { natural } from "#pantry/grammar/install.ts";
import { Attribute } from "#pantry/qti/attributes.ts";
import { QtiBase } from "#pantry/qti/base.ts";
import { declared } from "#pantry/qti/law-entries.ts";
import { EntryPath, integerForm, matchedTextBytes, PackageName } from "#pantry/qti/limits.ts";
import {
  AlignDirection,
  AlignDirectionLexical,
  AlignKindClass,
  AlignPassOf,
  AlignState,
  AlignTurn,
} from "#pantry/qti/mathml-align.ts";
import { Node } from "#pantry/qti/node.ts";

/**
 * The direction each element's `dir` spells, by the element's place (C17, read where it stands,
 * C18): its `value`, normalized in its domain's class, is a direction's lexical form. Each `dir`
 * domain's valid forms are a direction's form or HTML's `auto`, so an element that writes no `dir`,
 * or one that spells no direction, has no row.
 */
const SpelledDir = g.query(QtiBase).rule((r) => {
  const { package: pkg, path, start, value } = g.v(Attribute, "dir");
  const { code: direction } = g.v(AlignDirectionLexical, "direction");

  return r
    .match(Attribute, { name: "dir", package: pkg, path, start, value })
    .match(AlignDirectionLexical, { code: direction, lexical: value })
    .find({ direction, package: pkg, path, start });
});

/**
 * The integer each `m:maction`'s written `selection` reads as, by the action's place: its lexical
 * form collapsed (`Text.collapse`) where that is an `xs:integer` within the signed 64-bit range
 * ({@link integerForm}) and not negative, else 0, which no child numbers, as is a form past
 * `matchedTextBytes`, which no integer's spelling reaches.
 */
const ActionSelection = g.query(QtiBase).rule((r) => {
  const { lexical, package: pkg, path, start } = g.v(Attribute, "selection");

  return r
    .match(Attribute, { kind: "m:maction", lexical, name: "selection", package: pkg, path, start })
    .find({
      package: pkg,
      path,
      selection: g.Logic.when(
        g.Num.within(g.Text.octetLength(lexical), 0, matchedTextBytes),
        () =>
          g.Logic.when(
            g.Text.matches(g.Text.collapse(lexical), integerForm),
            (text) =>
              g.Logic.when(
                g.Num.nonnegative(g.Type.cast(text, g.int8)),
                (value) => g.Type.cast(value, natural),
                g.Type.literal(natural, 0n),
              ),
            g.Type.literal(natural, 0n),
          ),
        g.Type.literal(natural, 0n),
      ),
      start,
    });
});

/**
 * Each `m:maction` beside its element count and its `selection`: its written one's integer
 * ({@link ActionSelection}), else 1, where it writes none.
 */
const ActionCount = g.derived(
  "ActionCount",
  g
    .query(QtiBase)
    .rule((r) => {
      const { elementChildren, package: pkg, path, start } = g.v(Node, "action");
      const { selection } = g.v(ActionSelection, "selection");

      return r
        .match(Node, { elementChildren, kind: "m:maction", package: pkg, path, start })
        .match(ActionSelection, { package: pkg, path, selection, start })
        .find({ elementChildren, package: pkg, path, selection, start });
    })
    .rule((r) => {
      const { elementChildren, package: pkg, path, start } = g.v(Node, "action");

      return r
        .match(Node, { elementChildren, kind: "m:maction", package: pkg, path, start })
        .where(r.not(Attribute, { name: "selection", package: pkg, path, start }))
        .find({
          elementChildren,
          package: pkg,
          path,
          selection: g.Type.literal(natural, 1n),
          start,
        });
    }),
);

/**
 * The walk up from each `m:mtd` to the element its direction comes from (MathML 3 §3.1.5.1): its
 * parent, then each parent while the element reached spells no direction and is no `m:math`, which
 * holds `ltr` where it spells none.
 */
const dirUp = g.query(QtiBase).recursive("DirUp", {
  base: [
    (r) => {
      const { package: pkg, parent, path, start } = g.v(Node, "cell");

      return r
        .match(Node, { kind: "m:mtd", package: pkg, parent, path, start })
        .find({ at: parent, cell: start, package: pkg, path });
    },
  ],
  rec: [
    (r, self) => {
      const { at, cell, package: pkg, path } = g.v(self, "walk");
      const { kind, parent } = g.v(Node, "reached");

      return r
        .match(self, { at, cell, package: pkg, path })
        .match(Node, { kind, package: pkg, parent, path, start: at })
        .where(r.ne(kind, "m:math"))
        .where(r.ne(parent, at))
        .where(r.not(SpelledDir, { package: pkg, path, start: at }))
        .find({ at: parent, cell, package: pkg, path });
    },
  ],
  row: { at: natural, cell: natural, package: PackageName, path: EntryPath },
});

/**
 * Each `m:mtd` beside the direction its root inherits, by the cell's place: the direction of the
 * nearest ancestor up to its `m:math` that spells one, else `ltr`.
 */
const CellRootDir = g
  .query(QtiBase)
  .rule((r) => {
    const { at, cell, package: pkg, path } = g.v(dirUp, "walk");
    const { direction } = g.v(SpelledDir, "dir");

    return r
      .match(dirUp, { at, cell, package: pkg, path })
      .match(SpelledDir, { direction, package: pkg, path, start: at })
      .find({ direction, package: pkg, path, start: cell });
  })
  .rule((r) => {
    const { at, cell, package: pkg, path } = g.v(dirUp, "walk");

    return r
      .match(dirUp, { at, cell, package: pkg, path })
      .match(Node, { kind: "m:math", package: pkg, path, start: at })
      .where(r.not(SpelledDir, { package: pkg, path, start: at }))
      .find({ direction: AlignDirection.handle("ltr"), package: pkg, path, start: cell });
  });

/**
 * The walk down each table cell (MathML 3 §3.5.5.2 and §3.5.5.9), one row per element inside a
 * cell: its `cell`, its `state` there, its `own` direction and what it `passes` to its children,
 * as the module's head states them.
 */
const alignWalk = g.query(QtiBase).recursive("AlignWalk", {
  base: [
    (r) => {
      const { package: pkg, path, start } = g.v(Node, "cell");
      const { direction } = g.v(SpelledDir, "dir");

      return r
        .match(Node, { kind: "m:mtd", package: pkg, path, start })
        .match(SpelledDir, { direction, package: pkg, path, start })
        .find({
          cell: start,
          own: direction,
          package: pkg,
          passes: AlignState.handle("open"),
          path,
          start,
          state: AlignState.handle("open"),
        });
    },
    (r) => {
      const { package: pkg, path, start } = g.v(Node, "cell");
      const { direction } = g.v(CellRootDir, "root");

      return r
        .match(Node, { kind: "m:mtd", package: pkg, path, start })
        .where(r.not(SpelledDir, { package: pkg, path, start }))
        .match(CellRootDir, { direction, package: pkg, path, start })
        .find({
          cell: start,
          own: direction,
          package: pkg,
          passes: AlignState.handle("open"),
          path,
          start,
          state: AlignState.handle("open"),
        });
    },
  ],
  rec: [
    (r, self) => {
      const {
        cell,
        own: inherited,
        package: pkg,
        passes: received,
        path,
        start: parent,
      } = g.v(self, "parent");
      const { elements, kind, start } = g.v(Node, "child");
      const { class: cls } = g.v(AlignKindClass, "class");
      const { passes } = g.v(AlignPassOf, "pass");
      const { direction } = g.v(SpelledDir, "dir");
      const { selection } = g.v(ActionSelection, "selection");

      return r
        .match(self, { cell, own: inherited, package: pkg, passes: received, path, start: parent })
        .match(Node, { elements, kind, package: pkg, parent, path, start })
        .where(g.Logic.not(g.Logic.in(kind, nonElementKinds)))
        .where(r.ne(start, parent))
        .match(Node, { kind: "m:maction", package: pkg, path, start: parent })
        .match(ActionSelection, { package: pkg, path, selection, start: parent })
        .where(r.eq(elements, selection))
        .match(SpelledDir, { direction, package: pkg, path, start })
        .where(r.eq(direction, inherited))
        .match(AlignKindClass, { class: cls, kind })
        .match(AlignPassOf, { class: cls, passes, state: received, turn: AlignTurn.handle("kept") })
        .find({ cell, own: direction, package: pkg, passes, path, start, state: received });
    },
    (r, self) => {
      const {
        cell,
        own: inherited,
        package: pkg,
        passes: received,
        path,
        start: parent,
      } = g.v(self, "parent");
      const { elements, kind, start } = g.v(Node, "child");
      const { class: cls } = g.v(AlignKindClass, "class");
      const { passes } = g.v(AlignPassOf, "pass");
      const { direction } = g.v(SpelledDir, "dir");
      const { selection } = g.v(ActionSelection, "selection");

      return r
        .match(self, { cell, own: inherited, package: pkg, passes: received, path, start: parent })
        .match(Node, { elements, kind, package: pkg, parent, path, start })
        .where(g.Logic.not(g.Logic.in(kind, nonElementKinds)))
        .where(r.ne(start, parent))
        .match(Node, { kind: "m:maction", package: pkg, path, start: parent })
        .match(ActionSelection, { package: pkg, path, selection, start: parent })
        .where(r.eq(elements, selection))
        .match(SpelledDir, { direction, package: pkg, path, start })
        .where(r.ne(direction, inherited))
        .match(AlignKindClass, { class: cls, kind })
        .match(AlignPassOf, {
          class: cls,
          passes,
          state: received,
          turn: AlignTurn.handle("turned"),
        })
        .find({ cell, own: direction, package: pkg, passes, path, start, state: received });
    },
    (r, self) => {
      const {
        cell,
        own: inherited,
        package: pkg,
        passes: received,
        path,
        start: parent,
      } = g.v(self, "parent");
      const { elements, kind, start } = g.v(Node, "child");
      const { class: cls } = g.v(AlignKindClass, "class");
      const { passes } = g.v(AlignPassOf, "pass");
      const { selection } = g.v(ActionSelection, "selection");

      return r
        .match(self, { cell, own: inherited, package: pkg, passes: received, path, start: parent })
        .match(Node, { elements, kind, package: pkg, parent, path, start })
        .where(g.Logic.not(g.Logic.in(kind, nonElementKinds)))
        .where(r.ne(start, parent))
        .match(Node, { kind: "m:maction", package: pkg, path, start: parent })
        .match(ActionSelection, { package: pkg, path, selection, start: parent })
        .where(r.eq(elements, selection))
        .where(r.not(SpelledDir, { package: pkg, path, start }))
        .match(AlignKindClass, { class: cls, kind })
        .match(AlignPassOf, { class: cls, passes, state: received, turn: AlignTurn.handle("kept") })
        .find({ cell, own: inherited, package: pkg, passes, path, start, state: received });
    },
    (r, self) => {
      const {
        cell,
        own: inherited,
        package: pkg,
        passes: received,
        path,
        start: parent,
      } = g.v(self, "parent");
      const { elements, kind, start } = g.v(Node, "child");
      const { direction } = g.v(SpelledDir, "dir");
      const { selection } = g.v(ActionSelection, "selection");

      return r
        .match(self, { cell, own: inherited, package: pkg, passes: received, path, start: parent })
        .match(Node, { elements, kind, package: pkg, parent, path, start })
        .where(g.Logic.not(g.Logic.in(kind, nonElementKinds)))
        .where(r.ne(start, parent))
        .match(Node, { kind: "m:maction", package: pkg, path, start: parent })
        .match(ActionSelection, { package: pkg, path, selection, start: parent })
        .where(r.ne(elements, selection))
        .match(SpelledDir, { direction, package: pkg, path, start })
        .where(r.eq(direction, inherited))
        .find({
          cell,
          own: direction,
          package: pkg,
          passes: AlignState.handle("unjudged"),
          path,
          start,
          state: AlignState.handle("unjudged"),
        });
    },
    (r, self) => {
      const {
        cell,
        own: inherited,
        package: pkg,
        passes: received,
        path,
        start: parent,
      } = g.v(self, "parent");
      const { elements, kind, start } = g.v(Node, "child");
      const { direction } = g.v(SpelledDir, "dir");
      const { selection } = g.v(ActionSelection, "selection");

      return r
        .match(self, { cell, own: inherited, package: pkg, passes: received, path, start: parent })
        .match(Node, { elements, kind, package: pkg, parent, path, start })
        .where(g.Logic.not(g.Logic.in(kind, nonElementKinds)))
        .where(r.ne(start, parent))
        .match(Node, { kind: "m:maction", package: pkg, path, start: parent })
        .match(ActionSelection, { package: pkg, path, selection, start: parent })
        .where(r.ne(elements, selection))
        .match(SpelledDir, { direction, package: pkg, path, start })
        .where(r.ne(direction, inherited))
        .find({
          cell,
          own: direction,
          package: pkg,
          passes: AlignState.handle("unjudged"),
          path,
          start,
          state: AlignState.handle("unjudged"),
        });
    },
    (r, self) => {
      const {
        cell,
        own: inherited,
        package: pkg,
        passes: received,
        path,
        start: parent,
      } = g.v(self, "parent");
      const { elements, kind, start } = g.v(Node, "child");
      const { selection } = g.v(ActionSelection, "selection");

      return r
        .match(self, { cell, own: inherited, package: pkg, passes: received, path, start: parent })
        .match(Node, { elements, kind, package: pkg, parent, path, start })
        .where(g.Logic.not(g.Logic.in(kind, nonElementKinds)))
        .where(r.ne(start, parent))
        .match(Node, { kind: "m:maction", package: pkg, path, start: parent })
        .match(ActionSelection, { package: pkg, path, selection, start: parent })
        .where(r.ne(elements, selection))
        .where(r.not(SpelledDir, { package: pkg, path, start }))
        .find({
          cell,
          own: inherited,
          package: pkg,
          passes: AlignState.handle("unjudged"),
          path,
          start,
          state: AlignState.handle("unjudged"),
        });
    },
    (r, self) => {
      const {
        cell,
        own: inherited,
        package: pkg,
        passes: received,
        path,
        start: parent,
      } = g.v(self, "parent");
      const { elements, kind, start } = g.v(Node, "child");
      const { class: cls } = g.v(AlignKindClass, "class");
      const { passes } = g.v(AlignPassOf, "pass");
      const { direction } = g.v(SpelledDir, "dir");

      return r
        .match(self, { cell, own: inherited, package: pkg, passes: received, path, start: parent })
        .match(Node, { elements, kind, package: pkg, parent, path, start })
        .where(g.Logic.not(g.Logic.in(kind, nonElementKinds)))
        .where(r.ne(start, parent))
        .match(Node, { kind: "m:maction", package: pkg, path, start: parent })
        .where(r.not(Attribute, { name: "selection", package: pkg, path, start: parent }))
        .where(r.eq(elements, 1n))
        .match(SpelledDir, { direction, package: pkg, path, start })
        .where(r.eq(direction, inherited))
        .match(AlignKindClass, { class: cls, kind })
        .match(AlignPassOf, { class: cls, passes, state: received, turn: AlignTurn.handle("kept") })
        .find({ cell, own: direction, package: pkg, passes, path, start, state: received });
    },
    (r, self) => {
      const {
        cell,
        own: inherited,
        package: pkg,
        passes: received,
        path,
        start: parent,
      } = g.v(self, "parent");
      const { elements, kind, start } = g.v(Node, "child");
      const { class: cls } = g.v(AlignKindClass, "class");
      const { passes } = g.v(AlignPassOf, "pass");
      const { direction } = g.v(SpelledDir, "dir");

      return r
        .match(self, { cell, own: inherited, package: pkg, passes: received, path, start: parent })
        .match(Node, { elements, kind, package: pkg, parent, path, start })
        .where(g.Logic.not(g.Logic.in(kind, nonElementKinds)))
        .where(r.ne(start, parent))
        .match(Node, { kind: "m:maction", package: pkg, path, start: parent })
        .where(r.not(Attribute, { name: "selection", package: pkg, path, start: parent }))
        .where(r.eq(elements, 1n))
        .match(SpelledDir, { direction, package: pkg, path, start })
        .where(r.ne(direction, inherited))
        .match(AlignKindClass, { class: cls, kind })
        .match(AlignPassOf, {
          class: cls,
          passes,
          state: received,
          turn: AlignTurn.handle("turned"),
        })
        .find({ cell, own: direction, package: pkg, passes, path, start, state: received });
    },
    (r, self) => {
      const {
        cell,
        own: inherited,
        package: pkg,
        passes: received,
        path,
        start: parent,
      } = g.v(self, "parent");
      const { elements, kind, start } = g.v(Node, "child");
      const { class: cls } = g.v(AlignKindClass, "class");
      const { passes } = g.v(AlignPassOf, "pass");

      return r
        .match(self, { cell, own: inherited, package: pkg, passes: received, path, start: parent })
        .match(Node, { elements, kind, package: pkg, parent, path, start })
        .where(g.Logic.not(g.Logic.in(kind, nonElementKinds)))
        .where(r.ne(start, parent))
        .match(Node, { kind: "m:maction", package: pkg, path, start: parent })
        .where(r.not(Attribute, { name: "selection", package: pkg, path, start: parent }))
        .where(r.eq(elements, 1n))
        .where(r.not(SpelledDir, { package: pkg, path, start }))
        .match(AlignKindClass, { class: cls, kind })
        .match(AlignPassOf, { class: cls, passes, state: received, turn: AlignTurn.handle("kept") })
        .find({ cell, own: inherited, package: pkg, passes, path, start, state: received });
    },
    (r, self) => {
      const {
        cell,
        own: inherited,
        package: pkg,
        passes: received,
        path,
        start: parent,
      } = g.v(self, "parent");
      const { elements, kind, start } = g.v(Node, "child");
      const { direction } = g.v(SpelledDir, "dir");

      return r
        .match(self, { cell, own: inherited, package: pkg, passes: received, path, start: parent })
        .match(Node, { elements, kind, package: pkg, parent, path, start })
        .where(g.Logic.not(g.Logic.in(kind, nonElementKinds)))
        .where(r.ne(start, parent))
        .match(Node, { kind: "m:maction", package: pkg, path, start: parent })
        .where(r.not(Attribute, { name: "selection", package: pkg, path, start: parent }))
        .where(r.ne(elements, 1n))
        .match(SpelledDir, { direction, package: pkg, path, start })
        .where(r.eq(direction, inherited))
        .find({
          cell,
          own: direction,
          package: pkg,
          passes: AlignState.handle("unjudged"),
          path,
          start,
          state: AlignState.handle("unjudged"),
        });
    },
    (r, self) => {
      const {
        cell,
        own: inherited,
        package: pkg,
        passes: received,
        path,
        start: parent,
      } = g.v(self, "parent");
      const { elements, kind, start } = g.v(Node, "child");
      const { direction } = g.v(SpelledDir, "dir");

      return r
        .match(self, { cell, own: inherited, package: pkg, passes: received, path, start: parent })
        .match(Node, { elements, kind, package: pkg, parent, path, start })
        .where(g.Logic.not(g.Logic.in(kind, nonElementKinds)))
        .where(r.ne(start, parent))
        .match(Node, { kind: "m:maction", package: pkg, path, start: parent })
        .where(r.not(Attribute, { name: "selection", package: pkg, path, start: parent }))
        .where(r.ne(elements, 1n))
        .match(SpelledDir, { direction, package: pkg, path, start })
        .where(r.ne(direction, inherited))
        .find({
          cell,
          own: direction,
          package: pkg,
          passes: AlignState.handle("unjudged"),
          path,
          start,
          state: AlignState.handle("unjudged"),
        });
    },
    (r, self) => {
      const {
        cell,
        own: inherited,
        package: pkg,
        passes: received,
        path,
        start: parent,
      } = g.v(self, "parent");
      const { elements, kind, start } = g.v(Node, "child");

      return r
        .match(self, { cell, own: inherited, package: pkg, passes: received, path, start: parent })
        .match(Node, { elements, kind, package: pkg, parent, path, start })
        .where(g.Logic.not(g.Logic.in(kind, nonElementKinds)))
        .where(r.ne(start, parent))
        .match(Node, { kind: "m:maction", package: pkg, path, start: parent })
        .where(r.not(Attribute, { name: "selection", package: pkg, path, start: parent }))
        .where(r.ne(elements, 1n))
        .where(r.not(SpelledDir, { package: pkg, path, start }))
        .find({
          cell,
          own: inherited,
          package: pkg,
          passes: AlignState.handle("unjudged"),
          path,
          start,
          state: AlignState.handle("unjudged"),
        });
    },
    (r, self) => {
      const {
        cell,
        own: inherited,
        package: pkg,
        passes: received,
        path,
        start: parent,
      } = g.v(self, "parent");
      const { elements, kind, start } = g.v(Node, "child");
      const { class: cls } = g.v(AlignKindClass, "class");
      const { passes } = g.v(AlignPassOf, "pass");
      const { direction } = g.v(SpelledDir, "dir");

      return r
        .match(self, { cell, own: inherited, package: pkg, passes: received, path, start: parent })
        .match(Node, { elements, kind, package: pkg, parent, path, start })
        .where(g.Logic.not(g.Logic.in(kind, nonElementKinds)))
        .where(r.ne(start, parent))
        .where(r.not(Node, { kind: "m:maction", package: pkg, path, start: parent }))
        .match(SpelledDir, { direction, package: pkg, path, start })
        .where(r.eq(direction, inherited))
        .match(AlignKindClass, { class: cls, kind })
        .match(AlignPassOf, { class: cls, passes, state: received, turn: AlignTurn.handle("kept") })
        .find({ cell, own: direction, package: pkg, passes, path, start, state: received });
    },
    (r, self) => {
      const {
        cell,
        own: inherited,
        package: pkg,
        passes: received,
        path,
        start: parent,
      } = g.v(self, "parent");
      const { elements, kind, start } = g.v(Node, "child");
      const { class: cls } = g.v(AlignKindClass, "class");
      const { passes } = g.v(AlignPassOf, "pass");
      const { direction } = g.v(SpelledDir, "dir");

      return r
        .match(self, { cell, own: inherited, package: pkg, passes: received, path, start: parent })
        .match(Node, { elements, kind, package: pkg, parent, path, start })
        .where(g.Logic.not(g.Logic.in(kind, nonElementKinds)))
        .where(r.ne(start, parent))
        .where(r.not(Node, { kind: "m:maction", package: pkg, path, start: parent }))
        .match(SpelledDir, { direction, package: pkg, path, start })
        .where(r.ne(direction, inherited))
        .match(AlignKindClass, { class: cls, kind })
        .match(AlignPassOf, {
          class: cls,
          passes,
          state: received,
          turn: AlignTurn.handle("turned"),
        })
        .find({ cell, own: direction, package: pkg, passes, path, start, state: received });
    },
    (r, self) => {
      const {
        cell,
        own: inherited,
        package: pkg,
        passes: received,
        path,
        start: parent,
      } = g.v(self, "parent");
      const { elements, kind, start } = g.v(Node, "child");
      const { class: cls } = g.v(AlignKindClass, "class");
      const { passes } = g.v(AlignPassOf, "pass");

      return r
        .match(self, { cell, own: inherited, package: pkg, passes: received, path, start: parent })
        .match(Node, { elements, kind, package: pkg, parent, path, start })
        .where(g.Logic.not(g.Logic.in(kind, nonElementKinds)))
        .where(r.ne(start, parent))
        .where(r.not(Node, { kind: "m:maction", package: pkg, path, start: parent }))
        .where(r.not(SpelledDir, { package: pkg, path, start }))
        .match(AlignKindClass, { class: cls, kind })
        .match(AlignPassOf, { class: cls, passes, state: received, turn: AlignTurn.handle("kept") })
        .find({ cell, own: inherited, package: pkg, passes, path, start, state: received });
    },
  ],
  row: {
    cell: natural,
    own: g.closedId(AlignDirection),
    package: PackageName,
    passes: g.closedId(AlignState),
    path: EntryPath,
    start: natural,
    state: g.closedId(AlignState),
  },
});

/**
 * Each element inside a table cell beside its kind and element count, by its place: its
 * {@link alignWalk} row matched with `Node` at its key.
 */
const scopeView = g.query(QtiBase).rule((r) => {
  const { cell, package: pkg, path, start, state } = g.v(alignWalk, "scope");
  const { elementChildren, kind } = g.v(Node, "node");

  return r
    .match(alignWalk, { cell, package: pkg, path, start, state })
    .match(Node, { elementChildren, kind, package: pkg, path, start })
    .find({ cell, elementChildren, kind, package: pkg, path, start, state });
});

/**
 * Each element inside a table cell beside its kind, its state and its cell, as a relation the
 * placement law reads ({@link scopeView}).
 */
const AlignScope = g.derived("AlignScope", scopeView);

/**
 * Each cell holding an `m:maligngroup` whose state is `open`, by the cell's place.
 */
const GroupedCell = g.query(QtiBase).rule((r) => {
  const { cell, package: pkg, path } = g.v(alignWalk, "group");
  const { start } = g.v(Node, "node");

  return r
    .match(alignWalk, { cell, package: pkg, path, start, state: AlignState.handle("open") })
    .match(Node, { kind: "m:maligngroup", package: pkg, path, start })
    .find({ package: pkg, path, start: cell });
});

/**
 * Each cell's first complete element, by the cell's place: the least `start` of its walked elements
 * with no element child, an `m:mtd` apart.
 */
const CellFirst = g.query(QtiBase).rule((r) => {
  const { cell, kind, package: pkg, path, start, state } = g.v(scopeView, "leaf");

  return r
    .match(scopeView, { cell, elementChildren: 0n, kind, package: pkg, path, start, state })
    .where(r.ne(kind, "m:mtd"))
    .find({ first: r.min(start), package: pkg, path, start: cell });
});

/**
 * Each cell holding an open group beside the kind of its first complete element, by the cell's
 * place ({@link GroupedCell}, {@link CellFirst}).
 */
const FirstLeaf = g.derived(
  "FirstLeaf",
  g.query(QtiBase).rule((r) => {
    const { first, package: pkg, path, start } = g.v(CellFirst, "first");
    const { kind } = g.v(Node, "leaf");

    return r
      .match(CellFirst, { first, package: pkg, path, start })
      .match(GroupedCell, { package: pkg, path, start })
      .match(Node, { kind, package: pkg, path, start: first })
      .find({ first, kind, package: pkg, path, start });
  }),
);

/**
 * The derived relations of the MathML align laws, each carrying its own name.
 */
export const mathmlAlignRelations = [ActionCount, AlignScope, FirstLeaf] as const;

/**
 * The MathML align laws, by name, each check named by its law.
 */
export const mathmlAlignLawsByName = {
  "MathML align first": declared("MathML align first", [
    g.check("MathML_align_first", FirstLeaf, (l) => l.eq(l.kind, "m:maligngroup")),
  ]),
  "MathML align placement": declared("MathML align placement", [
    g.check("MathML_align_placement", AlignScope, (s) =>
      s.or([s.ne(s.kind, "m:maligngroup"), s.ne(s.state, "closed")]),
    ),
  ]),
  "MathML maction selection": declared("MathML maction selection", [
    g.check("MathML_maction_selection", ActionCount, (m) =>
      m.and([
        m.gt(m.elementChildren, 0n),
        m.ge(m.selection, 1n),
        m.le(m.selection, m.elementChildren),
      ]),
    ),
  ]),
} as const;

/**
 * The rules of this module, {@link mathmlAlignLawsByName} flattened.
 */
export const mathmlAlignLaws = Object.values(mathmlAlignLawsByName).flat();
