/**
 * The enter-numbers PCI (`urn:fdc:alpha.school:2026:enter-numbers`) held to the assessment lead's
 * K–5 TEI list (2026-11-19, rows 4, 5 and 6) on the suite's synthetic items, one per kind
 * (`fixtures/alpha/enter-numbers/`: a fraction, a mixed number, a decimal, a quotient and its
 * remainder, a factor pair, an ordered pair), each run with plate's module file in plate's own PCI
 * frame in headless Google Chrome (`#specimen/alpha/hosted-pci.ts`). The rules are written from
 * the specification, never from the module's code:
 *
 * - EN1, the screen: the markup's lines, each keeping its read-aloud mark, a box at each mark (a
 *   fraction two stacked over a bar, a mixed number three, its whole-number box dashed), each box
 *   at least 44 px both ways and empty, a fraction's numerator chosen first, else the first box;
 *   the keypad's keys 0 to 9 and backspace, the point key on a decimal entry only.
 * - EN2, refusals at entry: a key that would leave a box no beginning of a number its kind admits
 *   changes nothing (a zero as a denominator's first digit, a second point, a digit past the box's
 *   digits); the point pressed in an empty decimal box writes `0.`, and a digit pressed in a box
 *   holding only `0` takes its place, so no box begins with a zero before a digit.
 * - EN3, the response on value: a fraction, a mixed number or a decimal is its numerator and
 *   denominator in lowest terms, so every equivalent and an improper fraction for a mixed number
 *   score as `match_correct` scores the item's key; a mixed number's whole-number box alone is that
 *   whole number, and a decimal's point with no digit after it adds nothing (xs:decimal's `3.`);
 *   boxes are their integers in order (a factor pair's declaration is `multiple`, so either order
 *   scores); a swap of ordered boxes does not.
 * - EN4, NULL: untouched, one box of two, or emptied again, the response is NULL and scores 0; the
 *   last change relayed is the response completed with.
 * - EN5, coming back: bound to a value the boxes show it (a mixed entry's whole number in its
 *   whole-number box alone); with a state writing the same value, the state's spelling; with a
 *   state writing another, the bound value.
 * - EN6, refusals: an item whose properties or markup the PCI cannot read fails to run.
 * - EN7, the keyboard: a box is a tab stop, digits type, `/` moves from a numerator to its
 *   denominator, Backspace deletes.
 * - EN8, review: a PCI not interacting takes no key and no tap.
 * - EN9, every answer comes back: each value an entry of few digits can write, bound again while
 *   answering or in review, is shown as boxes writing that value and given back unchanged (a host
 *   that keeps only the response rebinds every answer the PCI gave).
 * - EN10, the property contract: on every property set the module's record in
 *   `@qti-pie/plate/alpha/pci-modules` (`enterNumbers.properties`) admits and the entry's rule
 *   accepts (at most 4 digits a box for a fraction or a mixed number), the PCI runs, on markup of
 *   its kind's marks; a property outside the record is refused naming it and every name the record
 *   holds; a property left out is refused naming it; and a value just outside its property's
 *   grammar is refused (`#specimen/alpha/pci-contract.ts`).
 * - EN11, what a host and a screen reader are told (QTI 3.0.1 Impl 3.7.19): the state is an opaque
 *   text that restores the boxes it was taken from; the change event bubbles and is cancelable; no
 *   box is read-only, and the chosen one alone is current; each key's effect is said as the box's
 *   name and its text; and the keys are drawn in Inter at 400, as AlphaTest's own keypad for a
 *   typed number.
 *
 * @module
 */
import { assert, layer } from "@effect/vitest";
import { noCoverage } from "@bjornpagen/testing/features";
import { exhaust } from "@bjornpagen/testing/explore";
import { searched } from "@bjornpagen/testing/vitest";
import { Context, Effect, Layer, Option } from "effect";
import { enterNumbers } from "@qti-pie/plate/alpha/pci-modules";
import { caseName, contractOf, judge } from "#specimen/alpha/pci-contract.ts";
import { anchoredAt, meantFor } from "#specimen/alpha/delivered.ts";
import type { Point } from "#specimen/alpha/delivered.ts";
import { chromeFrames, hostedPage } from "#specimen/alpha/hosted-pci.ts";
import type { HostedItem, HostedPage, HostedRunning, Start } from "#specimen/alpha/hosted-pci.ts";
import { reviewedAppliedStyles } from "#specimen/ui/frame-watch.ts";

/**
 * WCAG 2.2's Target Size (Enhanced), in CSS pixels.
 */
const target = 44;

/**
 * One box or key as the frame shows it.
 */
interface Control {
  readonly centre: Point;
  readonly dashed: boolean;
  readonly disabled: boolean;
  readonly height: number;
  readonly label: string;
  readonly ringed: boolean;
  readonly text: string;
  readonly visible: boolean;
  readonly width: number;
}

/**
 * What the frame shows: its boxes (`role="textbox"`) and keys (buttons) in document order, and the
 * text of each line beside the keypad, a MathML fraction read as `a/b` and the boxes left out.
 */
interface Screen {
  readonly boxes: readonly Control[];
  readonly keys: readonly Control[];
  readonly lines: readonly string[];
  readonly marks: readonly (string | null)[];
}

/**
 * Read what the frame shows, in the frame's document.
 *
 * @returns The screen.
 */
const readScreen = (): Screen => {
  const dom = document.querySelector("[data-pci-dom]");
  const controls = (selector: string): readonly Control[] =>
    [...(dom?.querySelectorAll(selector) ?? [])].map((element) => {
      const box = element.getBoundingClientRect();
      const style = getComputedStyle(element);

      return {
        centre: { x: box.x + box.width / 2, y: box.y + box.height / 2 },
        dashed: style.borderTopStyle === "dashed",
        disabled:
          element instanceof HTMLButtonElement
            ? element.disabled
            : element.getAttribute("aria-disabled") === "true",
        height: box.height,
        label: element.getAttribute("aria-label") ?? "",
        ringed: style.borderTopColor === "rgb(29, 111, 209)",
        text: element.textContent,
        visible: style.visibility !== "hidden",
        width: box.width,
      };
    });
  const keypad = dom?.querySelector('[role="group"][aria-label="Number keypad"]');
  const lines = [...(keypad?.previousElementSibling?.children ?? [])].map((line) => {
    const copy = line.cloneNode(true);

    if (!(copy instanceof Element)) {
      return "";
    }

    for (const fraction of copy.querySelectorAll("mfrac")) {
      fraction.replaceWith(
        `${fraction.children[0]?.textContent ?? ""}/${fraction.children[1]?.textContent ?? ""}`,
      );
    }

    for (const box of copy.querySelectorAll('[role="textbox"]')) {
      box.remove();
    }

    return Array.from(copy.textContent, (character) => (character.trim() === "" ? " " : character))
      .join("")
      .split(" ")
      .filter((word) => word !== "")
      .join(" ");
  });

  const marks = [...(keypad?.previousElementSibling?.children ?? [])].map((line) =>
    line instanceof HTMLElement ? (line.dataset["qtiSuppressTts"] ?? null) : null,
  );

  return {
    boxes: controls('[role="textbox"]'),
    keys: controls("button"),
    lines,
    marks,
  };
};

/**
 * The suite's items, by their fixture's name.
 */
type ItemName =
  | "decimal-sum"
  | "factor-pair"
  | "fraction-sum"
  | "mixed-product"
  | "ordered-pair"
  | "quotient-remainder";

/**
 * One synthetic item: its name, the boxes it shows, the line's text without them, whether its
 * keypad has the point key, and the box labels in order.
 */
interface Golden {
  readonly boxes: readonly string[];
  readonly lines: readonly string[];
  readonly marks: readonly (string | null)[];
  readonly name: ItemName;
  readonly point: boolean;
}

/**
 * The suite's items, from their fixtures.
 */
const goldens: readonly Golden[] = [
  {
    boxes: ["numerator", "denominator"],
    lines: ["2/7 + 3/7 ="],
    marks: [null],
    name: "fraction-sum",
    point: false,
  },
  {
    boxes: ["whole number", "numerator", "denominator"],
    lines: ["3 × 5/6 ="],
    marks: [null],
    name: "mixed-product",
    point: false,
  },
  {
    boxes: ["number"],
    lines: ["1.25 + 2.5 ="],
    marks: ["computer-read-aloud"],
    name: "decimal-sum",
    point: true,
  },
  {
    boxes: ["box 1 of 2", "box 2 of 2"],
    lines: ["1,234 ÷ 5 = R"],
    marks: [null],
    name: "quotient-remainder",
    point: false,
  },
  {
    boxes: ["box 1 of 2", "box 2 of 2"],
    lines: ["1 × 36", "2 × 18", "3 × 12", "×", "6 × 6"],
    marks: [null, null, null, null, null],
    name: "factor-pair",
    point: false,
  },
  {
    boxes: ["box 1 of 2", "box 2 of 2"],
    lines: ["(, )"],
    marks: [null],
    name: "ordered-pair",
    point: false,
  },
];

/**
 * A child's entry: each box's keys, in box order, typed on the keypad after a tap on the box; and
 * the response the specification gives it, `null` for NULL.
 */
interface Scripted {
  readonly entry: readonly string[];
  readonly response: readonly number[] | null;
  readonly why: string;
}

/**
 * The golden entries of each item, the response each must give derived from the specification:
 * a value in lowest terms, boxes in order, NULL for an entry missing a box it needs (a mixed
 * number's whole-number box alone is its whole number, a decimal's bare point adds nothing).
 */
const scripts: Readonly<Record<ItemName, readonly Scripted[]>> = {
  "decimal-sum": [
    { entry: ["3.75"], response: [15, 4], why: "the key" },
    { entry: ["3.750"], response: [15, 4], why: "a trailing zero, the same value" },
    { entry: ["3.57"], response: [357, 100], why: "another decimal" },
    { entry: ["4"], response: [4, 1], why: "a whole number" },
    { entry: ["3."], response: [3, 1], why: "a point with no digit after it, the whole number" },
    { entry: [".5"], response: [1, 2], why: "a point first, the zero before it written" },
    { entry: [""], response: null, why: "blank" },
  ],
  "factor-pair": [
    { entry: ["4", "9"], response: [4, 9], why: "the key" },
    { entry: ["9", "4"], response: [9, 4], why: "the key in the other order" },
    { entry: ["4", ""], response: null, why: "one box" },
    { entry: ["3", "12"], response: [3, 12], why: "a pair already shown" },
  ],
  "fraction-sum": [
    { entry: ["5", "7"], response: [5, 7], why: "the key" },
    { entry: ["10", "14"], response: [5, 7], why: "an equivalent" },
    { entry: ["15", "21"], response: [5, 7], why: "another equivalent" },
    { entry: ["5", "14"], response: [5, 14], why: "the numerator alone right" },
    { entry: ["7", "5"], response: [7, 5], why: "the boxes swapped" },
    { entry: ["5", ""], response: null, why: "one box" },
    { entry: ["", "7"], response: null, why: "the other box" },
    { entry: ["", ""], response: null, why: "blank" },
  ],
  "mixed-product": [
    { entry: ["2", "1", "2"], response: [5, 2], why: "the key as a mixed number" },
    { entry: ["", "15", "6"], response: [5, 2], why: "the improper fraction" },
    { entry: ["", "5", "2"], response: [5, 2], why: "the improper fraction in lowest terms" },
    { entry: ["2", "3", "6"], response: [5, 2], why: "a mixed number not in lowest terms" },
    { entry: ["2", "1", "3"], response: [7, 3], why: "a wrong mixed number" },
    { entry: ["2", "", ""], response: [2, 1], why: "the whole number alone, its value" },
    { entry: ["2", "1", ""], response: null, why: "no denominator" },
    { entry: ["2", "", "2"], response: null, why: "no numerator" },
    { entry: ["", "", ""], response: null, why: "blank" },
  ],
  "ordered-pair": [
    { entry: ["3", "5"], response: [3, 5], why: "the key" },
    { entry: ["5", "3"], response: [5, 3], why: "swapped" },
    { entry: ["3", ""], response: null, why: "one box" },
  ],
  "quotient-remainder": [
    { entry: ["246", "4"], response: [246, 4], why: "the key" },
    { entry: ["246", "3"], response: [246, 3], why: "a wrong remainder" },
    { entry: ["4", "246"], response: [4, 246], why: "swapped" },
    { entry: ["246", ""], response: null, why: "no remainder" },
  ],
};

/**
 * The score `match_correct` gives a response against an item's key: 1 where they are one value
 * (an ordered list member by member, a multiple list as the same members any order), 0 otherwise,
 * NULL included.
 *
 * @param item The item.
 * @param response The response, `null` for NULL.
 * @returns The score.
 */
const scoreOf = (item: HostedItem, response: readonly number[] | null): number => {
  if (response === null || response.length !== item.correct.length) {
    return 0;
  }

  const sorted = (values: readonly number[]): readonly number[] =>
    item.cardinality === "multiple" ? values.toSorted((a, b) => a - b) : values;
  const [left, right] = [sorted(response), sorted(item.correct)];

  return left.every((value, index) => value === right[index]) ? 1 : 0;
};

/**
 * The Appendix C JSON of an ordered integer response, `{ list: null }` for NULL.
 *
 * @param values The integers, `null` for NULL.
 * @returns The JSON.
 */
const jsonOf = (values: readonly number[] | null) =>
  values === null ? { list: null } : { list: { integer: values } };

/**
 * The Appendix C JSON of a bound ordered integer response.
 *
 * @param integer The integers.
 * @returns The JSON.
 */
const bound = (integer: readonly number[]) => ({ list: { integer } });

/**
 * The value a fraction's, a mixed number's or a decimal's boxes write, as the specification
 * reads them (one box a decimal, two a fraction, three a mixed number, whose whole-number box alone
 * is its whole number): its numerator and denominator in lowest terms.
 *
 * @param texts The boxes' texts, in box order, each a number.
 * @returns `[n, d]` in lowest terms.
 */
const writtenValue = (texts: readonly string[]): readonly number[] => {
  const [first = "", second = "", third = ""] = texts;
  const places = first.includes(".") ? first.length - first.indexOf(".") - 1 : 0;
  const read = {
    1: [Number(first.replace(".", "")), 10 ** places],
    2: [Number(first), Number(second)],
    3:
      second === "" && third === ""
        ? [Number(first), 1]
        : [Number(first === "" ? "0" : first) * Number(third) + Number(second), Number(third)],
  }[texts.length] ?? [0, 1];
  const [numerator = 0, denominator = 1] = read;
  const common = (left: number, right: number): number =>
    right === 0 ? left : common(right, left % right);
  const divisor = common(numerator, denominator);

  return [numerator / divisor, denominator / divisor];
};

/**
 * The module's property contract, drawn from its record, with the entry's rule: at most 4 digits a
 * box for a fraction or a mixed number.
 */
const propertyContract = contractOf(
  enterNumbers,
  (properties) =>
    properties["entry"] === "whole" ||
    properties["entry"] === "decimal" ||
    Number(properties["digits"]) <= 4,
);

/**
 * The page the rules drive, held for the whole file.
 */
class Hosted extends Context.Service<Hosted, HostedPage>()(
  "specimen/alpha/enter-numbers.test/Hosted",
) {}

/**
 * Open {@link Hosted}, closed when the file ends.
 */
const HostedLayer = Layer.effect(Hosted, Effect.orDie(hostedPage(enterNumbers)));

/**
 * How a case starts a frame: the response it is bound to and the state it restores, each absent
 * for none, and the status, `interacting` where absent.
 */
interface Given {
  readonly boundTo?: unknown;
  readonly state?: unknown;
  readonly status?: Start["status"];
}

/**
 * The start a case gives ({@link Given}).
 *
 * @param given The case's start.
 * @returns The start.
 */
const startOf = (given: Given): Omit<Start, "layout"> => ({
  boundTo: Option.fromUndefinedOr(given.boundTo),
  state: Option.fromUndefinedOr(given.state),
  status: given.status ?? "interacting",
});

/**
 * Start a fresh frame for an item and require it ready.
 *
 * @param page The page.
 * @param item The item.
 * @param given The response it is bound to, the state it restores and the status.
 * @returns The frame, running.
 */
const started = Effect.fnUntraced(function* started(
  page: HostedPage,
  item: HostedItem,
  given: Given,
) {
  const ready = yield* Effect.orDie(page.start(item, startOf(given)));

  if (ready.kind === "failed") {
    return assert.fail(`the PCI runs: ${JSON.stringify(ready.failure)}`);
  }

  return ready.running;
});

/**
 * Type an entry as a child does: for each box, tap it, then tap its keys on the keypad.
 *
 * @param page The page.
 * @param entry Each box's keys, in box order.
 * @returns Once typed.
 */
const typed = Effect.fnUntraced(function* typed(page: HostedRunning, entry: readonly string[]) {
  for (const [index, keys] of entry.entries()) {
    const screen = yield* Effect.orDie(page.read(readScreen));

    assert.isDefined(screen.boxes[index], `box ${String(index)} is on screen`);
    yield* Effect.orDie(page.tap([boxTarget(index)]));

    for (const key of keys.split("")) {
      const button = screen.keys.findIndex((each) => each.label === key);

      assert.notStrictEqual(button, -1, `the keypad has the key ${key}`);
      yield* Effect.orDie(page.tap([keyTarget(button)]));
    }
  }
});

/**
 * A tap on a box, by its place among the boxes, at its centre.
 *
 * @param at The box's place.
 * @returns The target.
 */
const boxTarget = (at: number) => ({
  anchor: anchoredAt(0.5, 0.5, 0, 0),
  meant: meantFor('[data-pci-dom] [role="textbox"]', at),
});

/**
 * A tap on a key of the keypad, by its place among the frame's buttons, at its centre.
 *
 * @param at The key's place.
 * @returns The target.
 */
const keyTarget = (at: number) => ({
  anchor: anchoredAt(0.5, 0.5, 0, 0),
  meant: meantFor("[data-pci-dom] button", at),
});

/**
 * Complete the frame and give the response it completed with and the last change it relayed.
 *
 * @param page The page.
 * @returns The completed response and the last relayed value.
 */
const finished = Effect.fnUntraced(function* finished(page: HostedRunning) {
  const completed = yield* Effect.orDie(page.complete);
  const messages = yield* Effect.orDie(page.messages);
  const changes = messages.filter((message) => message.kind === "changed");

  return { last: changes.at(-1)?.value, response: completed.response, state: completed.state };
});

/**
 * The boxes' texts on screen.
 *
 * @param page The page.
 * @returns The texts, in box order.
 */
const boxTexts = (page: HostedRunning) =>
  Effect.map(Effect.orDie(page.read(readScreen)), (screen) => screen.boxes.map((box) => box.text));

/**
 * An item with its properties changed, each set or removed where `undefined`.
 *
 * @param item The item.
 * @param changes The properties.
 * @returns The changed item.
 */
const withProperties = (
  item: HostedItem,
  changes: Readonly<Record<string, string | undefined>>,
): HostedItem => ({
  ...item,
  properties: Object.fromEntries(
    Object.entries({ ...item.properties, ...changes }).filter(
      (entry): entry is [string, string] => entry[1] !== undefined,
    ),
  ),
});

/**
 * Each block of the module no case of this suite runs, reviewed, so a block newly unrun fails and
 * one a case comes to run fails until it is taken out: none was reached by a test QPIE-TESTCULL
 * (97d0637e) deleted, and no case of the suite reaches it.
 */
const reviewedUnrun: readonly string[] = [
  's                   )         =>\n    names.length < 2\n       ⟨? names.join("")⟩',
  'e) => node.nodeType === node.TEXT_NODE && (node.textContent  ⟨?? ""⟩',
  `s") !== markClass,\n    );\n\n    if (malformed !== undefined)  ⟨{\n      return refuse(\n        \`a span of its markup is not the entry's mark; a mark is an empty span whose only attribute is class="\${markClass}".\`,\n      );\n    }⟩`,
  '= (index        )          =>\n      isAdmitted(texts[index]  ⟨?? ""⟩',
  '=>\n      isAdmitted(texts[index] ?? "", plans[index]?.rule  ⟨?? "count"⟩',
  '2] === "") ||\n          isAdmitted(text, plans[index]?.rule  ⟨?? "count"⟩',
  '?.rule ?? "count", digits),\n      )\n        ? texts\n         ⟨: undefined⟩',
  "naturals) {\n      return naturals ? fits(value.map(String))  ⟨: undefined⟩",
  '= "object" && read !== null && "boxes" in read ? read.boxes  ⟨: undefined⟩',
  'f text === "string" && isBeginning(text, plans[index]?.rule  ⟨?? "count"⟩',
  '? "count", digits),\n      )\n      ? boxes.map(String)\n       ⟨: refuse(\n          "the state it was handed names no text its boxes could hold; hand it the state its getState gave.",\n        )⟩',
  'isSafeInteger(member))) {\n      return members.length === 0  ⟨? { kind: "null" }⟩',
  "=>\n    left === undefined || right === undefined\n       ⟨? left === right⟩",
  'ans, digits),\n          bound.kind === "list" ? bound.value  ⟨: undefined⟩',
  'f boxes.entries()) {\n        box.textContent = texts[index]  ⟨?? ""⟩',
  'onst { chosen } = phase;\n      const before = texts[chosen]  ⟨?? ""⟩',
  'texts[chosen] ?? "";\n      const rule = plans[chosen]?.rule  ⟨?? "count"⟩',
  'n] = after;\n      said.textContent = `${plans[chosen]?.name  ⟨?? ""⟩',
  "{\n      if (event.altKey || event.ctrlKey || event.metaKey)  ⟨{\n        return;\n      }⟩",
  'efault();\n      });\n      key.addEventListener("mousedown",  ⟨(event) => {\n        event.preventDefault();\n      }⟩',
  'ntListener("click", () => {\n        type(key.dataset["key"]  ⟨?? ""⟩',
  '"whole" || entry === "decimal") {\n        return boxes[at]  ⟨?? document.createElement("span")⟩',
  'ute("aria-hidden", "true");\n      fraction.append(numerator  ⟨?? ""⟩',
  '");\n      fraction.append(numerator ?? "", bar, denominator  ⟨?? ""⟩',
  'mber.dataset["enter"] = "number";\n      number.append(first  ⟨?? ""⟩',
];

layer(HostedLayer)("the enter-numbers PCI", (it) => {
  for (const golden of goldens) {
    it.effect(
      `EN1: ${golden.name} shows its lines, its boxes empty at the marks, and the keypad`,
      () =>
        Effect.gen(function* screen() {
          const page = yield* Hosted;
          const item = yield* Effect.orDie((yield* Hosted).item(golden.name));

          const ready = yield* started(page, item, {});

          const shown = yield* Effect.orDie(ready.read(readScreen));

          assert.deepStrictEqual(shown.lines, golden.lines, "the lines, as the markup writes them");
          assert.deepStrictEqual(
            shown.marks,
            golden.marks,
            "each line keeps the read-aloud mark the markup gives it",
          );

          const opening = Math.max(0, golden.boxes.indexOf("numerator"));
          assert.deepStrictEqual(
            shown.boxes.map((box) => box.ringed),
            golden.boxes.map((_, at) => at === opening),
            "the box chosen first is a fraction's numerator, the boxes every answer needs, else the first",
          );
          assert.deepStrictEqual(
            shown.boxes.map((box) => box.dashed),
            golden.boxes.map((label) => label === "whole number"),
            "only a mixed number's whole-number box, which may stay empty, is dashed",
          );
          assert.deepStrictEqual(
            shown.boxes.map((box) => box.label),
            golden.boxes,
          );
          assert.isTrue(
            shown.boxes.every((box) => box.text === ""),
            "every box starts empty",
          );
          assert.isTrue(
            shown.boxes.every((box) => box.width >= target && box.height >= target),
            "every box is a 44 px target",
          );
          assert.deepStrictEqual(
            shown.keys.filter((key) => key.visible).map((key) => key.label),
            [
              "1",
              "2",
              "3",
              "4",
              "5",
              "6",
              "7",
              "8",
              "9",
              ...(golden.point ? ["."] : []),
              "0",
              "Backspace",
            ],
          );
          assert.isTrue(
            shown.keys
              .filter((key) => key.visible)
              .every((key) => key.width >= target && key.height >= target),
            "every key is a 44 px target",
          );
        }),
    );

    it.effect(
      `EN3, EN4: ${golden.name} gives the value of every golden entry, scored as match_correct scores its key`,
      () =>
        Effect.gen(function* responses() {
          const page = yield* Hosted;
          const item = yield* Effect.orDie((yield* Hosted).item(golden.name));

          for (const scripted of scripts[golden.name]) {
            const ready = yield* started(page, item, {});
            yield* typed(ready, scripted.entry);

            const { last, response } = yield* finished(ready);

            assert.deepStrictEqual(response, jsonOf(scripted.response), scripted.why);
            assert.deepStrictEqual(
              last ?? { list: null },
              jsonOf(scripted.response),
              `${scripted.why}: the last change relayed`,
            );
          }
        }),
    );
  }

  it.effect("EN3: the keys score 1 and every wrong or partial entry 0, on every item", () =>
    Effect.forEach(
      goldens,
      (golden) =>
        Effect.gen(function* keyScores() {
          const item = yield* Effect.orDie((yield* Hosted).item(golden.name));
          const right = scripts[golden.name].filter(
            (scripted) => scoreOf(item, scripted.response) === 1,
          );

          assert.isAbove(right.length, 0, `${golden.name} has an entry that scores`);
          assert.isTrue(
            scripts[golden.name]
              .filter((scripted) => scripted.response === null)
              .every((scripted) => scoreOf(item, scripted.response) === 0),
            `${golden.name}: NULL scores 0`,
          );
        }),
      { discard: true },
    ),
  );

  it.effect("EN2: a key that begins no admitted number changes nothing", () =>
    Effect.gen(function* refusals() {
      const page = yield* Hosted;
      const fraction = yield* Effect.orDie((yield* Hosted).item("fraction-sum"));
      const decimal = yield* Effect.orDie((yield* Hosted).item("decimal-sum"));

      const ready = yield* started(page, fraction, {});
      yield* typed(ready, ["05", "07"]);
      assert.deepStrictEqual(
        yield* boxTexts(ready),
        ["5", "7"],
        "a digit takes a lone zero's place; no zero first in a denominator",
      );
      yield* typed(ready, ["", "1234"]);
      assert.deepStrictEqual(yield* boxTexts(ready), ["5", "712"], "no digit past the box's three");

      const ready2 = yield* started(page, decimal, {});
      yield* typed(ready2, [".3.7.5"]);
      assert.deepStrictEqual(
        yield* boxTexts(ready2),
        ["0.375"],
        "a point first writes 0., and no second point",
      );
      const ready3 = yield* started(page, decimal, {});
      yield* typed(ready3, ["123456"]);
      assert.deepStrictEqual(yield* boxTexts(ready3), ["12345"], "no digit past five");
      yield* typed(ready3, ["."]);
      assert.deepStrictEqual(
        yield* boxTexts(ready3),
        ["12345"],
        "no point with no digit left to follow it",
      );
    }),
  );

  it.effect("EN4: an entry emptied again is NULL, and a change of mind gives the last value", () =>
    Effect.gen(function* emptied() {
      const page = yield* Hosted;
      const item = yield* Effect.orDie((yield* Hosted).item("fraction-sum"));
      const ready = yield* started(page, item, {});

      const screen = yield* Effect.orDie(ready.read(readScreen));
      const backspace = screen.keys.findIndex((key) => key.label === "Backspace");

      assert.notStrictEqual(backspace, -1, "the keypad has Backspace");
      yield* typed(ready, ["5", "7"]);
      yield* Effect.orDie(ready.tap([keyTarget(backspace)]));
      assert.deepStrictEqual(
        (yield* finished(ready)).response,
        jsonOf(null),
        "the denominator deleted",
      );

      const ready2 = yield* started(page, item, {});
      yield* typed(ready2, ["4", "7"]);
      yield* typed(ready2, [""]);
      yield* Effect.orDie(ready2.tap([keyTarget(backspace)]));
      yield* typed(ready2, ["5"]);
      assert.deepStrictEqual(
        (yield* finished(ready2)).response,
        jsonOf([5, 7]),
        "4/7 changed to 5/7",
      );
    }),
  );

  it.effect(
    "EN5: coming back, the stored response decides and a state writing it keeps its spelling",
    () =>
      Effect.gen(function* resume() {
        const page = yield* Hosted;
        const fraction = yield* Effect.orDie((yield* Hosted).item("fraction-sum"));
        const mixed = yield* Effect.orDie((yield* Hosted).item("mixed-product"));
        const decimal = yield* Effect.orDie((yield* Hosted).item("decimal-sum"));
        const pair = yield* Effect.orDie((yield* Hosted).item("quotient-remainder"));

        const ready = yield* started(page, fraction, { boundTo: bound([5, 7]) });
        assert.deepStrictEqual(yield* boxTexts(ready), ["5", "7"]);
        const ready2 = yield* started(page, fraction, {
          boundTo: bound([5, 7]),
          state: { boxes: ["10", "14"] },
        });
        assert.deepStrictEqual(
          yield* boxTexts(ready2),
          ["10", "14"],
          "the state writes the bound value",
        );
        const ready3 = yield* started(page, fraction, {
          boundTo: bound([5, 7]),
          state: { boxes: ["3", "7"] },
        });
        assert.deepStrictEqual(
          yield* boxTexts(ready3),
          ["5", "7"],
          "the state writes another value",
        );
        const ready4 = yield* started(page, fraction, { boundTo: { list: null } });
        assert.deepStrictEqual(yield* boxTexts(ready4), ["", ""]);
        const ready5 = yield* started(page, fraction, { state: { boxes: ["5", ""] } });
        assert.deepStrictEqual(
          yield* boxTexts(ready5),
          ["5", ""],
          "nothing bound: the state alone",
        );
        const ready6 = yield* started(page, mixed, { boundTo: bound([5, 2]) });
        assert.deepStrictEqual(
          yield* boxTexts(ready6),
          ["2", "1", "2"],
          "a mixed number comes back as its whole part and the rest",
        );
        const ready7 = yield* started(page, mixed, { boundTo: bound([1, 2]) });
        assert.deepStrictEqual(yield* boxTexts(ready7), ["", "1", "2"], "below 1, no whole part");
        const ready8 = yield* started(page, mixed, { boundTo: bound([3, 1]) });
        assert.deepStrictEqual(
          yield* boxTexts(ready8),
          ["3", "", ""],
          "a whole number comes back in the whole-number box alone",
        );
        const ready9 = yield* started(page, decimal, { boundTo: bound([15, 4]) });
        assert.deepStrictEqual(yield* boxTexts(ready9), ["3.75"]);
        const ready10 = yield* started(page, pair, { boundTo: bound([246, 4]) });
        assert.deepStrictEqual(yield* boxTexts(ready10), ["246", "4"]);
        assert.deepStrictEqual(
          (yield* finished(ready10)).response,
          jsonOf([246, 4]),
          "it gives back what it was bound to",
        );
      }),
  );

  it.effect("EN6: an item the PCI cannot read fails to run", () =>
    Effect.gen(function* refused() {
      const page = yield* Hosted;
      const item = yield* Effect.orDie((yield* Hosted).item("fraction-sum"));
      const pair = yield* Effect.orDie((yield* Hosted).item("quotient-remainder"));
      const cases: readonly (readonly [string, HostedItem, Given])[] = [
        ["no entry kind", withProperties(item, { entry: undefined }), {}],
        ["an unknown kind", withProperties(item, { entry: "percent" }), {}],
        ["no digits", withProperties(item, { digits: undefined }), {}],
        ["digits with a leading zero", withProperties(item, { digits: "03" }), {}],
        ["a fraction of five digits", withProperties(item, { digits: "5" }), {}],
        ["an unknown property", withProperties(item, { target: "5" }), {}],
        [
          "two marks for a fraction",
          {
            ...item,
            markup: '<p><span class="alpha-entry"></span><span class="alpha-entry"></span></p>',
          },
          {},
        ],
        [
          "one mark for whole boxes",
          { ...pair, markup: '<p><span class="alpha-entry"></span></p>' },
          {},
        ],
        [
          "a picture in the markup",
          {
            ...item,
            markup: '<p><img src="x.svg" alt="x"><span class="alpha-entry"></span></p>',
          },
          {},
        ],
        ["text outside a line", { ...item, markup: '5/7 <span class="alpha-entry"></span>' }, {}],
        ["a bound value not in lowest terms", item, { boundTo: { list: { integer: [10, 14] } } }],
        ["a bound zero denominator", item, { boundTo: { list: { integer: [5, 0] } } }],
        ["a bound single value", item, { boundTo: { base: { integer: 5 } } }],
      ];

      yield* Effect.forEach(
        cases,
        ([why, broken, start]) =>
          Effect.gen(function* refusedCase() {
            const settled = yield* Effect.orDie(page.start(broken, startOf(start)));

            assert.strictEqual(settled.kind, "failed", why);
          }),
        { discard: true },
      );

      assert.strictEqual(
        (yield* Effect.orDie(
          page.start(withProperties(item, { catalogIdref: "audio-stem" }), startOf({})),
        )).kind,
        "ready",
        "data-catalog-idref is QTI's own and passed over",
      );
    }),
  );

  it.effect(
    "EN7: the keyboard types into the focused box, / moves to the denominator, Backspace deletes",
    () =>
      Effect.gen(function* keyboard() {
        const page = yield* Hosted;
        const item = yield* Effect.orDie((yield* Hosted).item("fraction-sum"));

        const ready = yield* started(page, item, {});
        yield* Effect.orDie(ready.tabIn);
        yield* Effect.orDie(ready.press(["1", "0", "/", "1", "4", "4", "Backspace"]));
        assert.deepStrictEqual(yield* boxTexts(ready), ["10", "14"]);
        yield* Effect.orDie(ready.press(["Shift+Tab", "Backspace", "Backspace", "5"]));
        assert.deepStrictEqual((yield* finished(ready)).response, jsonOf([5, 14]));
      }),
  );

  it.effect(
    "EN9: every value an entry writes comes back, answering and in review, as a value its boxes write",
    () =>
      Effect.gen(function* roundTrip() {
        const page = yield* Hosted;
        const fraction = yield* Effect.orDie((yield* Hosted).item("fraction-sum"));
        const mixed = yield* Effect.orDie((yield* Hosted).item("mixed-product"));
        const decimal = yield* Effect.orDie((yield* Hosted).item("decimal-sum"));
        const digit = Array.from({ length: 10 }, (_unused, index) => String(index));
        const cases: readonly (readonly [HostedItem, readonly (readonly string[])[]])[] = [
          [
            withProperties(fraction, { digits: "1" }),
            digit.flatMap((numerator) =>
              digit.slice(1).map((denominator) => [numerator, denominator]),
            ),
          ],
          [
            withProperties(mixed, { digits: "1" }),
            ["", "1", "9"].flatMap((whole) =>
              digit.flatMap((numerator) =>
                digit.slice(1).map((denominator) => [whole, numerator, denominator]),
              ),
            ),
          ],
          [
            withProperties(decimal, { digits: "2" }),
            [
              ...Array.from({ length: 100 }, (_unused, index) => [String(index)]),
              ...digit.flatMap((whole) => digit.map((tenth) => [`${whole}.${tenth}`])),
            ],
          ],
        ];

        const space = cases.flatMap(([item, entries]) => {
          const values = new Map(
            entries.map((texts) => {
              const value = writtenValue(texts);

              return [value.join("/"), value] as const;
            }),
          );

          return [...values.values()].flatMap((value) =>
            (["interacting", "closed"] as const).map((status) => ({ item, status, value })),
          );
        });

        yield* Effect.forEach(
          space,
          ({ item, status, value }) =>
            Effect.gen(function* boundAgain() {
              const why = `${String(item.properties["entry"])} ${value.join("/")} ${status}`;

              const ready = yield* started(page, item, { boundTo: bound(value), status });
              assert.deepStrictEqual(writtenValue(yield* boxTexts(ready)), value, why);
              assert.deepStrictEqual((yield* finished(ready)).response, jsonOf(value), why);
            }),
          { discard: true },
        );
      }),
  );

  it.effect("EN8: in review the PCI takes no key and no tap", () =>
    Effect.gen(function* review() {
      const page = yield* Hosted;
      const item = yield* Effect.orDie((yield* Hosted).item("fraction-sum"));

      const ready = yield* started(page, item, {
        boundTo: { list: { integer: [5, 7] } },
        status: "closed",
      });

      const shown = yield* Effect.orDie(ready.read(readScreen));

      assert.isTrue(
        shown.keys.every((key) => key.disabled),
        "every key disabled",
      );
      yield* typed(ready, ["9", ""]).pipe(Effect.ignore);
      yield* Effect.orDie(ready.press(["9"]));
      assert.deepStrictEqual(yield* boxTexts(ready), ["5", "7"]);
    }),
  );

  it.effect(
    `EN10: the module holds to its record of properties: every set it admits runs, and a stray or a missing property is refused naming it, ${String(propertyContract.count)} cases`,
    (ctx) =>
      Effect.gen(function* contracted() {
        const page = yield* Hosted;
        const boxes = yield* Effect.orDie((yield* Hosted).item("factor-pair"));
        const line = yield* Effect.orDie((yield* Hosted).item("fraction-sum"));

        assert.deepStrictEqual(
          propertyContract.unwritten,
          [],
          "every value of the record is one a set the suite's rules accept writes",
        );

        return yield* searched(
          ctx,
          exhaust(
            {
              box: "property sets covering, in each form, each value the record writes (each enumeration value, each integer's two least and two greatest, each text at its least and its most length, each group left out and written whole), each property outside the record beside one of them, each set less a property its form or a group it writes always holds or with one of another form's, and each set writing one property just outside its grammar (below its least, above its most, a leading zero, no enumeration value, a padded text)",
              caseHang: "5 minutes",
              coverage: noCoverage,
              generator: propertyContract.cases,
              literal: caseName,
              oracle: {
                kind: "specification",
                name: "plate's record of the module's properties (enterNumbers.properties) and EN10's entry's rule",
              },
              suite: "alpha/enter-numbers-contract",
            },
            (contractCase) =>
              Effect.gen(function* refusedOrRun() {
                const outcome = yield* Effect.orDie(
                  page.start(
                    {
                      ...(contractCase.properties["entry"] === "whole" ? boxes : line),
                      properties: contractCase.properties,
                    },
                    startOf({}),
                  ),
                );

                judge(
                  enterNumbers,
                  contractCase,
                  outcome.kind === "ready" ? "ready" : "failed",
                  outcome.kind === "ready"
                    ? yield* Effect.orDie(outcome.running.thrown)
                    : outcome.thrown,
                );
              }),
          ),
        );
      }),
  );

  it.effect("EN11: the host and a screen reader are told the state, the change and each box", () =>
    Effect.gen(function* told() {
      const page = yield* Hosted;
      const fraction = yield* Effect.orDie((yield* Hosted).item("fraction-sum"));

      const ready = yield* started(page, fraction, {});
      yield* Effect.orDie(
        ready.read(() => {
          document.querySelector("[data-pci-dom]")?.addEventListener(
            "qti-interaction-changed",
            (event) => {
              document.body.dataset["seen"] =
                `${String(event.bubbles)} ${String(event.cancelable)}`;
            },
            { once: true },
          );

          return true;
        }),
      );

      const opened = yield* Effect.orDie(
        ready.read(() =>
          [...document.querySelectorAll('[role="textbox"]')].map((box) => [
            box.getAttribute("aria-current"),
            box.hasAttribute("aria-readonly"),
          ]),
        ),
      );

      assert.deepStrictEqual(
        opened,
        [
          ["true", false],
          [null, false],
        ],
        "the numerator alone is current, and no box is read-only",
      );
      yield* typed(ready, ["5", ""]);
      assert.deepStrictEqual(
        yield* Effect.orDie(
          ready.read(() =>
            [...document.querySelectorAll('[role="textbox"]')].map((box) =>
              box.getAttribute("aria-current"),
            ),
          ),
        ),
        [null, "true"],
        "the choice moved to the denominator, which alone is current now",
      );

      const after = yield* Effect.orDie(
        ready.read(() => {
          const key = document.querySelector("[data-pci-dom] button");
          const style = key === null ? undefined : getComputedStyle(key);

          return {
            face: style?.fontFamily.split(",")[0]?.trim() ?? "",
            said: document.querySelector('[role="status"]')?.textContent ?? "",
            seen: document.body.dataset["seen"] ?? "",
            weight: style?.fontWeight ?? "",
          };
        }),
      );

      assert.deepStrictEqual(
        after,
        { face: "Inter", said: "numerator 5", seen: "true true", weight: "400" },
        "the change bubbles and is cancelable, the key's effect is said, the keys are AlphaTest's",
      );

      const { state } = yield* finished(ready);

      assert.isString(state, "the state is a text");
      const ready2 = yield* started(page, fraction, { state });
      assert.deepStrictEqual(yield* boxTexts(ready2), ["5", ""], "the text restores its boxes");
    }),
  );

  it.effect("applies in every frame no CSS past the floor", () =>
    Effect.gen(function* floorStyles() {
      assert.deepStrictEqual(
        yield* Effect.orDie(chromeFrames.stylesPastFloor()),
        reviewedAppliedStyles,
      );
    }),
  );

  it.effect("runs every block of the module in one frame or another, but the reviewed ones", () =>
    Effect.gen(function* everyBlock() {
      assert.deepStrictEqual(
        yield* Effect.orDie(chromeFrames.unrunModuleBlocks(enterNumbers)),
        reviewedUnrun,
      );
    }),
  );
});
