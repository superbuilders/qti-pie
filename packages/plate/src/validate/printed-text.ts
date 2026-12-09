/**
 * The size law of an item at upload: no rendering of it may print more text than `<Item>` writes.
 *
 * `<Item>` refuses an item whose redaction printed nothing in some slot because the text passed a
 * bound (`OutputTooLarge`, from the redacted item's `unprinted`): one printed variable's,
 * `param-variable` parameter's or `math-variable` token's text past {@link textBound}, 1,000,000
 * characters, or the item's printed text in all past its output budget, plate's
 * {@link outputBudget}. Such an item is a content defect, so the upload refuses it before
 * any student is served it: {@link printedTextRefusal} bounds every slot of every rendering, with
 * every value its template processing may draw, every outcome its response processing may set,
 * every feedback, template content, catalog card and rubric block shown at once, in any order
 * (`printedSlotsOf`), and refuses the item where a bound passes a limit. A test's rubric blocks,
 * which `<Rubric>` shows under a budget of their own and refuses as `RubricOutputTooLarge`, are
 * held to the same rule ({@link rubricPrintedTextRefusal}), over every outcome its outcome
 * processing may set.
 *
 * A slot's bound is `printedTextBound`'s over what its variable may hold (`@qti-pie/processing`'s
 * `valueSizesOf`). Body text, which no rendering grows, and a stimulus, which prints no variable
 * (`redactStimulus` walks it with no values), are bounded by no limit.
 *
 * @module
 */
import { Option, Schema } from "effect";
import type { VariableSize } from "@qti-pie/processing";
import { outputBudget, plainPrinting, printedTextBound, textBound } from "#plate/redact/format.ts";
import type { BoundOptions } from "#plate/redact/format.ts";
import { parameterLayout } from "#plate/redact/print.ts";
import { printedSlotsOf, rubricSlotsOf } from "#plate/redact/walk.ts";
import type { PrintedSlot } from "#plate/redact/walk.ts";
import type { Accepted, AcceptedTest } from "#plate/validate/verdict.ts";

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
 * Where a rendering's slots pass a limit: the limit, its bound, the worst case and the slot it is
 * named at, the first past {@link textBound}, else the one at which the running count passes
 * {@link outputBudget}.
 */
interface Breach {
  readonly bound: number;
  readonly identifier: string;
  readonly limit: "budget" | "text";
  readonly path: string;
  readonly size: number;
}

/**
 * Bound each slot of a rendering by what its variable may hold, and find where the slots pass a
 * limit: a slot whose bound passes {@link textBound}, else the slots' bounds in all passing
 * {@link outputBudget}. A slot at either limit, and no more, passes neither: `<Item>` and
 * `<Rubric>` refuse a text only past it.
 *
 * @param slots The rendering's slots.
 * @param sizes What each variable may hold; a slot whose variable holds no entry prints nothing.
 * @returns The breach, or none where every rendering fits.
 */
const breachOf = (
  slots: readonly PrintedSlot[],
  sizes: ReadonlyMap<string, VariableSize>,
): Option.Option<Breach> => {
  const bounded = slots.map((slot) => {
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

  const oversized = bounded.find((slot) => slot.bound > textBound);
  if (oversized !== undefined) {
    return Option.some({ ...oversized, bound: textBound, limit: "text", size: oversized.bound });
  }

  const total = bounded.reduce((sum, slot) => sum + slot.bound, 0);
  let spent = 0;
  for (const slot of bounded) {
    spent += slot.bound;
    if (spent > outputBudget) {
      return Option.some({ ...slot, bound: outputBudget, limit: "budget", size: total });
    }
  }

  return Option.none();
};

/**
 * Judge an item by {@link printedTextRule}: bound each slot of every rendering
 * (`printedSlotsOf`) by what its variable may hold, and refuse the item at the first slot whose
 * bound passes {@link textBound}, else where the slots' bounds in all pass {@link outputBudget}.
 * An item at either limit, and no more, is admitted: `<Item>` refuses a text only past it.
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

  return Option.map(
    breachOf(printedSlotsOf(item), sizes),
    (breach) =>
      new PrintedTextTooLarge({ ...breach, document: item.document, item: item.identifier }),
  );
};

/**
 * A test one of whose rubrics some showing would print more text than `<Rubric>` writes, so
 * `<Rubric>` would refuse it with `RubricOutputTooLarge`: as {@link PrintedTextTooLarge} says of
 * an item, for the rubric of `structure` (`test` the test's own, else the test part it names),
 * whose printed variable at `path` prints the test outcome `identifier`.
 */
export class RubricPrintedTextTooLarge extends Schema.TaggedError<RubricPrintedTextTooLarge>()(
  "RubricPrintedTextTooLarge",
  {
    bound: Schema.Number,
    document: Schema.String,
    identifier: Schema.String,
    limit: Schema.Literals(["budget", "text"]),
    path: Schema.String,
    size: Schema.Number,
    structure: Schema.String,
    test: Schema.String,
  },
) {
  /**
   * The test, its rubric, its worst case against the limit, the outcome, and what to change.
   */
  override get message(): string {
    const size = Number.isFinite(this.size)
      ? `up to ${this.size.toLocaleString("en-US")}`
      : "an unbounded number of";
    const at = `the outcome ${JSON.stringify(this.identifier)} at ${this.path}`;
    const past =
      this.limit === "text"
        ? `${size} characters for ${at}, past the ${this.bound.toLocaleString("en-US")} one printed text holds`
        : `${size} characters of outcomes in all, past plate's output budget of ${this.bound.toLocaleString("en-US")}, the count passing it at ${at}`;
    const rubric =
      this.structure === "test"
        ? "its own rubric"
        : `the rubric of test part ${JSON.stringify(this.structure)}`;

    return `${printedTextRule}: test ${JSON.stringify(this.test)} at ${JSON.stringify(this.document)} may print, in ${rubric}, ${past}, so <Rubric> would refuse it (RubricOutputTooLarge) in such a sitting and no student could be shown it. Nothing was published. Bound what that outcome may hold: the values its outcome processing sets, or the members its containers may take.`;
  }
}

/**
 * Judge a test's rubrics by {@link printedTextRule}, each as `<Rubric>` shows it, under a budget
 * of its own: bound each slot of every showing of the rubric (`rubricSlotsOf`) by what the test
 * outcome it prints may hold, and refuse the test at the first rubric a slot of which passes
 * {@link textBound}, or whose slots in all pass {@link outputBudget}.
 *
 * @param accepted The test, as `checkAdmitted` accepted it.
 * @param sizes What each of its outcomes may hold, `testValueSizesOf` of its compiled program.
 * @returns The refusal, or none where every showing of every rubric fits.
 */
export const rubricPrintedTextRefusal = (
  accepted: AcceptedTest,
  sizes: ReadonlyMap<string, VariableSize>,
): Option.Option<RubricPrintedTextTooLarge> => {
  const { test } = accepted;
  for (const rubric of test.rubrics) {
    const breach = breachOf(rubricSlotsOf(test, rubric), sizes);
    if (Option.isSome(breach)) {
      return Option.some(
        new RubricPrintedTextTooLarge({
          ...breach.value,
          document: test.document,
          structure: rubric.structure.kind === "test" ? "test" : rubric.structure.identifier,
          test: test.identifier,
        }),
      );
    }
  }

  return Option.none();
};
