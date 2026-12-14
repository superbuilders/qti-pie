/**
 * The formula calculator (`urn:fdc:alpha.school:2026:calculator`): a Portable Custom Interaction
 * that shows a formula's result as a learner fills its inputs, the calculator of the AP Chemistry
 * lessons, written as the AMD module a content package carries and the frame host loads by
 * QTI 3.0.1's own module resolution.
 *
 * - **The screen.** The lines the item's markup holds, each a `p` of text, inline formatting and
 *   MathML drawn as itself: a title, the formula, its description, then one line per input and one
 *   for the output, each with its label before its mark and its unit after. An input's mark, `<span
 *   class="alpha-input" data-variable="moles"/>`, becomes a text box, a number's or (with
 *   `data-kind="element"`) an element symbol's, optional with `data-optional="true"`; the one
 *   output mark, `<span class="alpha-output"/>`, shows the result. Under the lines, one line says
 *   what is missing or wrong, and a status region says it, and the result, to a screen reader.
 * - **The arithmetic.** The evaluator `#plate/alpha/calculator.ts`, written into this factory between
 *   its `/// <calculator evaluator>` marks by `generate-pci-modules.ts`: exact rationals, one
 *   rounding, half up, to `data-sig-figs` figures; a square root correctly rounded; an empirical
 *   formula from mass percentages. The expression, `data-expression`, is read once, when the PCI is
 *   made, by the evaluator's reader, so an item whose expression, inputs or output do not fit is
 *   refused, naming what fails.
 * - **The response.** `single`, `string`: the result as the evaluator writes it (`3.000`, `5.004e-7`,
 *   `CH2O`), NULL until every required input is filled, while one optional pair is half filled, and
 *   on any error. The calculator is a tool, so its items score nothing.
 * - **Coming back.** The state, `{"inputs":{…}}`, each input's text by its variable, decides; a bound
 *   value its inputs do not give (a host that kept the response and not the state) is shown as the
 *   result, the inputs empty, until the learner types.
 *
 * **Properties.** `data-expression`, `data-output` (`number` or `formula`) and, for a number,
 * `data-sig-figs` (1 to 10), read by their dataset names; the QTI 3.0.1 schema's own two are passed
 * over and any other is refused.
 *
 * **Why a script.** This file is the module file with types (`#plate/alpha/pci-modules.ts` says
 * why): it imports no value and exports nothing, its one statement is the AMD `define` the frame's
 * loader runs, and every helper is inside the factory.
 *
 * @module
 * @see https://www.imsglobal.org/spec/qti/v3p0/impl
 */
import type { PropertiesReadOf } from "#plate/alpha/pci-modules.ts";
import type { PciFrameConfiguration } from "#plate/pci/frame-protocol.ts";

/**
 * The configuration the frame's bridge hands a PCI's `getInstance`: the page's, with the response's
 * bound value under its identifier, and the bridge's own `onready`.
 */
interface CalculatorFrameConfiguration extends PciFrameConfiguration {
  readonly boundTo: Readonly<Record<string, unknown>>;
  /**
   * Tell the host the PCI is ready, with its state as `getState` writes it.
   */
  readonly onready: (interaction: CalculatorInstance, state: string) => void;
}

/**
 * The Appendix C JSON of the response: the result's text, NULL for none.
 */
type CalculatorResponse = { readonly base: null } | { readonly base: { readonly string: string } };

/**
 * The PCI object `getInstance` returns: the two readers the host calls, and `oncompleted`, which
 * the host calls before the PCI's markup goes.
 */
interface CalculatorInstance {
  readonly getResponse: () => CalculatorResponse;
  /**
   * The PCI's state, the JSON text `{"inputs":{…}}`: each input's text, by its variable, in the
   * screen's order.
   */
  readonly getState: () => string;
  readonly oncompleted: () => void;
}

/**
 * The factory the module registers with the bridge.
 */
interface CalculatorFactory {
  readonly getInstance: (
    dom: HTMLElement,
    configuration: CalculatorFrameConfiguration,
    state: unknown,
  ) => CalculatorInstance;
  readonly typeIdentifier: string;
}

/**
 * The `qtiCustomInteractionContext` bridge, as this module uses it.
 */
interface PciContext {
  readonly register: (factory: CalculatorFactory) => void;
}

/**
 * AMD's `define` as the frame's loader gives it to a module's script
 * (`#plate/ui/portable-custom/frame-boot.ts`): the module is anonymous, named by the route that
 * loads it, and its one dependency is the bridge.
 *
 * @param dependencies The module's dependencies, by id.
 * @param factory What the loader calls with them.
 */
declare function define(
  dependencies: readonly ["qtiCustomInteractionContext"],
  factory: (qtiCustomInteractionContext: PciContext) => void,
): void;

define(["qtiCustomInteractionContext"], (qtiCustomInteractionContext) => {
  "use strict";

  /// <properties>
  /**
   * The module's id, its entry's in `#plate/alpha/pci-modules.ts`, which a refusal names it by.
   */
  const moduleId = "calculator";

  /**
   * The type identifier the factory serves, the items' `custom-interaction-type-identifier`.
   */
  const typeIdentifier = "urn:fdc:alpha.school:2026:calculator";

  /**
   * The properties an item writes on the PCI's element, its `data-*` attributes, by the name HTML's
   * `dataset` gives each, as the bridge hands them.
   */
  type Written = Readonly<Record<string, string>>;

  /**
   * The item's configuration of the PCI refused: a property, the markup, or the state or the
   * response the PCI is handed, is none it reads. `getInstance` throwing is the PCI contract's one
   * failure: the frame's boot reports the PCI `failed`, with the message as its reason where the
   * browser shares the module script's errors with the frame (a frame of opaque origin sees a
   * cross-origin script's error as "Script error.").
   */
  class AlphaPciRefusedError extends Error {
    override readonly name = "AlphaPciRefusedError";
  }

  /**
   * Refuse the item's configuration: throw {@link AlphaPciRefusedError}, its message the PCI's
   * name, what breaks the rule, and the repair.
   *
   * @param detail What breaks the rule, and the repair.
   * @returns Never.
   * @throws {AlphaPciRefusedError} Always.
   */
  const refuse = (detail: string): never => {
    throw new AlphaPciRefusedError(`The ${moduleId} PCI (${typeIdentifier}) cannot run: ${detail}`);
  };

  /**
   * The properties QTI 3.0.1's schema declares on the element itself, by dataset name
   * (`data-catalog-idref`, `data-qti-suppress-tts`): the delivery system's, never the PCI's, so it
   * passes them over.
   */
  const qtiOwn: ReadonlySet<string> = new Set(["catalogIdref", "qtiSuppressTts"]);

  /**
   * Write a property's dataset name as the attribute an item writes, `perRow` as `data-per-row`.
   *
   * @param name The dataset name.
   * @returns The attribute's name.
   */
  const attributeOf = (name: string): string =>
    `data-${Array.from(name, (character) =>
      character >= "A" && character <= "Z" ? `-${character.toLowerCase()}` : character,
    ).join("")}`;

  /**
   * List names as a sentence writes them: `a`, `a and b`, `a, b and c`, or with `or`.
   *
   * @param names The names.
   * @param last The word before the last.
   * @returns The list.
   */
  const listOf = (names: readonly string[], last: "and" | "or"): string =>
    names.length < 2
      ? names.join("")
      : `${names.slice(0, -1).join(", ")} ${last} ${names.slice(-1).join("")}`;

  /**
   * Name a property's text as a refusal names it: `absent`, or the text in quotes.
   *
   * @param text The text, `undefined` when the item writes none.
   * @returns Its name.
   */
  const writingOf = (text: string | undefined): string =>
    text === undefined ? "absent" : `"${text}"`;

  /**
   * Read a whole number written as decimal digits, with no sign, no leading zero and no grouping.
   *
   * @param text The text.
   * @returns The number, `undefined` for a text that writes none.
   */
  const wholeIn = (text: string): number | undefined =>
    text !== "" &&
    (text === "0" || !text.startsWith("0")) &&
    Array.from(text).every((character) => character >= "0" && character <= "9")
      ? Number(text)
      : undefined;

  /**
   * Refuse the properties outside the module's record and QTI's own in one refusal, which names
   * each of them and every property the record holds.
   *
   * @param written The PCI's properties.
   * @param reads Every property the record holds.
   * @throws {AlphaPciRefusedError} When any is outside them.
   */
  const straysIn = (written: Written, reads: readonly string[]): void => {
    const strays = Object.keys(written).filter(
      (name) => !reads.includes(name) && !qtiOwn.has(name),
    );

    if (strays.length > 0) {
      refuse(
        `it writes ${listOf(strays.map(attributeOf), "and")}, which the PCI does not read: it reads ${listOf(reads.map(attributeOf), "and")} alone; remove each, or correct its name.`,
      );
    }
  };

  /**
   * Read a property that writes one of an enumeration's values.
   *
   * @param written The PCI's properties.
   * @param name The property's dataset name.
   * @param values The enumeration's values.
   * @returns The value.
   * @throws {AlphaPciRefusedError} When it is absent or none of the values.
   */
  const enumerationIn = <Value extends string>(
    written: Written,
    name: string,
    values: readonly Value[],
  ): Value => {
    const text = written[name];

    return (
      values.find((value) => value === text) ??
      refuse(
        `its property ${attributeOf(name)} is ${writingOf(text)}; write ${listOf(values, "or")}.`,
      )
    );
  };

  /**
   * Read a property that writes an integer from `least` to `most`: decimal digits with no sign,
   * no leading zero and no grouping.
   *
   * @param written The PCI's properties.
   * @param name The property's dataset name.
   * @param least Its least value.
   * @param most Its greatest value.
   * @returns The integer.
   * @throws {AlphaPciRefusedError} When it is absent, malformed or out of range.
   */
  const integerIn = (written: Written, name: string, least: number, most: number): number => {
    const text = written[name];
    const value = text === undefined ? undefined : wholeIn(text);

    return value !== undefined && value >= least && value <= most
      ? value
      : refuse(
          `its property ${attributeOf(name)} is ${writingOf(text)}; write a whole number from ${String(least)} to ${String(most)}, with no sign, no leading zero and no grouping.`,
        );
  };

  /**
   * Read a property that writes a text of `least` to `most` characters with no space at either end.
   *
   * @param written The PCI's properties.
   * @param name The property's dataset name.
   * @param least Its least length.
   * @param most Its greatest length.
   * @returns The text.
   * @throws {AlphaPciRefusedError} When it is absent, padded, too short or too long.
   */
  const textIn = (written: Written, name: string, least: number, most: number): string => {
    const text = written[name];

    return text !== undefined && text.length >= least && text.length <= most && text.trim() === text
      ? text
      : refuse(
          `its property ${attributeOf(name)} is ${writingOf(text)}; write ${String(least)} to ${String(most)} characters, with no space at either end.`,
        );
  };

  /**
   * Refuse a property of the record that the form the deciding property names does not read.
   *
   * @param written The PCI's properties, none outside the record.
   * @param decider The deciding property's dataset name.
   * @param decided Its value.
   * @param reads The properties the form reads.
   * @throws {AlphaPciRefusedError} When another form's property is written.
   */
  const formIn = (
    written: Written,
    decider: string,
    decided: string,
    reads: readonly string[],
  ): void => {
    const other = Object.keys(written).find((name) => !reads.includes(name) && !qtiOwn.has(name));

    if (other !== undefined) {
      refuse(
        `its property ${attributeOf(other)} belongs to another ${decider} than ${decided}; remove it.`,
      );
    }
  };

  /**
   * Read the PCI's properties: each set its entry's record admits, and no other, each refusal
   * naming a property; written from the record by `generate-pci-modules.ts`. The module's rules
   * tying one property to another are its own.
   *
   * @param written The PCI's properties.
   * @returns The properties, each integer read as its number.
   * @throws {AlphaPciRefusedError} When they are no set the record admits.
   */
  const propertiesOf = (written: Written): PropertiesReadOf<"calculator"> => {
    straysIn(written, ["expression", "output", "sigFigs"]);

    const decided = enumerationIn(written, "output", ["number", "formula"]);

    if (decided === "number") {
      return {
        expression: textIn(written, "expression", 1, 600),
        output: decided,
        sigFigs: integerIn(written, "sigFigs", 1, 10),
      };
    }

    formIn(written, "output", decided, ["expression", "output"]);

    return { expression: textIn(written, "expression", 1, 600), output: decided };
  };
  /// </properties>

  /// <calculator evaluator>
  /**
   * A rational number in lowest terms, its denominator positive.
   */
  interface Rational {
    readonly denominator: bigint;
    readonly numerator: bigint;
  }

  /**
   * The most bits a result's numerator or denominator may hold before it is an overflow.
   */
  const calculatorBitLimit = 4096;

  /**
   * The most digits a number literal holds, and the largest exponent it writes.
   */
  const calculatorLiteralLimits = { digits: 40, exponent: 400 } as const;

  /**
   * The most characters an expression and an input's text hold, and the deepest an expression
   * nests.
   */
  const calculatorTextLimits = { depth: 64, expression: 600, input: 40 } as const;

  /**
   * The greatest common divisor of two non-negative BigInts.
   *
   * @param a One.
   * @param b The other.
   * @returns Their greatest common divisor, 0 for two zeros.
   */
  const gcdOf = (a: bigint, b: bigint): bigint => {
    let x = a;
    let y = b;

    while (y !== 0n) {
      [x, y] = [y, x % y];
    }

    return x;
  };

  /**
   * The absolute value of a BigInt.
   *
   * @param a The BigInt.
   * @returns Its absolute value.
   */
  const magnitudeOf = (a: bigint): bigint => (a < 0n ? -a : a);

  /**
   * A rational in lowest terms from a numerator and a non-zero denominator.
   *
   * @param numerator The numerator.
   * @param denominator The denominator, not zero.
   * @returns The rational.
   */
  const rationalOf = (numerator: bigint, denominator: bigint): Rational => {
    const sign = denominator < 0n ? -1n : 1n;
    const divisor = gcdOf(magnitudeOf(numerator), magnitudeOf(denominator));

    return { denominator: (sign * denominator) / divisor, numerator: (sign * numerator) / divisor };
  };

  /**
   * Whether a rational fits the bit limit.
   *
   * @param value The rational.
   * @returns Whether its numerator and denominator each hold at most the limit's bits.
   */
  const fitsBits = (value: Rational): boolean =>
    magnitudeOf(value.numerator).toString(2).length <= calculatorBitLimit &&
    value.denominator.toString(2).length <= calculatorBitLimit;

  /**
   * Ten to a non-negative power.
   *
   * @param power The power.
   * @returns `10^power`.
   */
  const tenTo = (power: number): bigint => 10n ** BigInt(power);

  /**
   * The sum of two rationals.
   *
   * @param a One.
   * @param b The other.
   * @returns `a + b`.
   */
  const addRational = (a: Rational, b: Rational): Rational =>
    rationalOf(
      a.numerator * b.denominator + b.numerator * a.denominator,
      a.denominator * b.denominator,
    );

  /**
   * The difference of two rationals.
   *
   * @param a The minuend.
   * @param b The subtrahend.
   * @returns `a − b`.
   */
  const subtractRational = (a: Rational, b: Rational): Rational =>
    rationalOf(
      a.numerator * b.denominator - b.numerator * a.denominator,
      a.denominator * b.denominator,
    );

  /**
   * The product of two rationals.
   *
   * @param a One.
   * @param b The other.
   * @returns `a × b`.
   */
  const multiplyRational = (a: Rational, b: Rational): Rational =>
    rationalOf(a.numerator * b.numerator, a.denominator * b.denominator);

  /**
   * The quotient of two rationals, the divisor not zero.
   *
   * @param a The dividend.
   * @param b The divisor, not zero.
   * @returns `a ÷ b`.
   */
  const divideRational = (a: Rational, b: Rational): Rational =>
    rationalOf(a.numerator * b.denominator, a.denominator * b.numerator);

  /**
   * Compare two rationals.
   *
   * @param a One.
   * @param b The other.
   * @returns Negative, zero or positive as `a` is less than, equal to or greater than `b`.
   */
  const compareRational = (a: Rational, b: Rational): number => {
    const difference = a.numerator * b.denominator - b.numerator * a.denominator;

    return difference < 0n ? -1 : difference > 0n ? 1 : 0;
  };

  /**
   * The floor of a rational.
   *
   * @param value The rational.
   * @returns The greatest integer not above it.
   */
  const floorOf = (value: Rational): bigint => {
    const quotient = value.numerator / value.denominator;

    return value.numerator < 0n && quotient * value.denominator !== value.numerator
      ? quotient - 1n
      : quotient;
  };

  /**
   * The ceiling of a rational.
   *
   * @param value The rational.
   * @returns The least integer not below it.
   */
  const ceilingOf = (value: Rational): bigint =>
    -floorOf(rationalOf(-value.numerator, value.denominator));

  /**
   * The integer square root of a non-negative BigInt, by Newton's iteration from above.
   *
   * @param n The BigInt, not negative.
   * @returns `⌊√n⌋`.
   */
  const integerSquareRoot = (n: bigint): bigint => {
    if (n < 2n) {
      return n;
    }

    let x = 1n << BigInt(Math.ceil(n.toString(2).length / 2));

    for (;;) {
      const next = (x + n / x) >> 1n;

      if (next >= x) {
        return x;
      }

      x = next;
    }
  };

  /**
   * A number read from text: its value, or why the text writes none.
   */
  type NumberReading =
    | { readonly kind: "number"; readonly value: Rational }
    | { readonly kind: "malformed" }
    | { readonly kind: "too-large" };

  /**
   * Read a decimal number: an optional sign (`signed`), then digits with an optional point and
   * optional digits after it, or a point and digits, then an optional exponent (`e` or `E`, an
   * optional sign, digits). Nothing else: no grouping comma, no space inside, no second sign. At
   * most 40 digits and an exponent of at most 400.
   *
   * @param text The text, already trimmed.
   * @param signed Whether a leading `+` or `-` is read (a learner's input), or not (an expression's
   *   literal, whose sign is the expression's operator).
   * @returns The number, or why the text writes none.
   */
  const decimalOf = (text: string, signed: boolean): NumberReading => {
    let at = 0;
    let negative = false;

    if (signed && (text[at] === "+" || text[at] === "-")) {
      negative = text[at] === "-";
      at += 1;
    }

    const isDigit = (character: string | undefined): boolean =>
      character !== undefined && character >= "0" && character <= "9";
    const whole = at;

    while (isDigit(text[at])) {
      at += 1;
    }

    const wholeDigits = text.slice(whole, at);
    let fractionDigits = "";

    if (text[at] === ".") {
      at += 1;

      const fraction = at;

      while (isDigit(text[at])) {
        at += 1;
      }

      fractionDigits = text.slice(fraction, at);
    }

    if (wholeDigits === "" && fractionDigits === "") {
      return { kind: "malformed" };
    }

    let exponent = 0;

    if (text[at] === "e" || text[at] === "E") {
      at += 1;

      let exponentNegative = false;

      if (text[at] === "+" || text[at] === "-") {
        exponentNegative = text[at] === "-";
        at += 1;
      }

      const start = at;

      while (isDigit(text[at])) {
        at += 1;
      }

      const digits = text.slice(start, at);

      if (digits === "") {
        return { kind: "malformed" };
      }

      let lead = 0;

      while (lead < digits.length - 1 && digits[lead] === "0") {
        lead += 1;
      }

      if (digits.length - lead > 3 || Number(digits) > calculatorLiteralLimits.exponent) {
        return { kind: "too-large" };
      }

      exponent = exponentNegative ? -Number(digits) : Number(digits);
    }

    if (at !== text.length) {
      return { kind: "malformed" };
    }

    const digits = wholeDigits + fractionDigits;

    if (digits.length > calculatorLiteralLimits.digits) {
      return { kind: "too-large" };
    }

    const scale = exponent - fractionDigits.length;
    const magnitude = BigInt(digits);
    const signedMagnitude = negative ? -magnitude : magnitude;

    return {
      kind: "number",
      value:
        scale >= 0
          ? rationalOf(signedMagnitude * tenTo(scale), 1n)
          : rationalOf(signedMagnitude, tenTo(-scale)),
    };
  };

  /**
   * A rounded number, ready to show: its sign, its significant digits (exactly `sigFigs` of them,
   * as an integer from `10^(sigFigs−1)` to `10^sigFigs − 1`, or 0) and the base-ten exponent of its
   * first digit, taken after the rounding.
   */
  interface Rounded {
    readonly digits: bigint;
    readonly exponent: number;
    readonly negative: boolean;
  }

  /**
   * The decimal exponent of a positive rational: the `E` with `10^E ≤ a/b < 10^(E+1)`.
   *
   * @param a The numerator, positive.
   * @param b The denominator, positive.
   * @returns `E`.
   */
  const exponentOf = (a: bigint, b: bigint): number => {
    let exponent = a.toString().length - b.toString().length;
    const atLeast = (power: number): boolean =>
      power >= 0 ? a >= b * tenTo(power) : a * tenTo(-power) >= b;

    while (!atLeast(exponent)) {
      exponent -= 1;
    }

    while (atLeast(exponent + 1)) {
      exponent += 1;
    }

    return exponent;
  };

  /**
   * Round `⌊10v⌋` half up to the significant digits, where `v` is the value scaled so its last kept
   * digit is the units digit: `⌊(⌊10v⌋ + 5) / 10⌋`, a carry to `10^sigFigs` moving the exponent up.
   *
   * @param tenfold `⌊10v⌋`.
   * @param exponent The exponent before the rounding.
   * @param sigFigs The significant figures.
   * @param negative The sign.
   * @returns The rounded number.
   */
  const roundedFrom = (
    tenfold: bigint,
    exponent: number,
    sigFigs: number,
    negative: boolean,
  ): Rounded => {
    const digits = (tenfold + 5n) / 10n;

    return digits === tenTo(sigFigs)
      ? { digits: tenTo(sigFigs - 1), exponent: exponent + 1, negative }
      : { digits, exponent, negative };
  };

  /**
   * Round a rational to significant figures, half away from zero.
   *
   * @param value The rational.
   * @param sigFigs The significant figures, from 1.
   * @returns It rounded.
   */
  const roundRational = (value: Rational, sigFigs: number): Rounded => {
    if (value.numerator === 0n) {
      return { digits: 0n, exponent: 0, negative: false };
    }

    const a = magnitudeOf(value.numerator);
    const b = value.denominator;
    const exponent = exponentOf(a, b);
    const shift = sigFigs - exponent;
    const tenfold = shift >= 0 ? (a * tenTo(shift)) / b : a / (b * tenTo(-shift));

    return roundedFrom(tenfold, exponent, sigFigs, value.numerator < 0n);
  };

  /**
   * Round the square root of a non-negative rational to significant figures, half up, correctly:
   * an exact root (both terms perfect squares) is rounded as a rational, and any other, irrational,
   * from `⌊10v⌋ = isqrt(⌊10^(2s) · q⌋)`, which the identity in the module's documentation makes
   * exact.
   *
   * @param value The rational, not negative.
   * @param sigFigs The significant figures, from 1.
   * @returns Its square root, rounded.
   */
  const roundSquareRoot = (value: Rational, sigFigs: number): Rounded => {
    const rootNumerator = integerSquareRoot(value.numerator);
    const rootDenominator = integerSquareRoot(value.denominator);

    if (
      rootNumerator * rootNumerator === value.numerator &&
      rootDenominator * rootDenominator === value.denominator
    ) {
      return roundRational(rationalOf(rootNumerator, rootDenominator), sigFigs);
    }

    const a = value.numerator;
    const b = value.denominator;
    const exponent = Math.floor(exponentOf(a, b) / 2);
    const shift = 2 * (sigFigs - exponent);
    const scaled = shift >= 0 ? (a * tenTo(shift)) / b : a / (b * tenTo(-shift));

    return roundedFrom(integerSquareRoot(scaled), exponent, sigFigs, false);
  };

  /**
   * The superscript digits and minus sign, for the shown exponent.
   */
  const superscripts: Readonly<Record<string, string>> = {
    "-": "⁻",
    "0": "⁰",
    "1": "¹",
    "2": "²",
    "3": "³",
    "4": "⁴",
    "5": "⁵",
    "6": "⁶",
    "7": "⁷",
    "8": "⁸",
    "9": "⁹",
  };

  /**
   * A number as the calculator writes it: `shown`, what the learner sees (a minus sign, and
   * `d.ddd × 10ⁿ` in scientific notation), and `response`, the same in ASCII (`-`, `d.ddde-n`), the
   * response's value.
   */
  interface WrittenNumber {
    readonly response: string;
    readonly shown: string;
  }

  /**
   * Write a rounded number. Zero is `0`. Fixed notation where the digits say their significance:
   * the first digit's exponent from −3 up to `sigFigs − 1`, but not `sigFigs − 1` with a last digit
   * of 0 (`8350` would read as three figures). Scientific otherwise, with no point for one figure.
   *
   * @param rounded The rounded number.
   * @param sigFigs Its significant figures.
   * @returns It written.
   */
  const writeRounded = (rounded: Rounded, sigFigs: number): WrittenNumber => {
    if (rounded.digits === 0n) {
      return { response: "0", shown: "0" };
    }

    const digits = rounded.digits.toString();
    const { exponent } = rounded;
    const fixed =
      exponent >= -3 &&
      exponent <= sigFigs - 1 &&
      !(exponent === sigFigs - 1 && digits.endsWith("0") && sigFigs > 1);
    const body = fixed
      ? exponent >= 0
        ? digits.slice(exponent + 1) === ""
          ? digits
          : `${digits.slice(0, exponent + 1)}.${digits.slice(exponent + 1)}`
        : `0.${"0".repeat(-exponent - 1)}${digits}`
      : sigFigs === 1
        ? digits
        : `${digits.slice(0, 1)}.${digits.slice(1)}`;
    const exponentText = String(exponent);
    const raised = Array.from(exponentText, (character) => superscripts[character] ?? "").join("");

    return {
      response: `${rounded.negative ? "-" : ""}${body}${fixed ? "" : `e${exponentText}`}`,
      shown: `${rounded.negative ? "−" : ""}${body}${fixed ? "" : ` × 10${raised}`}`,
    };
  };

  /**
   * The simplest rational in a closed interval of positive rationals, by the Stern–Brocot tree (the
   * continued-fraction descent): the one of least denominator, and of least numerator among those.
   * An integer in the interval is the least ceiling of its low end; otherwise both ends share their
   * integer part `f`, and the answer is `f + 1 / s`, `s` the simplest rational between the
   * reciprocals of the fractional parts.
   *
   * @param low The low end, positive.
   * @param high The high end, not below `low`.
   * @returns The simplest rational from `low` to `high`.
   */
  const simplestBetween = (low: Rational, high: Rational): Rational => {
    const ceiling = ceilingOf(low);

    if (compareRational(rationalOf(ceiling, 1n), high) <= 0) {
      return rationalOf(ceiling, 1n);
    }

    const whole = rationalOf(floorOf(low), 1n);
    const inner = simplestBetween(
      divideRational(rationalOf(1n, 1n), subtractRational(high, whole)),
      divideRational(rationalOf(1n, 1n), subtractRational(low, whole)),
    );

    return addRational(whole, divideRational(rationalOf(1n, 1n), inner));
  };

  /**
   * The standard atomic weights the empirical formula reads, each as IUPAC's Commission on Isotopic
   * Abundances and Atomic Weights abridges it to five significant figures, of the elements a
   * general chemistry course's percent-composition problems use; an element outside it is refused.
   *
   * @source CIAAW, Abridged Standard Atomic Weights 2024 (Atomic Weights 2021 with the 2024
   *   revisions), https://www.ciaaw.org/abridged-atomic-weights.htm, read 2026-12-12.
   */
  const atomicWeights: Readonly<Record<string, string>> = {
    Ag: "107.87",
    Al: "26.982",
    Ar: "39.95",
    Au: "196.97",
    B: "10.81",
    Ba: "137.33",
    Br: "79.904",
    C: "12.011",
    Ca: "40.078",
    Cl: "35.45",
    Co: "58.933",
    Cr: "51.996",
    Cu: "63.546",
    F: "18.998",
    Fe: "55.845",
    H: "1.0080",
    Hg: "200.59",
    I: "126.90",
    K: "39.098",
    Li: "6.94",
    Mg: "24.305",
    Mn: "54.938",
    N: "14.007",
    Na: "22.990",
    Ne: "20.180",
    Ni: "58.693",
    O: "15.999",
    P: "30.974",
    Pb: "207.2",
    S: "32.06",
    Si: "28.085",
    Sn: "118.71",
    Zn: "65.38",
  };

  /**
   * The empirical formula's tolerance: a mole ratio is matched by a whole-number ratio within 2% of
   * it, relative, which holds the rounding of percentages given to a tenth of a percent for every
   * element of at least 5% of the mass.
   */
  const empiricalTolerance = rationalOf(1n, 50n);

  /**
   * The greatest multiplier an empirical formula takes: no subscript ratio past eighths.
   */
  const empiricalMostMultiplier = 8n;

  /**
   * Why the calculator shows no result for a learner's inputs. Each is said to the learner.
   */
  type CalculatorError =
    | { readonly kind: "division-by-zero" }
    | { readonly kind: "duplicate-element"; readonly symbol: string }
    | { readonly kind: "half-filled"; readonly variable: string }
    | { readonly kind: "negative-square-root" }
    | { readonly kind: "no-whole-number-ratio" }
    | { readonly kind: "not-a-number"; readonly variable: string }
    | { readonly kind: "overflow" }
    | { readonly kind: "percent-not-positive"; readonly variable: string }
    | { readonly kind: "percents-do-not-sum"; readonly sum: string }
    | { readonly kind: "unknown-element"; readonly variable: string };

  /**
   * The empirical formula of two or three elements from their mass percentages: each element's
   * moles are its percentage over its atomic weight, exactly; each ratio to the least is matched,
   * within {@link empiricalTolerance}, by the simplest whole-number ratio (Stern–Brocot,
   * {@link simplestBetween}); the multiplier is the least, from the greatest of those denominators
   * to 8, at which every ratio's interval holds a whole number of its parts; and the subscripts are
   * those whole numbers, reduced by their divisor, written in the given order with 1 omitted.
   *
   * @param pairs Each element's symbol and its percentage, positive, in order; two or three.
   * @returns The formula (`CH2O`), or why there is none.
   */
  const empiricalFormulaOf = (
    pairs: readonly { readonly percent: Rational; readonly symbol: string }[],
  ):
    | { readonly kind: "formula"; readonly formula: string }
    | { readonly kind: "error"; readonly error: CalculatorError } => {
    const symbols = new Set<string>();

    for (const { symbol } of pairs) {
      if (symbols.has(symbol)) {
        return { error: { kind: "duplicate-element", symbol }, kind: "error" };
      }

      symbols.add(symbol);
    }

    const zero = rationalOf(0n, 1n);
    const sum = pairs.reduce((total, { percent }) => addRational(total, percent), zero);

    if (
      compareRational(sum, rationalOf(99n, 1n)) < 0 ||
      compareRational(sum, rationalOf(101n, 1n)) > 0
    ) {
      return {
        error: { kind: "percents-do-not-sum", sum: writeRounded(roundRational(sum, 4), 4).shown },
        kind: "error",
      };
    }

    const moles = pairs.map(({ percent, symbol }) => {
      const weight = decimalOf(atomicWeights[symbol] ?? "", false);

      return weight.kind === "number" ? divideRational(percent, weight.value) : percent;
    });
    const least = moles.reduce((low, each) => (compareRational(each, low) < 0 ? each : low));
    const ratios = moles.map((each) => divideRational(each, least));
    const one = rationalOf(1n, 1n);
    const intervals = ratios.map((ratio) => ({
      high: multiplyRational(ratio, addRational(one, empiricalTolerance)),
      low: multiplyRational(ratio, subtractRational(one, empiricalTolerance)),
      ratio,
    }));
    const start = intervals.reduce((most, { high, low }) => {
      const { denominator } = simplestBetween(low, high);

      return denominator > most ? denominator : most;
    }, 1n);

    for (let multiplier = start; multiplier <= empiricalMostMultiplier; multiplier += 1n) {
      const scale = rationalOf(multiplier, 1n);
      const subscripts = intervals.map(({ high, low, ratio }) => {
        const lowest = ceilingOf(multiplyRational(low, scale));
        const highest = floorOf(multiplyRational(high, scale));
        const nearest = floorOf(addRational(multiplyRational(ratio, scale), rationalOf(1n, 2n)));

        return lowest > highest
          ? undefined
          : nearest < lowest
            ? lowest
            : nearest > highest
              ? highest
              : nearest;
      });

      if (!subscripts.every((subscript) => subscript !== undefined)) {
        continue;
      }
      const whole = subscripts;
      const divisor = whole.reduce((d, subscript) => gcdOf(d, subscript), 0n);

      return {
        formula: pairs
          .map(({ symbol }, index) => {
            const subscript = (whole[index] ?? 1n) / divisor;

            return subscript === 1n ? symbol : `${symbol}${subscript.toString()}`;
          })
          .join(""),
        kind: "formula",
      };
    }

    return { error: { kind: "no-whole-number-ratio" }, kind: "error" };
  };

  /**
   * One input of a formula: the variable the expression names it by, whether it takes a number or
   * an element's symbol, and whether it may be left empty (the third pair of an empirical formula).
   */
  interface CalculatorInput {
    readonly kind: "element" | "number";
    readonly optional: boolean;
    readonly variable: string;
  }

  /**
   * A formula calculator as an item writes it: its expression, its output's kind, its significant
   * figures (written exactly for a number) and its inputs, in the screen's order.
   */
  interface CalculatorConfiguration {
    readonly expression: string;
    readonly inputs: readonly CalculatorInput[];
    readonly output: "formula" | "number";
    readonly sigFigs: number | undefined;
  }

  /**
   * An expression's tree: a literal, a variable, a negation, one of the four operations, or `abs`
   * or `sqrt` of one argument.
   */
  type CalculatorNode =
    | { readonly kind: "literal"; readonly value: Rational }
    | { readonly kind: "variable"; readonly name: string }
    | { readonly kind: "negate"; readonly operand: CalculatorNode }
    | {
        readonly kind: "add" | "divide" | "multiply" | "subtract";
        readonly left: CalculatorNode;
        readonly right: CalculatorNode;
      }
    | { readonly kind: "abs" | "sqrt"; readonly operand: CalculatorNode };

  /**
   * A formula calculator read whole: a number's expression and its significant figures, or an
   * empirical formula's pairs of input variables; with its inputs, in the screen's order.
   */
  type Calculator =
    | {
        readonly inputs: readonly CalculatorInput[];
        readonly kind: "number";
        readonly sigFigs: number;
        readonly tree: CalculatorNode;
      }
    | {
        readonly inputs: readonly CalculatorInput[];
        readonly kind: "formula";
        readonly pairs: readonly {
          readonly element: string;
          readonly optional: boolean;
          readonly percent: string;
        }[];
      };

  /**
   * The names an input may not take: the functions the expression calls.
   */
  const calculatorReserved: readonly string[] = ["abs", "empiricalFormula", "sqrt"];

  /**
   * A raw parse tree, before its calls are checked.
   */
  type Parsed =
    | { readonly kind: "number"; readonly value: Rational }
    | { readonly kind: "name"; readonly name: string }
    | { readonly kind: "call"; readonly name: string; readonly args: readonly Parsed[] }
    | { readonly kind: "group" | "negate"; readonly operand: Parsed }
    | {
        readonly kind: "add" | "divide" | "multiply" | "subtract";
        readonly left: Parsed;
        readonly right: Parsed;
      };

  /**
   * Whether a character starts a name.
   *
   * @param character The character.
   * @returns Whether it is a letter or `_`.
   */
  const startsName = (character: string | undefined): boolean =>
    character !== undefined &&
    ((character >= "a" && character <= "z") ||
      (character >= "A" && character <= "Z") ||
      character === "_");

  /**
   * Whether a character continues a name.
   *
   * @param character The character.
   * @returns Whether it is a letter, a digit or `_`.
   */
  const continuesName = (character: string | undefined): boolean =>
    startsName(character) || (character !== undefined && character >= "0" && character <= "9");

  /**
   * Whether a text is a variable's name: a letter or `_`, then letters, digits or `_`, at most 40.
   *
   * @param text The text.
   * @returns Whether it is.
   */
  const isCalculatorVariable = (text: string): boolean =>
    text.length >= 1 &&
    text.length <= 40 &&
    startsName(text[0]) &&
    Array.from(text).every((character) => continuesName(character));

  /**
   * Parse an expression, nested at most 64 levels, the expression itself the first: sums of
   * products of signed factors, a factor a number, a name, a call of a
   * name with arguments, or a parenthesized sum. `-a * b` is `(-a) * b`; there is no power.
   *
   * @param expression The expression.
   * @returns Its tree, or why it does not parse.
   */
  const parseExpression = (
    expression: string,
  ):
    | { readonly kind: "parsed"; readonly tree: Parsed }
    | { readonly kind: "refused"; readonly reason: string } => {
    let at = 0;
    let depth = 0;
    let failure: string | undefined;
    const fail = (reason: string): Parsed => {
      failure ??= reason;

      return { kind: "number", value: rationalOf(0n, 1n) };
    };
    const skip = (): void => {
      while (expression[at] === " ") {
        at += 1;
      }
    };
    const peek = (): string | undefined => {
      skip();

      return expression[at];
    };
    const nest = (read: () => Parsed): Parsed => {
      depth += 1;

      if (depth > calculatorTextLimits.depth) {
        return fail(`it nests deeper than ${String(calculatorTextLimits.depth)} levels`);
      }

      const tree = read();

      depth -= 1;

      return tree;
    };
    const factor = (): Parsed =>
      nest(() => {
        const next = peek();

        if (next === "-" || next === "+") {
          at += 1;

          const signed = peek();

          if (signed === "-" || signed === "+") {
            return fail(`"${signed}" at position ${String(at + 1)} follows a sign: write one sign`);
          }

          const operand = factor();

          return { kind: next === "-" ? "negate" : "group", operand };
        }

        if (next === "(") {
          at += 1;

          const inner = sum();

          if (peek() !== ")") {
            return fail(`a "(" is not closed before position ${String(at + 1)}`);
          }

          at += 1;

          return { kind: "group", operand: inner };
        }

        if (startsName(next)) {
          const start = at;

          while (continuesName(expression[at])) {
            at += 1;
          }

          const name = expression.slice(start, at);

          if (peek() !== "(") {
            return { kind: "name", name };
          }

          at += 1;

          const args: Parsed[] = [];

          if (peek() !== ")") {
            args.push(sum());

            while (peek() === ",") {
              at += 1;
              args.push(sum());
            }
          }

          if (peek() !== ")") {
            return fail(`the call of ${name} is not closed before position ${String(at + 1)}`);
          }

          at += 1;

          return { args, kind: "call", name };
        }

        if (next !== undefined && ((next >= "0" && next <= "9") || next === ".")) {
          const start = at;

          while (
            at < expression.length &&
            (((expression[at] ?? "") >= "0" && (expression[at] ?? "") <= "9") ||
              expression[at] === "." ||
              ((expression[at] === "e" || expression[at] === "E") && at > start) ||
              ((expression[at] === "+" || expression[at] === "-") &&
                (expression[at - 1] === "e" || expression[at - 1] === "E")))
          ) {
            at += 1;
          }

          const literal = expression.slice(start, at);
          const reading = decimalOf(literal, false);
          const mantissa = literal.split("e")[0]?.split("E")[0] ?? "";
          const pointLast = mantissa.endsWith(".");

          return reading.kind === "number" && !pointLast
            ? { kind: "number", value: reading.value }
            : fail(
                reading.kind === "too-large"
                  ? `the number "${expression.slice(start, at)}" has more than 40 digits or an exponent past 400`
                  : `"${literal}" is no number: write digits after a point`,
              );
        }

        return fail(
          next === undefined
            ? "it ends where a number, a name or a parenthesis must stand"
            : `"${next}" at position ${String(at + 1)} begins no number, name or parenthesis`,
        );
      });
    const product = (): Parsed => {
      let left = factor();

      for (let next = peek(); next === "*" || next === "/"; next = peek()) {
        at += 1;
        left = { kind: next === "*" ? "multiply" : "divide", left, right: factor() };
      }

      return left;
    };
    const sum = (): Parsed => {
      let left = product();

      for (let next = peek(); next === "+" || next === "-"; next = peek()) {
        at += 1;
        left = { kind: next === "+" ? "add" : "subtract", left, right: product() };
      }

      return left;
    };

    if (expression.length > calculatorTextLimits.expression) {
      return {
        kind: "refused",
        reason: `it is longer than ${String(calculatorTextLimits.expression)} characters`,
      };
    }

    const tree = sum();

    if (failure === undefined && peek() !== undefined) {
      failure = `"${expression[at] ?? ""}" at ${String(at + 1)} follows a whole expression`;
    }

    return failure === undefined ? { kind: "parsed", tree } : { kind: "refused", reason: failure };
  };

  /**
   * The names a tree uses, each as often as it is used.
   *
   * @param tree The tree.
   * @returns Its names, in order.
   */
  const namesIn = (tree: Parsed): readonly string[] => {
    switch (tree.kind) {
      case "number":
        return [];
      case "name":
        return [tree.name];
      case "call":
        return tree.args.flatMap(namesIn);
      case "group":
      case "negate":
        return namesIn(tree.operand);
      case "add":
      case "divide":
      case "multiply":
      case "subtract":
        return [...namesIn(tree.left), ...namesIn(tree.right)];
    }
  };

  /**
   * Read a number expression's tree, checking its calls: `abs` of one argument anywhere, `sqrt` of
   * one argument only as the whole expression (`root`), and nothing else.
   *
   * @param tree The parse tree.
   * @param root Whether it is the whole expression.
   * @returns Its tree, or why it is refused.
   */
  const numberTreeOf = (
    tree: Parsed,
    root: boolean,
  ):
    | { readonly kind: "tree"; readonly tree: CalculatorNode }
    | { readonly kind: "refused"; readonly reason: string } => {
    switch (tree.kind) {
      case "number":
        return { kind: "tree", tree: { kind: "literal", value: tree.value } };
      case "name":
        return { kind: "tree", tree: { kind: "variable", name: tree.name } };
      case "group":
        return numberTreeOf(tree.operand, false);
      case "negate": {
        const operand = numberTreeOf(tree.operand, false);

        return operand.kind === "tree"
          ? { kind: "tree", tree: { kind: "negate", operand: operand.tree } }
          : operand;
      }
      case "call": {
        const [argument, ...more] = tree.args;

        if (tree.name !== "abs" && tree.name !== "sqrt") {
          return {
            kind: "refused",
            reason:
              tree.name === "empiricalFormula"
                ? "empiricalFormula is the whole expression of a formula output, never part of a number's"
                : `it calls ${tree.name}, which is no function: it calls abs and sqrt alone`,
          };
        }

        if (argument === undefined || more.length > 0) {
          return { kind: "refused", reason: `${tree.name} takes exactly one argument` };
        }

        if (tree.name === "sqrt" && !root) {
          return {
            kind: "refused",
            reason: "sqrt stands only as the whole expression, so its result is rounded once",
          };
        }

        const operand = numberTreeOf(argument, false);
        const kind = tree.name === "abs" ? "abs" : "sqrt";

        return operand.kind === "tree"
          ? { kind: "tree", tree: { kind, operand: operand.tree } }
          : operand;
      }
      case "add":
      case "divide":
      case "multiply":
      case "subtract": {
        const left = numberTreeOf(tree.left, false);

        if (left.kind === "refused") {
          return left;
        }

        const right = numberTreeOf(tree.right, false);

        return right.kind === "refused"
          ? right
          : { kind: "tree", tree: { kind: tree.kind, left: left.tree, right: right.tree } };
      }
    }
  };

  /**
   * Read a formula calculator's configuration whole, or refuse it naming what fails and the repair:
   * its inputs' names unique variable names none of which is reserved; its expression parsing; its
   * names exactly its inputs'; a number output's expression of numbers alone, `sqrt` only as the
   * whole, with significant figures from 1 to 10; a formula output's expression exactly
   * `empiricalFormula` of its inputs' variables, each once, in pairs of an element and a number,
   * two required pairs and an optional third whose both inputs are optional, with no significant
   * figures.
   *
   * @param configuration The configuration as the item writes it.
   * @returns The calculator, or the reason it is refused.
   */
  const calculatorOf = (
    configuration: CalculatorConfiguration,
  ):
    | { readonly kind: "calculator"; readonly calculator: Calculator }
    | { readonly kind: "refused"; readonly reason: string } => {
    const refused = (reason: string) => ({ kind: "refused", reason }) as const;
    const { expression, inputs, output, sigFigs } = configuration;
    const seen = new Set<string>();

    if (inputs.length === 0) {
      return refused("it marks no input: mark each value the learner types with an input.");
    }

    for (const { variable } of inputs) {
      if (!isCalculatorVariable(variable)) {
        return refused(
          `the input "${variable}" is no variable's name: write a letter or "_", then letters, digits or "_", 40 at most.`,
        );
      }

      if (calculatorReserved.includes(variable)) {
        return refused(`the input "${variable}" takes a function's name: rename it.`);
      }

      if (seen.has(variable)) {
        return refused(`two inputs are named "${variable}": give each its own name.`);
      }

      seen.add(variable);
    }

    const parsed = parseExpression(expression);

    if (parsed.kind === "refused") {
      return refused(`its expression "${expression}" does not parse: ${parsed.reason}.`);
    }

    const names = namesIn(parsed.tree);
    const unused = inputs
      .filter(({ variable }) => !names.includes(variable))
      .map(({ variable }) => variable);
    const unknown = names.filter((name) => !seen.has(name));

    if (unknown.length > 0) {
      return refused(
        `its expression names ${unknown.join(", ")}, which no input is: add the input or correct the expression.`,
      );
    }

    if (unused.length > 0) {
      return refused(
        `its input ${unused.join(", ")} is not in the expression: remove the input or use it.`,
      );
    }

    if (output === "number") {
      if (sigFigs === undefined || !Number.isInteger(sigFigs) || sigFigs < 1 || sigFigs > 10) {
        return refused(
          "a number output writes its significant figures, a whole number from 1 to 10.",
        );
      }

      const elements = inputs
        .filter(({ kind }) => kind === "element")
        .map(({ variable }) => variable);
      const optional = inputs.filter((input) => input.optional).map(({ variable }) => variable);

      if (elements.length > 0 || optional.length > 0) {
        return refused(
          `a number output takes required number inputs alone, and ${[...elements, ...optional].join(", ")} is not one.`,
        );
      }

      const tree = numberTreeOf(parsed.tree, true);

      return tree.kind === "tree"
        ? { calculator: { inputs, kind: "number", sigFigs, tree: tree.tree }, kind: "calculator" }
        : refused(`its expression "${expression}" is refused: ${tree.reason}.`);
    }

    if (sigFigs !== undefined) {
      return refused("a formula output writes no significant figures: remove them.");
    }

    const tree = parsed.tree;
    const formulaShape =
      "write empiricalFormula(element1, percent1, element2, percent2) or with a third, optional pair";

    if (tree.kind !== "call" || tree.name !== "empiricalFormula") {
      return refused(
        `a formula output's expression is one call of empiricalFormula: ${formulaShape}.`,
      );
    }

    if (tree.args.length !== 4 && tree.args.length !== 6) {
      return refused(`empiricalFormula takes two or three pairs: ${formulaShape}.`);
    }

    const byName = new Map(inputs.map((input) => [input.variable, input] as const));
    const pairs: { element: string; optional: boolean; percent: string }[] = [];

    for (let index = 0; index < tree.args.length; index += 2) {
      const element = tree.args[index];
      const percent = tree.args[index + 1];
      const elementInput = element?.kind === "name" ? byName.get(element.name) : undefined;
      const percentInput = percent?.kind === "name" ? byName.get(percent.name) : undefined;
      const third = index === 4;

      if (
        elementInput === undefined ||
        percentInput === undefined ||
        elementInput.kind !== "element" ||
        percentInput.kind !== "number"
      ) {
        return refused(
          `empiricalFormula's pair ${String(index / 2 + 1)} is an element input then a number input, each named alone: ${formulaShape}.`,
        );
      }

      if (elementInput.optional !== third || percentInput.optional !== third) {
        return refused(
          third
            ? "empiricalFormula's third pair is optional, both its inputs: mark both optional."
            : `empiricalFormula's pair ${String(index / 2 + 1)} is required, both its inputs: mark neither optional.`,
        );
      }

      pairs.push({
        element: elementInput.variable,
        optional: third,
        percent: percentInput.variable,
      });
    }

    if (new Set(names).size !== names.length) {
      return refused("empiricalFormula names each input once.");
    }

    return { calculator: { inputs, kind: "formula", pairs }, kind: "calculator" };
  };

  /**
   * What a calculator shows for a learner's inputs: `incomplete` while a required input is empty
   * (the response is NULL), an `error` said to the learner (NULL too), or the result, `shown` and
   * written as the response's value.
   */
  type Calculated =
    | { readonly kind: "incomplete" }
    | { readonly error: CalculatorError; readonly kind: "error" }
    | { readonly kind: "result"; readonly response: string; readonly shown: string };

  /**
   * Evaluate a number tree exactly.
   *
   * @param tree The tree.
   * @param values Each variable's value.
   * @returns Its value, or why it has none.
   */
  const valueOf = (
    tree: CalculatorNode,
    values: ReadonlyMap<string, Rational>,
  ):
    | { readonly kind: "value"; readonly value: Rational }
    | { readonly kind: "error"; readonly error: CalculatorError } => {
    const checked = (value: Rational) =>
      fitsBits(value)
        ? ({ kind: "value", value } as const)
        : ({ error: { kind: "overflow" }, kind: "error" } as const);

    switch (tree.kind) {
      case "literal":
        return { kind: "value", value: tree.value };
      case "variable":
        return { kind: "value", value: values.get(tree.name) ?? rationalOf(0n, 1n) };
      case "negate":
      case "abs":
      case "sqrt": {
        const operand = valueOf(tree.operand, values);

        if (operand.kind === "error") {
          return operand;
        }

        const { numerator, denominator } = operand.value;

        return tree.kind === "negate" || (tree.kind === "abs" && numerator < 0n)
          ? { kind: "value", value: rationalOf(-numerator, denominator) }
          : operand;
      }
      case "add":
      case "divide":
      case "multiply":
      case "subtract": {
        const left = valueOf(tree.left, values);

        if (left.kind === "error") {
          return left;
        }

        const right = valueOf(tree.right, values);

        if (right.kind === "error") {
          return right;
        }

        switch (tree.kind) {
          case "add":
            return checked(addRational(left.value, right.value));
          case "subtract":
            return checked(subtractRational(left.value, right.value));
          case "multiply":
            return checked(multiplyRational(left.value, right.value));
          case "divide":
            return right.value.numerator === 0n
              ? { error: { kind: "division-by-zero" }, kind: "error" }
              : checked(divideRational(left.value, right.value));
        }
      }
    }
  };

  /**
   * Show a calculator's result for a learner's inputs, each the text the learner typed, by
   * variable; a text is read trimmed, longer than 40 characters it is no number.
   *
   * @param calculator The calculator, read whole.
   * @param texts Each input's text, by variable; an absent one is empty.
   * @returns What it shows.
   */
  const calculate = (
    calculator: Calculator,
    texts: Readonly<Record<string, string>>,
  ): Calculated => {
    const textOf = (variable: string): string =>
      Object.hasOwn(texts, variable) ? (texts[variable] ?? "").trim() : "";
    const numberOf = (variable: string) => {
      const text = textOf(variable);

      if (text.length > calculatorTextLimits.input) {
        return { kind: "malformed" } as const;
      }

      return decimalOf(text, true);
    };

    if (calculator.kind === "number") {
      const values = new Map<string, Rational>();

      for (const { variable } of calculator.inputs) {
        if (textOf(variable) === "") {
          return { kind: "incomplete" };
        }
      }

      for (const { variable } of calculator.inputs) {
        const reading = numberOf(variable);

        if (reading.kind !== "number") {
          return { error: { kind: "not-a-number", variable }, kind: "error" };
        }

        values.set(variable, reading.value);
      }

      const root = calculator.tree;
      const evaluated = valueOf(root.kind === "sqrt" ? root.operand : root, values);

      if (evaluated.kind === "error") {
        return evaluated;
      }

      if (root.kind === "sqrt" && evaluated.value.numerator < 0n) {
        return { error: { kind: "negative-square-root" }, kind: "error" };
      }

      const written = writeRounded(
        root.kind === "sqrt"
          ? roundSquareRoot(evaluated.value, calculator.sigFigs)
          : roundRational(evaluated.value, calculator.sigFigs),
        calculator.sigFigs,
      );

      return { kind: "result", response: written.response, shown: written.shown };
    }

    const pairs: { percent: Rational; symbol: string }[] = [];

    for (const { element, optional, percent } of calculator.pairs) {
      const symbol = textOf(element);
      const percentText = textOf(percent);

      if (symbol === "" && percentText === "") {
        if (optional) {
          continue;
        }

        return { kind: "incomplete" };
      }

      if (symbol === "" || percentText === "") {
        return optional
          ? {
              error: { kind: "half-filled", variable: symbol === "" ? element : percent },
              kind: "error",
            }
          : { kind: "incomplete" };
      }

      if (!Object.hasOwn(atomicWeights, symbol)) {
        return { error: { kind: "unknown-element", variable: element }, kind: "error" };
      }

      const reading = numberOf(percent);

      if (reading.kind !== "number") {
        return { error: { kind: "not-a-number", variable: percent }, kind: "error" };
      }

      if (reading.value.numerator <= 0n) {
        return { error: { kind: "percent-not-positive", variable: percent }, kind: "error" };
      }

      pairs.push({ percent: reading.value, symbol });
    }

    const formula = empiricalFormulaOf(pairs);

    return formula.kind === "error"
      ? formula
      : { kind: "result", response: formula.formula, shown: formula.formula };
  };

  /**
   * Whether a text is a response the calculator could have written: for a number, the evaluator's
   * own writing of the value the text reads at its significant figures (so `3.000` at 4, never `3`
   * or `3.0000`); for a formula, elements of the table each followed by no subscript or one from 2,
   * written as the empirical formula writes them.
   *
   * @param calculator The calculator, read whole.
   * @param text The text.
   * @returns Whether the calculator could have written it.
   */
  const isCalculatorResponse = (calculator: Calculator, text: string): boolean => {
    if (calculator.kind === "number") {
      const reading = decimalOf(text, true);

      return (
        reading.kind === "number" &&
        writeRounded(roundRational(reading.value, calculator.sigFigs), calculator.sigFigs)
          .response === text
      );
    }

    let at = 0;
    let elements = 0;

    while (at < text.length) {
      const two = text.slice(at, at + 2);
      const symbol = Object.hasOwn(atomicWeights, two) ? two : text.slice(at, at + 1);

      if (!Object.hasOwn(atomicWeights, symbol)) {
        return false;
      }

      at += symbol.length;
      elements += 1;

      const start = at;

      while ((text[at] ?? "") >= "0" && (text[at] ?? "") <= "9") {
        at += 1;
      }

      const subscript = text.slice(start, at);

      if (subscript !== "" && (subscript.startsWith("0") || subscript === "1")) {
        return false;
      }
    }

    return elements >= 2 && elements <= 3;
  };
  /// </calculator evaluator>

  /**
   * The MathML namespace, the one namespace a line's `math` is read in.
   */
  const mathNamespace = "http://www.w3.org/1998/Math/MathML";

  /**
   * The XHTML namespace, the one namespace a line, a mark and inline formatting are read in.
   */
  const htmlNamespace = "http://www.w3.org/1999/xhtml";

  /**
   * The classes of the markup's marks: an input's, and the output's.
   */
  const markClass = { input: "alpha-input", output: "alpha-output" } as const;

  /**
   * The inline elements a line may hold around its text, each holding text and such elements alone.
   */
  const inline: ReadonlySet<string> = new Set(["b", "em", "i", "strong", "sub", "sup"]);

  /**
   * The look: ink, outlines, the result's colour and the error's, and the sizes, in CSS pixels.
   */
  const look = {
    box: { height: 44, width: 168 },
    error: "#a4262c",
    ink: "#1a1a1a",
    line: 20,
    outline: "#767676",
    radius: 8,
    result: "#0b6e2e",
    stroke: 2,
  } as const;

  /**
   * The markup read: its lines, and its marks in document order, each input's mark with the input
   * it stands for, and the one output's.
   */
  interface Markup {
    readonly inputs: readonly { readonly input: CalculatorInput; readonly mark: Element }[];
    readonly lines: readonly Element[];
    readonly output: Element;
  }

  /**
   * Whether an element and everything in it is inline formatting around text.
   *
   * @param element The element.
   * @returns Whether it is.
   */
  const isInline = (element: Element): boolean =>
    element.namespaceURI === htmlNamespace &&
    inline.has(element.localName) &&
    [...element.children].every((child) => isInline(child));

  /**
   * Whether an element is MathML and everything in it is too, so no HTML stands inside a line's
   * math (an `mtext` would otherwise hold a box of its own).
   *
   * @param element The element.
   * @returns Whether it is.
   */
  const isMath = (element: Element): boolean =>
    element.namespaceURI === mathNamespace && [...element.children].every((child) => isMath(child));

  /**
   * Read an input's mark: an empty `span` whose class is the input's, with `data-variable`, and
   * `data-kind="element"` and `data-optional="true"` where written, and no other attribute.
   *
   * @param mark The mark.
   * @returns The input it stands for.
   * @throws {AlphaPciRefusedError} When the mark is malformed.
   */
  const inputOf = (mark: Element): CalculatorInput => {
    const variable = mark.getAttribute("data-variable") ?? "";
    const kind = mark.getAttribute("data-kind");
    const optional = mark.getAttribute("data-optional");
    const known = ["class", "data-kind", "data-optional", "data-variable"];
    const stray = [...mark.attributes].find(({ name }) => !known.includes(name));

    if (
      mark.childNodes.length > 0 ||
      stray !== undefined ||
      variable === "" ||
      (kind !== null && kind !== "element") ||
      (optional !== null && optional !== "true")
    ) {
      return refuse(
        `an input's mark is an empty span with class="${markClass.input}" and data-variable, and data-kind="element" or data-optional="true" where it needs them, nothing else; one is <span${[...mark.attributes].map(({ name, value }) => ` ${name}="${value}"`).join("")}>.`,
      );
    }

    return {
      kind: kind === "element" ? "element" : "number",
      optional: optional === "true",
      variable,
    };
  };

  /**
   * Read the markup: one or more `p` lines and nothing else; each line text, `math`, inline
   * formatting and marks; one or more inputs' marks and exactly one output's, each a child of its
   * line.
   *
   * @param dom The element the frame hands the PCI.
   * @returns The markup read.
   * @throws {AlphaPciRefusedError} When it is anything else.
   */
  const markupOf = (dom: HTMLElement): Markup => {
    const loose = [...dom.childNodes].some(
      (node) => node.nodeType === node.TEXT_NODE && (node.textContent ?? "").trim() !== "",
    );
    const lines = [...dom.children];

    if (
      loose ||
      lines.length === 0 ||
      lines.some((line) => line.localName !== "p" || line.namespaceURI !== htmlNamespace)
    ) {
      return refuse(
        "its markup is not lines; it holds one or more p elements, the calculator's lines, and nothing else.",
      );
    }

    const inLines = lines.flatMap((line) => [...line.children]);
    const stray = inLines.find(
      (element) =>
        !(element.localName === "math" && isMath(element)) &&
        !(element.localName === "span" && element.namespaceURI === htmlNamespace) &&
        !isInline(element),
    );

    if (stray !== undefined) {
      return refuse(
        `a line of its markup holds a ${stray.localName}; a line holds text, math, ${[...inline].join(", ")} and the calculator's marks alone.`,
      );
    }

    const marks = inLines.filter((element) => element.localName === "span");
    const unknown = marks.find((mark) => {
      const named = mark.getAttribute("class");

      return named !== markClass.input && named !== markClass.output;
    });

    if (unknown !== undefined) {
      return refuse(
        `a span of its markup is no mark; a mark is class="${markClass.input}" or class="${markClass.output}".`,
      );
    }

    const outputs = marks.filter((mark) => mark.getAttribute("class") === markClass.output);
    const [output, ...more] = outputs;

    if (
      output === undefined ||
      more.length > 0 ||
      output.childNodes.length > 0 ||
      output.attributes.length !== 1
    ) {
      return refuse(
        `its markup marks ${String(outputs.length)} outputs; it marks exactly one, an empty span whose only attribute is class="${markClass.output}".`,
      );
    }

    return {
      inputs: marks
        .filter((mark) => mark.getAttribute("class") === markClass.input)
        .map((mark) => ({ input: inputOf(mark), mark })),
      lines,
      output,
    };
  };

  /**
   * Say an error to the learner: what is wrong, and what to do.
   *
   * @param error The error.
   * @param labelOf Each input's label, by its variable.
   * @param textOf Each input's text, by its variable.
   * @returns The sentence.
   */
  const sayError = (
    error: CalculatorError,
    labelOf: (variable: string) => string,
    textOf: (variable: string) => string,
  ): string => {
    switch (error.kind) {
      case "division-by-zero":
        return "That divides by zero. Change a value.";
      case "negative-square-root":
        return "That takes the square root of a negative number. Change a value.";
      case "not-a-number":
        return `${labelOf(error.variable)}: "${textOf(error.variable)}" is not a number. Type digits, one point and a minus sign, like -2.5 or 6.02e23.`;
      case "overflow":
        return "That number is too large to show. Use smaller values.";
      case "unknown-element":
        return `${labelOf(error.variable)}: "${textOf(error.variable)}" is not an element symbol here. Type a symbol like Fe or O.`;
      case "duplicate-element":
        return `${error.symbol} is entered twice. Enter each element once.`;
      case "half-filled":
        return "Fill in both the element and its percent of the last pair, or leave both empty.";
      case "percent-not-positive":
        return `${labelOf(error.variable)}: each percent is more than 0.`;
      case "percents-do-not-sum":
        return `The percents add up to ${error.sum}, not 100. Check them.`;
      case "no-whole-number-ratio":
        return "These percents give no simple whole-number ratio. Check them.";
    }
  };

  /**
   * Write a response's text as the learner sees it: a minus sign, and `d.ddd × 10ⁿ` for `d.ddden`.
   *
   * @param text The response's text.
   * @returns It shown.
   */
  const shownOf = (text: string): string => {
    const [mantissa = "", exponent] = text.split("e");
    const signed = mantissa.startsWith("-") ? `−${mantissa.slice(1)}` : mantissa;

    return exponent === undefined
      ? signed
      : `${signed} × 10${Array.from(exponent, (character) => superscripts[character] ?? "").join("")}`;
  };

  /**
   * Read the inputs' texts from the state the PCI is handed, the JSON text `getState` gives: an
   * object whose one member `inputs` holds a text of at most 40 characters on one line for exactly
   * each input's variable. No state is none.
   *
   * @param state The state, as the host hands it.
   * @param variables The inputs' variables.
   * @returns The texts by variable, `undefined` for no state.
   * @throws {AlphaPciRefusedError} When it is a state the PCI could not have written.
   */
  const textsOfState = (
    state: unknown,
    variables: readonly string[],
  ): Readonly<Record<string, string>> | undefined => {
    if (state === undefined || state === null || state === "") {
      return undefined;
    }

    const read: unknown = typeof state === "string" ? JSON.parse(state) : state;
    const inputs: unknown =
      typeof read === "object" &&
      read !== null &&
      Object.keys(read).join() === "inputs" &&
      "inputs" in read
        ? read.inputs
        : undefined;
    const entries = typeof inputs === "object" && inputs !== null ? Object.entries(inputs) : [];
    const fits =
      typeof inputs === "object" &&
      inputs !== null &&
      entries.length === variables.length &&
      entries.every(
        ([variable, text]) =>
          variables.includes(variable) &&
          typeof text === "string" &&
          text.length <= 40 &&
          !text.includes("\n"),
      );

    return fits
      ? Object.fromEntries(entries.map(([variable, text]) => [variable, String(text)]))
      : refuse(
          "the state it was handed is none the PCI writes; hand it the state its getState gave.",
        );
  };

  /**
   * The response the PCI is bound to: none, NULL, or a text.
   */
  type Bound =
    | { readonly kind: "none" }
    | { readonly kind: "null" }
    | { readonly kind: "text"; readonly text: string };

  /**
   * Read the response the PCI is bound to: its text, NULL, or none.
   *
   * @param bound The bound value, the Appendix C JSON of the response, `undefined` for none.
   * @returns What it is bound to.
   * @throws {AlphaPciRefusedError} When it is not a single string's JSON.
   */
  const boundOf = (bound: unknown): Bound => {
    if (bound === undefined) {
      return { kind: "none" };
    }

    const base: unknown =
      typeof bound === "object" && bound !== null && "base" in bound ? bound.base : undefined;

    if (base === null) {
      return { kind: "null" };
    }

    const text: unknown = typeof base === "object" && "string" in base ? base.string : undefined;

    return typeof text === "string"
      ? { kind: "text", text }
      : refuse(
          "the response it is bound to is not a single string's value; bind it to {base: {string: …}} or {base: null}.",
        );
  };

  /**
   * Style the calculator: its lines, its boxes and its result, and its said region out of sight.
   *
   * @param document The frame's document.
   */
  const style = (document: Document): void => {
    const sheet = document.createElement("style");
    const part = (name: string): string => `[data-calc="${name}"]`;

    sheet.textContent = [
      `${part("whole")}{display:flex;flex-direction:column;align-items:flex-start;gap:12px;font-family:system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif;color:${look.ink};color-scheme:light;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent}`,
      `${part("whole")}>p{margin:0;font-size:${String(look.line)}px;line-height:1.3;display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px}`,
      `${part("whole")}>p math{font-size:1em;math-style:normal}`,
      `${part("box")}{box-sizing:border-box;height:${String(look.box.height)}px;width:${String(look.box.width)}px;padding:0 10px;border:${String(look.stroke)}px solid ${look.outline};border-radius:${String(look.radius)}px;background:#fff;color:${look.ink};font:inherit;font-variant-numeric:tabular-nums;user-select:text;-webkit-user-select:text}`,
      `${part("box")}:focus-visible{outline:3px dashed #555;outline-offset:3px}`,
      `${part("box")}:disabled{background:#f3f3f3}`,
      `${part("result")}{display:inline-flex;align-items:center;min-width:${String(look.box.width)}px;min-height:${String(look.box.height)}px;padding:0 10px;box-sizing:border-box;border:${String(look.stroke)}px solid ${look.result};border-radius:${String(look.radius)}px;background:#f0f7f2;font-weight:600;font-variant-numeric:tabular-nums;user-select:text;-webkit-user-select:text}`,
      `${part("message")}{margin:0;font-size:16px;min-height:1.3em}`,
      `${part("message")}[data-error]{color:${look.error}}`,
      `${part("said")}{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}`,
    ].join("\n");
    document.head.append(sheet);
  };

  /**
   * Render the PCI into its `dom`: the markup's lines with a box at each input's mark and the
   * result at the output's, what it comes back with filled in, and the host told it is ready.
   *
   * @param dom The element the frame hands it, holding the markup.
   * @param configuration The configuration: the properties, the response identifier, the status,
   *   the bound response and `onready`.
   * @param state The state to restore, `undefined` (or `null`) for none.
   * @returns The PCI object.
   * @throws {AlphaPciRefusedError} When the configuration does not fit the PCI.
   */
  const getInstance = (
    dom: HTMLElement,
    configuration: CalculatorFrameConfiguration,
    state: unknown,
  ): CalculatorInstance => {
    const { responseIdentifier } = configuration;
    const properties = propertiesOf(configuration.properties);
    const markup = markupOf(dom);
    const read = calculatorOf({
      expression: properties.expression,
      inputs: markup.inputs.map(({ input }) => input),
      output: properties.output,
      sigFigs: "sigFigs" in properties ? properties.sigFigs : undefined,
    });

    if (read.kind === "refused") {
      return refuse(read.reason);
    }

    const { calculator } = read;
    const document = dom.ownerDocument;
    const variables = calculator.inputs.map(({ variable }) => variable);
    const saved = textsOfState(state, variables);
    const bound = boundOf(configuration.boundTo[responseIdentifier]);

    if (bound.kind === "text" && !isCalculatorResponse(calculator, bound.text)) {
      return refuse(
        `the response it is bound to, "${bound.text}", is none the calculator writes; bind it to a response the calculator gave.`,
      );
    }
    const texts = new Map<string, string>(
      variables.map((variable) => [variable, saved?.[variable] ?? ""]),
    );
    let completed = configuration.status !== "interacting";
    let calculated: Calculated = calculate(calculator, Object.fromEntries(texts));
    const given = calculated.kind === "result" ? calculated.response : undefined;
    /**
     * The bound value its inputs do not give, shown with the inputs empty until the learner types:
     * a host that kept the response and not the state; none where the inputs give it.
     */
    let held: Bound =
      bound.kind === "none" ||
      (bound.kind === "null" && given === undefined) ||
      (bound.kind === "text" && bound.text === given)
        ? { kind: "none" }
        : bound;

    if (held.kind !== "none" && saved !== undefined) {
      for (const variable of variables) {
        texts.set(variable, "");
      }

      calculated = calculate(calculator, Object.fromEntries(texts));
    }

    const labels = new Map(
      markup.inputs.map(({ input, mark }) => [
        input.variable,
        Array.from(mark.parentElement?.textContent ?? input.variable, (character) =>
          character.trim() === "" ? " " : character,
        )
          .join("")
          .split(" ")
          .filter((word) => word !== "")
          .join(" "),
      ]),
    );
    const labelOf = (variable: string): string => labels.get(variable) ?? variable;
    const textOf = (variable: string): string => texts.get(variable) ?? "";
    const boxes = markup.inputs.map(({ input, mark }) => {
      const box = document.createElement("input");

      box.type = "text";
      box.dataset["calc"] = "box";
      box.dataset["variable"] = input.variable;
      box.inputMode = input.kind === "number" ? "decimal" : "text";
      box.autocomplete = "off";
      box.spellcheck = false;
      box.maxLength = 40;
      box.setAttribute("autocapitalize", "off");
      box.setAttribute("aria-label", labelOf(input.variable));
      box.value = textOf(input.variable);
      box.disabled = completed;
      mark.replaceWith(box);

      return box;
    });
    const result = document.createElement("output");
    const message = document.createElement("p");
    const said = document.createElement("div");
    const whole = document.createElement("div");

    /**
     * Give the response: the result's text, NULL for none.
     *
     * @returns The Appendix C JSON.
     */
    const getResponse = (): CalculatorResponse =>
      held.kind === "text"
        ? { base: { string: held.text } }
        : held.kind === "null" || calculated.kind !== "result"
          ? { base: null }
          : { base: { string: calculated.response } };

    /**
     * Give the state: each input's text, by its variable, in the screen's order.
     *
     * @returns The state.
     */
    const getState = (): string =>
      JSON.stringify({
        inputs: Object.fromEntries(variables.map((variable) => [variable, textOf(variable)])),
      });

    const instance: CalculatorInstance = {
      getResponse,
      getState,
      oncompleted: () => {
        completed = true;

        for (const box of boxes) {
          box.disabled = true;
        }
      },
    };

    /**
     * Show what the calculator calculated: the result, or a dash; and the line that says what is
     * missing or wrong, which the status region says too.
     */
    const show = (): void => {
      const shown =
        held.kind === "text"
          ? calculator.kind === "number"
            ? shownOf(held.text)
            : held.text
          : held.kind === "null" || calculated.kind !== "result"
            ? "—"
            : calculated.shown;
      const sentence =
        held.kind !== "none" || calculated.kind === "result"
          ? ""
          : calculated.kind === "incomplete"
            ? "Enter every value to calculate."
            : sayError(calculated.error, labelOf, textOf);

      result.textContent = shown;
      message.textContent = sentence;
      message.toggleAttribute("data-error", calculated.kind === "error" && held.kind === "none");
      said.textContent = sentence === "" ? `Result: ${shown}` : sentence;
    };

    for (const box of boxes) {
      box.addEventListener("input", () => {
        if (completed) {
          return;
        }

        const line = box.value.split("\n").join("").split("\r").join("").slice(0, 40);

        if (line !== box.value) {
          box.value = line;
        }

        texts.set(box.dataset["variable"] ?? "", line);
        held = { kind: "none" };
        calculated = calculate(calculator, Object.fromEntries(texts));
        show();
        dom.dispatchEvent(
          new CustomEvent("qti-interaction-changed", {
            bubbles: true,
            detail: { interaction: instance, responseIdentifier, value: getResponse() },
          }),
        );
      });
    }

    result.dataset["calc"] = "result";
    markup.output.replaceWith(result);
    message.dataset["calc"] = "message";
    said.dataset["calc"] = "said";
    said.setAttribute("role", "status");
    whole.dataset["calc"] = "whole";
    for (const line of markup.lines) {
      whole.append(line);
    }

    whole.append(message, said);
    style(document);
    dom.replaceChildren(whole);
    show();
    configuration.onready(instance, getState());

    return instance;
  };

  qtiCustomInteractionContext.register({ getInstance, typeIdentifier });
});
