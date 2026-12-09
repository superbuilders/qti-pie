/**
 * The size law of an item at upload: no rendering of it may print more text than `<Item>` writes.
 *
 * `<Item>` refuses an item whose redaction printed nothing in some slot because the text passed a
 * bound (`OutputTooLarge`, from the redacted item's `unprinted`): one printed variable's,
 * `param-variable` parameter's or `math-variable` token's text past {@link textBound}, 1,000,000
 * characters, or the item's printed text in all past its output budget, plate's
 * {@link defaultOutputBudget}. Such an item is a content defect, so the upload refuses it before
 * any student is served it: {@link printedTextRefusal} bounds every slot of every rendering, with
 * every value its template processing may draw, every outcome its response processing may set,
 * every feedback, template content, catalog card and rubric block shown at once, in any order
 * (`printedSlotsOf`), and refuses the item where a bound passes a limit.
 *
 * A slot's bound is `printedTextBound`'s over what its variable may hold (`@qti-pie/processing`'s
 * `valueSizesOf`). Body text, which no rendering grows, and a stimulus, which prints no variable
 * (`redactStimulus` walks it with no values), are bounded by no limit.
 *
 * @module
 */
import { Option, Schema } from "effect";
import type { VariableSize } from "@qti-pie/processing";
import { defaultOutputBudget } from "#plate/configuration.ts";
import { plainPrinting, printedTextBound, textBound } from "#plate/redact/format.ts";
import type { BoundOptions } from "#plate/redact/format.ts";
import { parameterLayout } from "#plate/redact/print.ts";
import { printedSlotsOf } from "#plate/redact/walk.ts";
import type { PrintedSlot } from "#plate/redact/walk.ts";
import type { Accepted } from "#plate/validate/verdict.ts";

/**
 * The rule {@link PrintedTextTooLarge} names: "Printed text bound", every printed text of every
 * rendering within what `<Item>` writes.
 */
export const printedTextRule = "Printed text bound";

/**
 * An item some rendering of which would print more text than `<Item>` writes, so `<Item>` would
 * refuse it with `OutputTooLarge`: under `limit` `"text"`, the slot at `path`, which prints the
 * variable `identifier`, may print `size` characters, past `bound`, the 1,000,000 one text holds;
 * under `"budget"`, the item's slots may print `size` characters in all, past `bound`, plate's
 * output budget, the running count first passing it at the slot at `path`. `size` is a bound over
 * every rendering (`Infinity` where nothing bounds the variable's text), never a text printed.
 */
export class PrintedTextTooLarge extends Schema.TaggedError<PrintedTextTooLarge>()(
  "PrintedTextTooLarge",
  {
    bound: Schema.Number,
    document: Schema.String,
    identifier: Schema.String,
    item: Schema.String,
    limit: Schema.Literals(["budget", "text"]),
    path: Schema.String,
    size: Schema.Number,
  },
) {
  /**
   * The item, its worst case against the limit, the variable, and what to change.
   */
  override get message(): string {
    const size = Number.isFinite(this.size)
      ? `up to ${this.size.toLocaleString("en-US")}`
      : "an unbounded number of";
    const at = `the variable ${JSON.stringify(this.identifier)} at ${this.path}`;
    const past =
      this.limit === "text"
        ? `${size} characters for ${at}, past the ${this.bound.toLocaleString("en-US")} one printed text holds`
        : `${size} characters of variables in all, past plate's output budget of ${this.bound.toLocaleString("en-US")}, the count passing it at ${at}`;

    return `${printedTextRule}: item ${JSON.stringify(this.item)} at ${JSON.stringify(this.document)} may print ${past}, so <Item> would refuse it (OutputTooLarge) in such a rendering and no student could be shown it. Nothing was published. Bound what that variable may hold: the strings its template processing sets, the members its containers may take, or its format's width and precision.`;
  }
}

/**
 * Give the attributes a slot prints by, as `printedTextBound` reads them: a printed variable's
 * own, its `base` none where a variable names it; a parameter's conversion, `%G` for a float or a
 * duration and `%i` otherwise (`parameterText`); a MathML token's, a printed variable's with no
 * attribute (`mathText`).
 *
 * @param slot The slot.
 * @param variable Its variable's type and size.
 * @returns The attributes.
 */
const boundOptionsOf = (slot: PrintedSlot, variable: VariableSize): BoundOptions => {
  const plain: BoundOptions = { ...plainPrinting, base: Option.some(plainPrinting.base) };
  switch (slot.kind) {
    case "printed": {
      const { node } = slot;

      return {
        base: node.base._tag === "literal" ? Option.some(node.base.value) : Option.none(),
        delimiter: node.delimiter,
        format: node.format,
        powerForm: node.powerForm,
      };
    }
    case "parameter": {
      const { type } = variable;
      const floating =
        type.cardinality !== "record" && (type.base === "float" || type.base === "duration");

      return { ...plain, format: Option.some(parameterLayout(floating)) };
    }
    case "math": {
      return plain;
    }
  }
};

/**
 * Judge an item by {@link printedTextRule}: bound each slot of every rendering
 * (`printedSlotsOf`) by what its variable may hold, and refuse the item at the first slot whose
 * bound passes {@link textBound}, else where the slots' bounds in all pass
 * {@link defaultOutputBudget}. An item at either limit, and no more, is admitted: `<Item>` refuses
 * a text only past it.
 *
 * @param accepted The item, as `checkAdmitted` accepted it.
 * @param sizes What each of its variables may hold, `valueSizesOf` of its compiled program; a slot
 *   whose variable holds no entry, as a record's, which plate never prints, prints nothing.
 * @returns The refusal, or none where every rendering fits.
 */
export const printedTextRefusal = (
  accepted: Accepted,
  sizes: ReadonlyMap<string, VariableSize>,
): Option.Option<PrintedTextTooLarge> => {
  const { item } = accepted;
  const bounded = printedSlotsOf(item).map((slot) => {
    const identifier = slot.kind === "printed" ? slot.node.identifier : slot.identifier;
    const path = slot.kind === "printed" ? slot.node.path : slot.path;
    const variable = sizes.get(identifier);

    return {
      bound:
        variable === undefined
          ? 0
          : printedTextBound(variable.type, variable.size, boundOptionsOf(slot, variable)),
      identifier,
      path,
    };
  });
  const refusal = (
    limit: "budget" | "text",
    bound: number,
    size: number,
    at: (typeof bounded)[number],
  ): Option.Option<PrintedTextTooLarge> =>
    Option.some(
      new PrintedTextTooLarge({
        bound,
        document: item.document,
        identifier: at.identifier,
        item: item.identifier,
        limit,
        path: at.path,
        size,
      }),
    );

  const oversized = bounded.find((slot) => slot.bound > textBound);
  if (oversized !== undefined) {
    return refusal("text", textBound, oversized.bound, oversized);
  }

  const total = bounded.reduce((sum, slot) => sum + slot.bound, 0);
  let spent = 0;
  for (const slot of bounded) {
    spent += slot.bound;
    if (spent > defaultOutputBudget) {
      return refusal("budget", defaultOutputBudget, total, slot);
    }
  }

  return Option.none();
};
