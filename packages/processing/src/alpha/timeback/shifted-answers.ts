/**
 * A recorded answer's numbers as an item whose response values the converter shifted reads them
 * (QTI-service's ruling, 2026-12-11). QTI 3.0.1's XSD gives a slider's bounds no negative value
 * (`SliderInteractionDType`'s bounds are `NonNegativeDoubleDType`); TimeBack holds sliders whose
 * range starts below 0, which the converter moves up by an exact offset, every value of the
 * response, its bounds and every literal its processing compares it with alike (`converted =
 * source + offset`, a slider of [-5, 5] becoming [0, 10] by 5). A TimeBack player posts the raw
 * value, in the source's terms, so a grading adds the offset to it, exactly, as decimal arithmetic.
 *
 * @module
 */
import { regex } from "arkregex";

/**
 * A response whose values the converter shifted: the converted item's identifier for it and the
 * offset, an `xs:decimal` text, never zero.
 */
export interface ResponseShift {
  readonly offset: string;
  readonly response: string;
}

/**
 * An `xs:decimal`'s lexical form (XML Schema 1.1 Part 2, §3.3.3): its sign, integer digits and
 * fraction digits.
 */
const decimalForm = regex("^([+-]?)([0-9]*)(?:\\.([0-9]*))?$");

/**
 * A trailing run of zeros.
 */
const trailingZeros = regex("0+$");

/**
 * A decimal text's exact value as an integer over a power of ten, or none where the text is no
 * `xs:decimal`.
 *
 * @param text - The text.
 * @returns Its digits as a signed integer and its count of fraction digits.
 */
const scaledOf = (text: string) => {
  const match = decimalForm.exec(text);
  const integer = match?.[2] ?? "";
  const fraction = match?.[3] ?? "";
  if (match === null || integer + fraction === "") {
    return;
  }
  const magnitude = BigInt(`${integer}${fraction}`);

  return { scale: fraction.length, value: match[1] === "-" ? -magnitude : magnitude };
};

/**
 * The sum of a posted value and an offset, exactly, written as an `xs:decimal` with no trailing
 * fraction zeros; a posted value that is no `xs:decimal` (a text entry's word) stands.
 *
 * @param posted - The posted value.
 * @param offset - The offset, an `xs:decimal` text.
 * @returns The shifted value.
 */
const shiftedOf = (posted: string, offset: string): string => {
  const a = scaledOf(posted.trim());
  const b = scaledOf(offset);
  if (a === undefined || b === undefined) {
    return posted;
  }
  const scale = Math.max(a.scale, b.scale);
  const sum = a.value * 10n ** BigInt(scale - a.scale) + b.value * 10n ** BigInt(scale - b.scale);
  const digits = (sum < 0n ? -sum : sum).toString().padStart(scale + 1, "0");
  const whole = digits.slice(0, digits.length - scale);
  const fraction = digits.slice(digits.length - scale).replace(trailingZeros, "");

  return `${sum < 0n ? "-" : ""}${whole}${fraction === "" ? "" : `.${fraction}`}`;
};

/**
 * A recorded answer's texts as the item with its responses shifted reads them: each posted text of
 * a shifted response that is an `xs:decimal` plus the response's offset, exactly; every other text,
 * and every other response, kept as written. Keyed by the converted item's identifiers, so it runs
 * after the responses are bound apart. The answer given is not changed: a new one is returned.
 *
 * @param shifts - The item's shifted responses.
 * @param posted - Each response's text, or texts, by identifier.
 * @returns The answer, shifted.
 */
export const shiftedAnswers = (
  shifts: readonly ResponseShift[],
  posted: Readonly<Record<string, string | readonly string[]>>,
): Readonly<Record<string, string | readonly string[]>> => {
  const offsets = new Map(shifts.map((shift) => [shift.response, shift.offset] as const));

  return shifts.length === 0
    ? posted
    : Object.fromEntries(
        Object.entries(posted).map(([response, given]) => {
          const offset = offsets.get(response);
          if (offset === undefined) {
            return [response, given];
          }

          return [
            response,
            typeof given === "string"
              ? shiftedOf(given, offset)
              : given.map((text) => shiftedOf(text, offset)),
          ];
        }),
      );
};
