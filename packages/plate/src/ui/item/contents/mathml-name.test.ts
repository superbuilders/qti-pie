/**
 * A drawn formula's `math` element as plate's server shell writes it (`content` in
 * `#plate/ui/item/contents/mathml.tsx`) carries no `aria-label`, and keeps its author's `alttext`
 * as written: a label overrides what a MathML-aware screen reader generates from the formula, its
 * speech and its Nemeth or UEB braille, and every browser of plate's floor renders MathML Core
 * natively, while assistive technology that reads no MathML takes `alttext` from the `math`
 * itself.
 *
 * Chrome reads no MathML into a name it computes from content, `alttext` included, so every part
 * whose name comes from content holding a formula carries the formula's reading itself: an option,
 * an Inline Choice's choice, a chip and a target, a group its prompt names, an author's
 * `aria-labelledby` referent (an element with an `id`, whose own `aria-label` Chrome reads first),
 * and a catalog's glossary term, which its disclosure's summary names. Each, for content
 * that is a formula alone, takes a name that is the formula's reading (`formulaText`), never empty.
 *
 * The property is checked on formulas a seeded generator draws: a `math` with an `alttext` of words
 * and characters a writer escapes, or none, over a row of tokens. The kills: a writer that sets the
 * formula's reading back on the `math` as its `aria-label`, the writing plate had before; and a
 * part named from its content with its formulas unread, as Chrome would name it, which is empty.
 *
 * @module
 */
import { assert, describe, it } from "@effect/vitest";
import { regex } from "arkregex";
import { Option, Predicate, Result } from "effect";
import { renderToStaticMarkup } from "react-dom/server";
import type { MathChild, MathNode } from "#plate/content/mathml.ts";
import { parseInstance } from "#plate/instance.ts";
import type { RedactedLevel, RedactedNode } from "#plate/model/item.ts";
import { noSlots, noSpoken, referentProps, termProps } from "#plate/ui/item/content.tsx";
import type { ContentWalk } from "#plate/ui/item/content.tsx";
import { chipName, choiceText, formulaText, shownText } from "#plate/content/text.ts";
import { optionName } from "#plate/interactions/option-names.ts";
import { content } from "#plate/ui/item/contents/mathml.tsx";
import { authorsNameOf, promptAt } from "#plate/ui/item/interactions/labels.ts";
import { packagePathOf } from "#plate/test/fixtures.ts";

/**
 * A formula of the suite: the `math` element's tree, as the redacted body holds it.
 */
type Formula = MathNode<RedactedLevel>;

/**
 * A way to write a formula's markup: plate's, or the kill's.
 */
type Writer = (formula: Formula) => string;

/**
 * The instance every formula's item is rendered under.
 */
const formulaInstance = Result.getOrThrow(parseInstance("formula"));

/**
 * The walk a body's formula stands in: drawn, its item's instance and location, no slots and
 * nothing read aloud.
 */
const body: ContentWalk = {
  key: "formula",
  nodes: () => [],
  walk: {
    addressing: {
      assets: new Map(),
      document: packagePathOf("items/formula.xml"),
      instance: formulaInstance,
      writing: "original",
    },
    credit: Option.none(),
    fileAddress: (href) => href,
    formulas: "drawn",
    headingOffset: 0,
    locale: "en",
    scope: { kind: "plain" },
    slots: noSlots,
    spoken: noSpoken,
    standing: "flow",
  },
};

/**
 * Plate's writer of a body's formula.
 *
 * @param formula The formula.
 * @returns The markup the server shell writes.
 */
const plates: Writer = (formula) =>
  renderToStaticMarkup(content({ element: "math", kind: "content", payload: formula }, body));

/**
 * The value of the formula's `alttext`, where it writes one.
 *
 * @param formula The formula.
 * @returns The value, or none.
 */
const alttextOf = (formula: Formula): Option.Option<string> =>
  Option.fromUndefinedOr(formula.attributes.find(({ name }) => name === "alttext")?.value);

/**
 * A character escaped as an attribute's value is written in markup.
 *
 * @param text The text.
 * @returns It, escaped.
 */
const escaped = (text: string): string =>
  text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");

/**
 * The kill: plate's writer with the formula's reading set back on the `math` as its `aria-label`.
 *
 * @param formula The formula.
 * @returns The markup, the label on the `math`.
 */
const labels: Writer = (formula) =>
  plates(formula).replace(
    "<math",
    `<math aria-label="${escaped(Option.getOrElse(alttextOf(formula), () => "a formula"))}"`,
  );

/**
 * The bound of the generator's deterministic draws, a prime.
 */
const modulus = 2_147_483_647;

/**
 * The generator's multiplier, a primitive root of {@link modulus}.
 */
const multiplier = 48_271;

/**
 * The readings an `alttext` draws its words from, and characters a writer escapes.
 */
const words: readonly [string, ...string[]] = [
  "three",
  "fourths",
  "x",
  "squared",
  "plus",
  "<",
  "&",
  '"',
  "equals",
];

/**
 * The tokens a formula's row draws from.
 */
const tokens: readonly [string, ...string[]] = ["mi", "mn", "mo"];

/**
 * A formula drawn from a seed: a `math` with an `alttext` of one to four words, or none for one
 * seed in four, over a row of one to three tokens.
 *
 * @param seed The seed.
 * @returns The formula.
 */
const formulaOf = (seed: number): Formula => {
  let state = seed;
  const below = (bound: number): number => {
    state = (state * multiplier) % modulus;

    return state % bound;
  };
  const alttext = Array.from(
    { length: 1 + below(4) },
    () => words[below(words.length)] ?? "x",
  ).join(" ");
  const row: readonly MathChild<RedactedNode>[] = Array.from({ length: 1 + below(3) }, () => ({
    attributes: [],
    children: [{ kind: "text", text: String(below(10)) }],
    kind: "element",
    local: tokens[below(tokens.length)] ?? "mn",
  }));

  return {
    attributes: below(4) === 0 ? [] : [{ name: "alttext", value: alttext }],
    children: [{ attributes: [], children: row, kind: "element", local: "mrow" }],
    kind: "element",
    local: "math",
  };
};

/**
 * How many formulas the property draws.
 */
const formulaCount = 200;

/**
 * The drawn formulas, each by its seed.
 */
const formulas: readonly Formula[] = Array.from({ length: formulaCount }, (_, at) =>
  formulaOf(at + 1),
);

/**
 * A `math` start tag in markup.
 */
const mathTag = regex("<math\\b[^>]*>", "u");

/**
 * The `math` start tag of a writer's markup.
 *
 * @param markup The markup.
 * @returns The tag, or none.
 */
const mathTagOf = (markup: string): Option.Option<string> =>
  Option.fromNullishOr(mathTag.exec(markup)?.[0]);

/**
 * Find the first drawn formula whose `math` a writer labels, or whose `alttext` it does not keep as
 * written.
 *
 * @param writer The writer, plate's or the kill's.
 * @returns What it wrote of that `math`, none where it kept every one.
 */
const brokenBy = (writer: Writer): Option.Option<string> =>
  Option.fromUndefinedOr(
    formulas
      .map((formula, at) => ({ at, formula, tag: mathTagOf(writer(formula)) }))
      .find(({ formula, tag }) =>
        Option.match(tag, {
          onNone: () => true,
          onSome: (written) =>
            written.includes("aria-label=") ||
            Option.match(alttextOf(formula), {
              onNone: () => written.includes("alttext="),
              onSome: (value) => !written.includes(`alttext="${escaped(value)}"`),
            }),
        }),
      ),
  ).pipe(
    Option.map(
      ({ at, tag }) => `seed ${String(at + 1)}: ${Option.getOrElse(tag, () => "no math")}`,
    ),
  );

describe("a drawn formula's math element", () => {
  it("draws formulas with an alttext and without one", () => {
    assert.deepStrictEqual(
      [true, false].map((labelled) =>
        formulas.some((formula) => Option.isSome(alttextOf(formula)) === labelled),
      ),
      [true, true],
    );
  });

  it(`carries no aria-label and keeps its alttext as written, for ${String(formulaCount)} drawn formulas`, () => {
    const broken = brokenBy(plates);

    assert.isTrue(
      Option.isNone(broken),
      Option.getOrElse(broken, () => ""),
    );
  });

  it("refuses a writer that labels the math with its reading", () => {
    assert.isTrue(
      Option.isSome(brokenBy(labels)),
      "a writer that labels the math kept every drawn formula unlabelled",
    );
  });
});

/**
 * A formula as the redacted body holds it, the content of a part.
 *
 * @param formula The formula.
 * @returns The part's content, the formula alone.
 */
const alone = (formula: Formula): readonly RedactedNode[] => [
  { element: "math", kind: "content", node: formula, path: "0" },
];

/**
 * A part's name, by the way the part computes it from content that is a formula alone.
 */
type Naming = (content: readonly RedactedNode[]) => string | undefined;

/**
 * The place of a part among its set in the suite: the first of four.
 */
const place = { count: 4, n: 1 } as const;

/**
 * The prompt-named group's name, as the shell computes it ({@link promptAt}, {@link authorsNameOf}).
 *
 * @param prompt The prompt's content.
 * @returns The group's `aria-label`, or none.
 */
const groupName: Naming = (prompt) =>
  Option.getOrUndefined(
    Option.flatMap(
      authorsNameOf(
        promptAt(Option.some(prompt), "RESPONSE", {
          content: () => "shown",
          instance: formulaInstance,
          locale: "en",
          spokenPrompt: Option.none(),
        }),
        { ariaLabel: Option.none(), ariaLabelledby: Option.none() },
        { body: [], instance: formulaInstance },
      ),
      (named) => ("aria-label" in named ? Option.some(named["aria-label"]) : Option.none()),
    ),
  );

/**
 * Each part named from its content, by the function its shell names it with.
 */
const namings = {
  "aria-labelledby referent": (part) => {
    const props = referentProps({ id: "formula-ref" }, { children: part, tag: "span" }, "en");
    const label = props["aria-label"];

    return Predicate.isString(label) ? label : undefined;
  },
  chip: (part) => chipName(part, Option.none(), place, "en"),
  "glossary term": (part) => {
    const props = referentProps(
      termProps({}, { details: "term-details", disclosure: () => null, term: "term" }),
      { children: part, tag: "span" },
      "en",
    );
    const label = props["aria-label"];

    return Predicate.isString(label) ? label : undefined;
  },
  group: groupName,
  "inline choice": (part) => choiceText(part, Option.none(), place, "en"),
  option: (part) => optionName(part, place, Option.none(), "en"),
} as const satisfies Readonly<Record<string, Naming>>;

/**
 * The kill: a part named from its content with its formulas unread, as Chrome computes a name.
 *
 * @param part The content.
 * @returns The name, the content's text outside its formulas.
 */
const unread: Naming = (part) =>
  shownText(
    part.filter((node) => !(node.kind === "content" && node.element === "math")),
    "en",
  );

/**
 * Find the first drawn formula a naming names otherwise than by its reading, alone in a part.
 *
 * @param naming The naming.
 * @returns The formula's seed, the name and the reading, none where every name is the reading.
 */
const misnamedBy = (naming: Naming): Option.Option<string> =>
  Option.fromUndefinedOr(
    formulas
      .map((formula, at) => ({ at, name: naming(alone(formula)), reading: formulaText(formula) }))
      .find(({ name, reading }) => reading === "" || name !== reading),
  ).pipe(
    Option.map(
      ({ at, name, reading }) => `seed ${String(at + 1)}: named ${String(name)}, says ${reading}`,
    ),
  );

describe("a part named from content that is a formula alone", () => {
  for (const [role, naming] of Object.entries(namings)) {
    it(`${role}: takes the formula's reading as its name, for ${String(formulaCount)} drawn formulas`, () => {
      const misnamed = misnamedBy(naming);

      assert.isTrue(
        Option.isNone(misnamed),
        Option.getOrElse(misnamed, () => ""),
      );
    });
  }

  it("refuses a part named from its content with its formulas unread", () => {
    assert.isTrue(
      Option.isSome(misnamedBy(unread)),
      "a part named with its formulas unread took every formula's reading",
    );
  });
});
