/**
 * The facts plate's UI suite reads of a page, held to the specifications they are read by, each on
 * a fixture whose answer the specification gives:
 *
 * - RF1, the entry list: a `select` that shows one option at a time and holds none marked `selected`
 *   posts its first option that is not disabled, one that allows one option posts the last of
 *   several marked, an option disabled by itself or by its `optgroup` posts nothing, and a control
 *   in a disabled `fieldset` posts nothing unless it stands in that fieldset's first `legend`
 *   (HTML, constructing the entry list, the selectedness setting algorithm and a control's disabled
 *   state).
 * - RF2, the tab order: a `tabindex` HTML's rules for parsing integers fail on, as an empty one, puts
 *   no element in the tab order; one they read as 0 or more does (HTML, the `tabindex` attribute).
 * - RF3, a name by reference: an `aria-labelledby` target whose `aria-label` is white space alone is
 *   named by its content (Accessible Name computation 1.2, step 2C: "If ... aria-label ... is not
 *   the empty string, where ... trimming whitespace is applied").
 * - RF4, what an island ships: the props of an island as the page receives them hold an island nested
 *   in a server element among them, and a response's declaration in whatever order of its fields,
 *   both of which J1 reads (React Server Components serialize a client component's props, rendering
 *   every server element in them).
 *
 * @module
 * @see https://html.spec.whatwg.org/multipage/form-control-infrastructure.html#constructing-the-form-data-set
 * @see https://html.spec.whatwg.org/multipage/common-microsyntaxes.html#rules-for-parsing-integers
 * @see https://www.w3.org/TR/accname-1.2/#computation-steps
 */
import { assert, describe, it } from "@effect/vitest";
import { Option } from "effect";
import { createElement } from "react";
import type { FunctionComponent, ReactNode } from "react";
import { nullOf } from "@qti-pie/processing/value.ts";
import { factsOf, islandsIn } from "#specimen/ui/rendered.ts";
import type { Page } from "#specimen/ui/rendered.ts";
import { rules } from "#specimen/ui/rules.ts";
import type { Seen } from "#specimen/ui/rules.ts";

describe("rendered facts", () => {
  it("RF1: a select posts the options HTML holds selected, and a disabled control nothing", () => {
    const posted = (html: string) => factsOf(html).posted;

    assert.deepStrictEqual(
      posted(
        `<select name="s"><option value="a" disabled>A</option><option value="b">B</option><option value="c">C</option></select>`,
      ),
      [["s", "b"]],
      "a select of one option at a time, none marked: its first option not disabled",
    );
    assert.deepStrictEqual(
      posted(
        `<select name="s"><option value="a" selected>A</option><option value="b" selected>B</option></select>`,
      ),
      [["s", "b"]],
      "a select of one option, two marked: the last",
    );
    assert.deepStrictEqual(
      posted(`<select name="s" size="3"><option value="a">A</option></select>`),
      [],
      "a select showing several options, none marked: none",
    );
    assert.deepStrictEqual(
      posted(
        `<select name="s" multiple><optgroup disabled><option value="a" selected>A</option></optgroup><option value="b" selected>B</option></select>`,
      ),
      [["s", "b"]],
      "an option its optgroup disables posts nothing",
    );
    assert.deepStrictEqual(
      posted(
        `<fieldset disabled><legend><input name="kept" value="k"></legend><input name="gone" value="g"><select name="s"><option value="a">A</option></select></fieldset>`,
      ),
      [["kept", "k"]],
      "a disabled fieldset disables all it holds but its first legend",
    );
  });

  it("RF2: a tabindex HTML's integer rules fail on puts nothing in the tab order", () => {
    const controls = (html: string) => factsOf(html).controls.map((control) => control.element);

    assert.deepStrictEqual(controls(`<div tabindex="">x</div>`), []);
    assert.deepStrictEqual(controls(`<div tabindex="x1">x</div>`), []);
    assert.deepStrictEqual(controls(`<div tabindex="-1">x</div>`), []);
    assert.deepStrictEqual(controls(`<div tabindex=" 2x">x</div>`), ["div"]);
  });

  it("RF3: an aria-labelledby target whose aria-label is white space is named by its content", () => {
    assert.deepStrictEqual(
      factsOf(`<input type="text" aria-labelledby="l"><span id="l" aria-label="  ">Name</span>`)
        .controls,
      [{ element: "input", name: "Name", where: "item" }],
    );
  });

  it("RF4: J1 reads an island nested in a server element and a declaration in any order", () => {
    const Replay: FunctionComponent<{ readonly content: ReactNode }> = ({ content }) => content;
    const Nested: FunctionComponent<{ readonly handle: unknown }> = () => null;
    const Server: FunctionComponent<{ readonly content: ReactNode }> = ({ content }) =>
      createElement("div", {}, content);
    const clients: ReadonlyMap<unknown, string> = new Map<unknown, string>([
      [Replay, "ui/player/player.tsx#MediaReplay"],
      [Nested, "ui/nested.tsx#Nested"],
    ]);
    const start = nullOf({ base: "identifier", cardinality: "single" });
    /**
     * A declaration whose fields stand in another order than the suite's own, and a big integer
     * beside them, which JSON's text cannot hold.
     */
    const handle: Readonly<Record<string, unknown>> = Object.fromEntries<unknown>([
      ["identifier", "RESPONSE"],
      ["cardinality", "single"],
      ["baseType", "identifier"],
      ["n", 1n],
    ]);
    const islands = islandsIn(
      createElement(Replay, {
        content: createElement(Server, { content: createElement(Nested, { handle }) }),
      }),
      clients,
    );
    const page: Page = {
      facts: factsOf(""),
      islands,
    };
    const seen: Seen = {
      described: Option.none(),
      drawn: [{ class: "empty", correct: start, identifier: "RESPONSE", start, value: start }],
      expectedNotices: [],
      itemClass: "empty",
      kinds: ["media", "choice"],
      outcome: { kind: "rendered", page },
      showing: { derived: "given", mode: "review", solution: "shown" },
    };

    assert.deepStrictEqual(
      rules.J1.check(seen).map((offence) => offence.text),
      [
        "ships the island ui/nested.tsx#Nested",
        "hands its island ui/player/player.tsx#MediaReplay the declaration of the response RESPONSE",
      ],
    );
  });
});
