/**
 * Slider (Q-19), the `qti-slider-interaction`: its model node, parse and redaction, on the module
 * shape the interaction-module contract states. The QTI database refuses a value off its range or
 * its steps when an answer is posted.
 *
 * - **Binding.** A response of cardinality `single` and base type `integer` or `float`; any other
 *   binding is the notice naming the one it breaks, as for the four shipped kinds. Under an
 *   `integer` binding the lower bound rounds down and the upper bound up to integers, and with no
 *   `step` the step is 1; under a `float` binding the bounds are as written and with no `step` the
 *   slider moves continuously. A `step` of 0 constrains nothing, so it reads as none.
 * - **Range.** The scale runs from the lower bound to its end: the upper bound for a continuous
 *   slider, else the highest value the steps from the lower bound reach without passing it, since
 *   QTI constrains the response to the steps (5.134.3). A slider whose end is not above its lower
 *   bound holds one value or none, so it offers the child no answer to set: it is the notice naming
 *   its `upper-bound`, and no island or review is handed a scale of no span.
 * - **Starting position.** "A slider interaction does not have a default or initial position except
 *   where specified by a default value for the associated response variable" (QTI 3.0 information
 *   model, 5.134). So the slider starts at its response's default, the value the host's
 *   `<Responses>` starts the attempt from (the server's start, spec reading `response-default`),
 *   and with none it shows no value and its response stays NULL until the candidate sets it. A
 *   review shows the value the view gives, its payload node's `start`, a number its thumb has a
 *   place for.
 * - **Step labels.** `step-label="true"` lists each step when there are at most 21. Past that, or
 *   with no step to list, the request is one the page cannot honour and the item's verdict marks it
 *   (`step-label`).
 * - **Orientation and reverse.** Both are hints. A vertical slider has its low bound at the bottom
 *   unless `reverse` is true, a horizontal one at the left unless it is. With no `orientation`,
 *   which the XSD gives no default, the slider is horizontal.
 * - **Name.** The Prompt names the slider; with none, the author's `aria-labelledby`, then their
 *   `aria-label`, else plate's own name. The shell weighs them
 *   (`#plate/ui/item/interactions/labels.ts`).
 *
 * {@link sliderModule}'s `redact` gives the page the Prompt, the range worked out, the steps to
 * label, the hints, the author's names as written and the value to start at; the server shell
 * renders it (`#plate/ui/item/interactions/`).
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/info#Root_SliderInteraction
 */
import { Array as Arr, Option } from "effect";
import {
  bindingOf,
  boundRead,
  noReferencingChoices,
  promptRegion,
} from "#plate/interactions/contract.ts";
import type {
  ByLevel,
  InteractionModule,
  ModuleInteraction,
  Parsed,
} from "#plate/interactions/contract.ts";
import type { Level, ModelLevel, Nodes, RedactedLevel } from "#plate/model/item.ts";
import type { Writable } from "@qti-pie/processing/lexical.ts";
import type { Declared } from "#plate/model/values.ts";

/**
 * Slider's identifier in the QTI 3.0 conformance list, Appendix A.
 */
const feature = "Q-19";

/**
 * The QTI element Slider is read from.
 */
const element = "qti-slider-interaction";

/**
 * The binding Slider renders with: a single `integer` or `float` response, the base type deciding
 * how its bounds and its step read.
 */
const binding = bindingOf({ baseTypes: ["integer", "float"], cardinalities: ["single"] });

/**
 * The base types a slider's response may have: the two numeric ones.
 */
type SliderBaseType = "float" | "integer";

/**
 * The orientations `orientation` names.
 */
type Orientation = "horizontal" | "vertical";

/**
 * The most steps `step-label` lists. Past it the ticks would crowd the slider, so the request is
 * left undrawn and marked.
 */
const mostLabelledSteps = 21;

/**
 * How far a step count may fall short of a whole number, as a fraction of a step, before it is
 * counted as short: the error a double's own rounding leaves in `(upper - lower) / step`.
 */
const stepTolerance = 1e-9;

/**
 * A Slider as the model holds it: the fields every module's node shares, and the slider's own.
 *
 * @template L The level of its content.
 */
interface SliderInteraction<L extends Level = ModelLevel> extends ModuleInteraction<"slider"> {
  /**
   * The author's `class`, as written, none when absent.
   */
  readonly class: Option.Option<string>;
  /**
   * `orientation`, a hint, none when the author wrote none.
   */
  readonly orientation: Option.Option<Orientation>;
  readonly prompt: Option.Option<Nodes<L>>;
  /**
   * The range it moves in, worked out from `lower-bound`, `upper-bound` and `step` under the base
   * type of the response it binds ({@link rangeOf}).
   */
  readonly range: Range;
  /**
   * `reverse`, a hint, false when absent.
   */
  readonly reverse: boolean;
  /**
   * The steps `step-label` labels ({@link stepsOf}), none when it asks for none or they cannot be
   * listed.
   */
  readonly steps: readonly number[];
}

/**
 * A Slider's model node at each level.
 */
interface SliderByLevel extends ByLevel {
  readonly node: SliderInteraction<this["level"]>;
}

/**
 * A stepped scale: the step the value moves by from the lower bound, and the values `step-label`
 * labels, none when it asks for none or they cannot be listed.
 */
export interface Stepped {
  readonly kind: "stepped";
  readonly labels: readonly number[];
  readonly step: number;
}

/**
 * How a slider's value moves: by a step, or on a continuous scale, every value between its bounds.
 */
export type Scale = Stepped | { readonly kind: "continuous" };

/**
 * The response a slider writes, as its declaration types it, with the scale its base type admits:
 * an `integer` one always steps, by 1 where the author wrote no step; a `float` one steps or moves
 * continuously.
 */
export type SliderBinding =
  | { readonly declared: Declared<"integer", "single">; readonly scale: Stepped }
  | { readonly declared: Declared<"float", "single">; readonly scale: Scale };

/**
 * A Slider as the page may know it: what the module's `redact` copies of the model node and reads
 * of the view, with the range already worked out, so the server shell needs no more.
 */
interface SliderPayload {
  /**
   * The author's `aria-label`, as written, none when absent: the shell names the thumb by it, where
   * it is not blank and neither the Prompt nor the author's `aria-labelledby` names it.
   */
  readonly ariaLabel: Option.Option<string>;
  /**
   * The author's `aria-labelledby`, as written, none when absent.
   */
  readonly ariaLabelledby: Option.Option<string>;
  /**
   * The author's `class`, as written, none when absent.
   */
  readonly class: Option.Option<string>;
  /**
   * The response the slider writes and the scale it moves on ({@link SliderBinding}).
   */
  readonly binding: SliderBinding;
  /**
   * The lowest value: the lower bound, rounded down under an `integer` binding.
   */
  readonly lower: number;
  /**
   * The orientation it is drawn in: the author's hint, horizontal where they wrote none.
   */
  readonly orientation: Orientation;
  readonly prompt: Option.Option<Nodes<RedactedLevel>>;
  readonly response: string;
  readonly reverse: boolean;
  /**
   * The value a review or a solution shows: the first number the view shows that the thumb has a
   * place for, an integer or a finite float, none when it shows none, since a slider has no initial
   * position of its own. An answering slider shows what its response holds instead.
   */
  readonly start: Option.Option<number>;
  /**
   * The scale's end, above `lower`: the upper bound, rounded up under an `integer` binding, or for
   * a stepped scale the highest value the steps from `lower` reach without passing it, where a
   * child's thumb stops and the bound's label stands.
   */
  readonly upper: number;
}

/**
 * A Slider's bounds and step, as written.
 */
interface Written {
  readonly lower: number;
  readonly step: Option.Option<number>;
  readonly upper: number;
}

/**
 * What a slider ranges over, by the base type of the response it binds: its lower bound, its
 * scale's end, above it ({@link SliderPayload}'s `upper`), and its step: always one under an
 * `integer` binding, none for a `float` one that moves continuously.
 */
export type Range =
  | {
      readonly baseType: "integer";
      readonly lower: number;
      readonly step: number;
      readonly upper: number;
    }
  | {
      readonly baseType: "float";
      readonly lower: number;
      readonly step: Option.Option<number>;
      readonly upper: number;
    };

/**
 * The significant digits a step count and a scale's end are read to: enough for any bound or step
 * an author writes, few enough to drop the error a double's division leaves.
 */
const significant = 12;

/**
 * Give a stepped scale's end: the highest value the steps from the lower bound reach without
 * passing the upper bound.
 *
 * @param lower The lower bound.
 * @param step The step, above 0.
 * @param upper The upper bound.
 * @returns The end.
 */
const steppedEnd = (lower: number, step: number, upper: number): number => {
  const count = Math.floor(Number(((upper - lower) / step).toPrecision(significant)));

  return Number((lower + count * step).toPrecision(significant));
};

/**
 * Give a range's step, none when it moves continuously.
 *
 * @param range The range.
 * @returns The step.
 */
const stepOf = (range: Range): Option.Option<number> =>
  range.baseType === "integer" ? Option.some(range.step) : range.step;

/**
 * Work out the range of a Slider from its bounds and step as written: none where its scale's end
 * is not above its lower bound, a slider that holds one value or none.
 *
 * An `integer` binding rounds the lower bound down and the upper bound up, and steps by 1 when it
 * has no step; a `float` binding keeps the bounds, and has no step to count by when it has none. A
 * step that is not above 0 constrains nothing, so it counts as none. A stepped scale ends at the
 * highest value its steps reach ({@link steppedEnd}).
 *
 * @param baseType The base type of the response the Slider binds.
 * @param written `lower-bound`, `upper-bound` and `step`, as written.
 * @returns The range the slider moves in, or none for a scale of no span.
 */
export const rangeOf = (baseType: SliderBaseType, written: Written): Option.Option<Range> => {
  const step = written.step.pipe(Option.filter((value) => value > 0));
  const range: Range =
    baseType === "integer"
      ? {
          baseType,
          lower: Math.floor(written.lower),
          step: Option.getOrElse(step, () => 1),
          upper: Math.ceil(written.upper),
        }
      : { baseType, lower: written.lower, step, upper: written.upper };
  const end = Option.match(stepOf(range), {
    onNone: () => range.upper,
    onSome: (each) => steppedEnd(range.lower, each, range.upper),
  });

  return end > range.lower ? Option.some({ ...range, upper: end }) : Option.none();
};

/**
 * List the steps of a range that `step-label` can label: each stop from the lower bound by the
 * step, when there is a step and there are at most {@link mostLabelledSteps} of them.
 *
 * @param range The range.
 * @returns The stops, none when they cannot be listed.
 */
const stepsOf = (range: Range): readonly number[] =>
  Option.match(stepOf(range), {
    onNone: () => [],
    onSome: (step) => {
      const count = Math.floor((range.upper - range.lower) / step + stepTolerance) + 1;

      return count >= 1 && count <= mostLabelledSteps
        ? Array.from({ length: count }, (_, index) =>
            Number((range.lower + index * step).toPrecision(significant)),
          )
        : [];
    },
  });

/**
 * Give the number a slider shows from one value the view shows: an integer's, or a float's where
 * it is finite, the thumb having no place for NaN or an infinity; none for any other value.
 *
 * @param shown The value.
 * @returns The number, or none.
 */
const numberOf = (shown: Writable): Option.Option<number> => {
  if (shown.base === "integer") {
    return Option.some(Number(shown.value));
  }

  return shown.base === "float"
    ? Option.liftPredicate(shown.value, Number.isFinite)
    : Option.none();
};

/**
 * Give what a slider binds and moves on: its response's declaration, typed by the range's base
 * type, and its scale, stepped with its labels or continuous.
 *
 * @param range The range.
 * @param identifier The response's identifier.
 * @param labels The steps `step-label` labels.
 * @returns The binding.
 */
const bindingOfRange = (
  range: Range,
  identifier: string,
  labels: readonly number[],
): SliderBinding => {
  if (range.baseType === "integer") {
    return {
      declared: { baseType: "integer", cardinality: "single", identifier },
      scale: { kind: "stepped", labels, step: range.step },
    };
  }

  return {
    declared: { baseType: "float", cardinality: "single", identifier },
    scale: Option.match(range.step, {
      onNone: (): Scale => ({ kind: "continuous" }),
      onSome: (step): Scale => ({ kind: "stepped", labels, step }),
    }),
  };
};

/**
 * The Slider module.
 */
export const sliderModule: InteractionModule<"slider", SliderByLevel, SliderPayload> = {
  element,
  feature,
  /**
   * The Slider with its Prompt's content emptied.
   */
  hollow: (interaction) => ({
    ...interaction,
    prompt: interaction.prompt.pipe(Option.map(() => [])),
  }),
  kind: "slider",
  /**
   * Read a `qti-slider-interaction` into its model node, or its notice.
   *
   * The body walk has bound it to a single `integer` or `float` response ({@link binding}). Its
   * bounds and step must be finite numbers, else the notice names the one that is not, and its
   * scale's end must stand above its lower bound ({@link rangeOf}), else the notice names its
   * `upper-bound`.
   * `lower-bound` and `upper-bound` are required, `step` is optional, `step-label` and `reverse`
   * read as `xs:boolean` and default to false. A `step-label` that {@link stepsOf} cannot list is
   * marked on the verdict.
   */
  read: boundRead(binding, (source, { bound: declaration, notice, path, read }) => {
    const { baseType } = declaration;
    const bound = (name: "lower-bound" | "upper-bound") =>
      Option.getOrElse(read.floatAttribute(source, name), () =>
        read.inadmissible("missing-attribute", path, {
          attribute: name,
          element: read.nameOf(source),
        }),
      );
    const lowerBound = bound("lower-bound");
    const upperBound = bound("upper-bound");
    const step = read.floatAttribute(source, "step");
    const unbounded = (
      [
        ["lower-bound", Option.some(lowerBound)],
        ["upper-bound", Option.some(upperBound)],
        ["step", step],
      ] as const
    ).find(([, candidate]) => Option.exists(candidate, (value) => !Number.isFinite(value)));
    if (unbounded !== undefined) {
      return notice(
        `${unbounded[0]}="${Option.getOrElse(read.valueOf(source, unbounded[0]), () => "")}"`,
      );
    }

    const ranged = rangeOf(baseType, { lower: lowerBound, step, upper: upperBound });
    if (Option.isNone(ranged)) {
      return notice(
        `upper-bound="${Option.getOrElse(read.valueOf(source, "upper-bound"), () => "")}"`,
      );
    }

    read.markElement(source);

    const range = ranged.value;
    const stepLabel = read.xsBoolean(source, "step-label", false);
    const reverse = read.xsBoolean(source, "reverse", false);
    const orientation = read.enumerated(source, "orientation", ["horizontal", "vertical"]);
    const interaction: Parsed<SliderInteraction> = {
      ariaLabel: read.valueOf(source, "aria-label"),
      ariaLabelledby: read.valueOf(source, "aria-labelledby"),
      class: read.valueOf(source, "class"),
      kind: "slider",
      orientation,
      path,
      prompt: read.content(source, "qti-prompt"),
      range,
      response: declaration.identifier,
      reverse,
      steps: stepLabel ? stepsOf(range) : [],
    };
    if (stepLabel && interaction.steps.length === 0) {
      read.mark(source, "step-label");
    }

    return interaction;
  }),
  /**
   * Copy the model node into its payload node: the Prompt through the kit, its range and steps,
   * the orientation decided, the response's declaration, and the number it starts at, the first
   * value it shows that is one ({@link numberOf}), else none.
   */
  redact: (interaction, kit) => ({
    ariaLabel: interaction.ariaLabel,
    ariaLabelledby: interaction.ariaLabelledby,
    binding: bindingOfRange(interaction.range, interaction.response, interaction.steps),
    class: interaction.class,
    lower: interaction.range.lower,
    orientation: Option.getOrElse(interaction.orientation, (): Orientation => "horizontal"),
    prompt: interaction.prompt,
    response: interaction.response,
    reverse: interaction.reverse,
    start: Arr.findFirst(kit.shown(interaction.response), numberOf),
    upper: interaction.range.upper,
  }),
  referencingChoices: noReferencingChoices,
  /**
   * The Prompt, the one content a Slider holds.
   */
  regions: promptRegion,
};
