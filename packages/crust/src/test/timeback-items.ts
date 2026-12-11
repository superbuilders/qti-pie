/**
 * Test support: QTI 3.0 assessment items in the shape of TimeBack's, drawn from a seed, as bytes.
 *
 * TimeBack's items, the bulk of what crust reads and writes, are pretty-printed QTI 3.0 items of
 * about 5 to 7 KB: a root declaring the QTI namespace and `xsi`, response and outcome
 * declarations, an item body of paragraphs and a choice interaction with inline feedback, standard
 * response processing, and modal feedback with inline styles. Their text is ASCII but for a few
 * characters a line (an apostrophe, a dash, a multiplication sign), with a few predefined
 * references. Each item drawn here has that shape and those proportions, and every one differs,
 * so no measurement reads one cached string.
 *
 * @module
 */

/**
 * Words the items' sentences are drawn from, a few of them non-ASCII as TimeBack's text has.
 */
const words = [
  "energy",
  "electron",
  "atom",
  "level",
  "the",
  "allowed",
  "fixed",
  "gaps",
  "between",
  "quantized",
  "forbidden",
  "certain",
  "student’s",
  "3 × 4",
  "rock & roll",
  "a < b",
  "naïve",
  "—",
  "spaced",
  "equally",
] as const;

/**
 * Draw the next value of a 32-bit xorshift generator.
 *
 * @param state - The generator's state, advanced in place.
 * @returns A value from 0 below 2^32.
 */
const next = (state: { value: number }): number => {
  let x = state.value;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  state.value = x >>> 0;

  return state.value;
};

/**
 * Draw a sentence of `count` words, escaped as XML content.
 *
 * @param state - The generator's state.
 * @param count - How many words.
 * @returns The sentence's markup.
 */
const sentence = (state: { value: number }, count: number): string =>
  Array.from({ length: count }, () => words[next(state) % words.length] ?? "")
    .join(" ")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;");

/**
 * Draw one item's text.
 *
 * @param state - The generator's state.
 * @param index - The item's number, in its identifier.
 * @returns The item's XML text.
 */
const itemText = (state: { value: number }, index: number): string => {
  const choices = ["a", "b", "c", "d", "e"].slice(0, 3 + (next(state) % 3));
  const correct = choices[next(state) % choices.length] ?? "a";
  const choiceMarkup = choices
    .map(
      (choice) =>
        `      <qti-simple-choice identifier="${choice}">${sentence(state, 14)}.${
          choice === correct
            ? ""
            : `\n        <qti-feedback-inline outcome-identifier="FEEDBACK-INLINE" identifier="${choice}" show-hide="show">${sentence(state, 12)}.</qti-feedback-inline>\n      `
        }</qti-simple-choice>`,
    )
    .join("\n");
  const feedback = (identifier: string, colour: string) =>
    `  <qti-modal-feedback outcome-identifier="FEEDBACK" identifier="${identifier}" show-hide="show">\n    <qti-content-body><div style="background:${colour};border-left:4px solid #4caf50;padding:12px 16px;border-radius:0 8px 8px 0;"><p><strong>${identifier}.</strong> ${sentence(state, 24)}.</p></div></qti-content-body>\n  </qti-modal-feedback>`;
  const outcome = (identifier: string, value: string) =>
    `<qti-set-outcome-value identifier="${identifier}"><qti-base-value base-type="${identifier === "SCORE" ? "float" : "identifier"}">${value}</qti-base-value></qti-set-outcome-value>`;

  return `<qti-assessment-item
  xmlns="http://www.imsglobal.org/xsd/imsqtiasi_v3p0"
  xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
  xsi:schemaLocation="http://www.imsglobal.org/xsd/imsqtiasi_v3p0 https://purl.imsglobal.org/spec/qti/v3p0/schema/xsd/imsqti_itemv3p0p1_v1p0.xsd"
  identifier="item-${index}-${next(state).toString(16)}"
  title="${sentence(state, 3)}"
  adaptive="false"
  time-dependent="false"
  xml:lang="en-US">
  <qti-response-declaration identifier="RESPONSE" cardinality="single" base-type="identifier"><qti-correct-response><qti-value>${correct}</qti-value></qti-correct-response></qti-response-declaration>
  <qti-outcome-declaration identifier="SCORE" cardinality="single" base-type="float"><qti-default-value><qti-value>0.0</qti-value></qti-default-value></qti-outcome-declaration>
  <qti-outcome-declaration identifier="FEEDBACK" cardinality="single" base-type="identifier"/>
  <qti-outcome-declaration identifier="FEEDBACK-INLINE" cardinality="single" base-type="identifier"/>
  <qti-item-body>
    <div><p>${sentence(state, 30)}?</p><p>${sentence(state, 20)}.</p></div>
    <qti-choice-interaction response-identifier="RESPONSE" max-choices="1" shuffle="true">
      <qti-prompt>${sentence(state, 10)}</qti-prompt>
${choiceMarkup}
    </qti-choice-interaction>
  </qti-item-body>
  <qti-response-processing>
    <qti-response-condition>
      <qti-response-if>
        <qti-match><qti-variable identifier="RESPONSE"/><qti-correct identifier="RESPONSE"/></qti-match>
        ${outcome("FEEDBACK", "CORRECT")}
        ${outcome("SCORE", "1.0")}
      </qti-response-if>
      <qti-response-else>
        ${outcome("FEEDBACK", "INCORRECT")}
        ${outcome("SCORE", "0.0")}
      </qti-response-else>
    </qti-response-condition>
  </qti-response-processing>
${feedback("CORRECT", "#e8f5e9")}
${feedback("INCORRECT", "#ffebee")}
</qti-assessment-item>`;
};

/**
 * Draw `count` TimeBack-shaped items from `seed`, each as its UTF-8 bytes.
 *
 * @param count - How many items.
 * @param seed - The generator's seed, not 0.
 * @returns The items' bytes, in the order drawn.
 */
export const timeBackItems = (count: number, seed: number): readonly Uint8Array[] => {
  const state = { value: seed >>> 0 };
  const encoder = new TextEncoder();

  return Array.from({ length: count }, (_, index) => encoder.encode(itemText(state, index)));
};
