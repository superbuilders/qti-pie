import { RuleTester } from "oxlint/plugins-dev";
import classesLiveInStyles from "#tools/classes-live-in-styles.ts";

/**
 * The cases a rule tester runs, by what its `run` takes.
 */
type TestCases = Parameters<RuleTester["run"]>[2];

/**
 * The rule's cases, kept read-only: the tester is handed copies of the lists.
 */
interface Cases {
  readonly invalid: readonly TestCases["invalid"][number][];
  readonly valid: readonly TestCases["valid"][number][];
}

/**
 * A file of plate's UI that passes no author's class through.
 */
const island = "/qti-pie/packages/plate/src/ui/choice/choice.tsx";

/**
 * A file of plate's UI that the options list as a passthrough site.
 */
const passthrough = "/qti-pie/packages/plate/src/ui/item/item.tsx";

/**
 * The one passthrough site the cases' options list, by its path from qti-pie's root.
 */
const passthroughSite = "packages/plate/src/ui/item/item.tsx";

/**
 * The one site whose markup the cases' options let hold the one `style` element that pins its
 * root's and body's style, by its path from qti-pie's root.
 */
const pinSite = "packages/plate/src/ui/portable-custom/frame-page.ts";

/**
 * The frame page, the file of the one `markupPins` site.
 */
const framePage = "/qti-pie/packages/plate/src/ui/portable-custom/frame-page.ts";

/**
 * The options a case runs under, made for each case: the one passthrough site and the one
 * `markupPins` site.
 *
 * @returns The options.
 */
const optionsOf = () => [{ markupPins: [pinSite], passthrough: [passthroughSite] }];

/**
 * Write a template's substitution of a name, as a case's code holds it.
 *
 * @param name The name.
 * @returns The substitution's text.
 */
const substitution = (name: string): string => `$\u{7B}${name}}`;

/**
 * What the rule reports, by its diagnostics' ids.
 */
type MessageId = keyof typeof classesLiveInStyles.meta.messages;

/**
 * A case of plate's UI the rule admits.
 *
 * @param filename Where the file is.
 * @param code The file's text.
 * @returns The case.
 */
const valid = (filename: string, code: string) => ({ code, filename, options: optionsOf() });

/**
 * A case of plate's UI the rule refuses once.
 *
 * @param filename Where the file is.
 * @param messageId What the one report is.
 * @param code The file's text.
 * @returns The case.
 */
const invalid = (filename: string, messageId: MessageId, code: string) => ({
  code,
  errors: [{ messageId }],
  filename,
  options: optionsOf(),
});

/**
 * The rule's cases: a part named by `data-slot` and its state by `data-*`, a class only read, typed
 * or passed through at a listed site as a value the code computes, markup with no style, an
 * attribute of another name set, a module of no stylesheet's extension imported, and the frame
 * page's one `style` element at its `markupPins` site, all admitted; a class written anywhere else,
 * by JSX, an object, a member read by name or a written string, a destructured `classList` or
 * `setAttribute`, and a literal one at a passthrough site too; any other style, in JSX, an object,
 * a member, a pattern, `setAttribute` or markup, a template's substitution standing for its tag; a
 * `style` attribute at the frame page too, a second `style` element there, in the same string or
 * another of the file, and one anywhere else; and any stylesheet, imported, with a query or as a
 * language Vite compiles to CSS, or linked in JSX or markup, refused, at a passthrough site too.
 */
const cases: Cases = {
  invalid: [
    invalid(island, "noClass", `export const A = () => <div className="plate-choice" />;`),
    invalid(island, "noClass", `export const A = () => <svg class="plate-stage" />;`),
    invalid(island, "noClass", `export const A = () => <Field labelClassName="plate-label" />;`),
    invalid(island, "noClass", `export const props = { className: "plate-choice" };`),
    invalid(island, "noClass", `export const props = { "className": "plate-choice" };`),
    invalid(
      island,
      "noClass",
      `export const set = (part: HTMLElement) => { part.className = "x"; };`,
    ),
    invalid(
      island,
      "noClass",
      `export const add = (part: HTMLElement) => part.classList.add("x");`,
    ),
    invalid(island, "noStyle", `export const A = () => <div style={{ inset: 0 }} />;`),
    invalid(island, "noStyle", `export const props = { style: { inset: 0 } };`),
    invalid(
      island,
      "noStyle",
      `export const set = (part: HTMLElement) => { part.style.inset = "0"; };`,
    ),
    invalid(island, "noStylesheet", `import "#plate/styles/theme.css";`),
    invalid(island, "noStylesheet", `export * from "#plate/styles/base.css";`),
    invalid(island, "noStylesheet", `export const load = () => import("#plate/styles/theme.css");`),
    invalid(passthrough, "noStyle", `export const A = () => <div style={{ inset: 0 }} />;`),
    invalid(passthrough, "noStylesheet", `import "#plate/styles/theme.css";`),
    invalid(
      island,
      "noMarkupStyle",
      `export const html = \`<html style="${substitution("pin")}"><body></body></html>\`;`,
    ),
    invalid(island, "noMarkupStyle", `export const html = '<div class="x" style="margin: 0">';`),
    invalid(
      framePage,
      "noMarkupStyle",
      `export const html = \`<html style="${substitution("pin")}"><body></body></html>\`;`,
    ),
    invalid(
      framePage,
      "noMarkupStyle",
      `export const html = \`<head><style>${substitution("pins")}</style><style>p{}</style></head>\`;`,
    ),
    invalid(
      framePage,
      "noMarkupStyle",
      `export const pins = \`<style>${substitution("pins")}</style>\`;\nexport const more = '<style>p{}</style>';`,
    ),
    invalid(island, "noMarkupStyle", `export const html = '<head><style>p{}</style></head>';`),
    invalid(island, "noStyle", `export const A = () => <style>{"p { margin: 0 }"}</style>;`),
    invalid(
      island,
      "noStylesheet",
      `export const A = () => <link rel="stylesheet" href="/x.css" />;`,
    ),
    invalid(
      island,
      "noStylesheet",
      `export const html = '<head><link rel="stylesheet" href="x.css"></head>';`,
    ),
    invalid(
      island,
      "noStyle",
      `export const set = (part: HTMLElement) => { const { style } = part; style.inset = "0"; };`,
    ),
    invalid(
      island,
      "noClass",
      `export const add = (part: HTMLElement) => { const { classList } = part; classList.add("x"); };`,
    ),
    invalid(
      island,
      "noStyle",
      `export const set = (part: HTMLElement) => part.setAttribute("style", "inset: 0");`,
    ),
    invalid(
      island,
      "noStyle",
      `export const set = (part: Element) => part.setAttributeNS(null, "STYLE", "inset: 0");`,
    ),
    invalid(
      island,
      "noClass",
      `export const set = (part: HTMLElement) => part.setAttribute("class", "x");`,
    ),
    invalid(
      island,
      "noClass",
      `export const set = (part: HTMLElement) => { part["className"] = "x"; };`,
    ),
    invalid(
      island,
      "noStyle",
      `export const set = (part: HTMLElement) => { part["style"].inset = "0"; };`,
    ),
    invalid(
      island,
      "noMarkupStyle",
      `export const open = (tag: string) => \`<${substitution("tag")} style="inset: 0">\`;`,
    ),
    invalid(island, "noStylesheet", `import "#plate/styles/theme.css?inline";`),
    invalid(island, "noStylesheet", `import "./theme.scss";`),
    invalid(
      island,
      "noStylesheet",
      `export const load = () => import(\`#plate/styles/theme.css\`);`,
    ),
    invalid(passthrough, "noClass", `export const A = () => <div className="plate-item" />;`),
    invalid(passthrough, "noClass", `export const A = () => <div className />;`),
    invalid(
      passthrough,
      "noClass",
      `export const root = () => ({ className: "plate-item" as const });`,
    ),
    invalid(
      passthrough,
      "noClass",
      `export const root = (author: string) => ({ className: \`plate-${substitution("author")}\` });`,
    ),
    invalid(
      passthrough,
      "noClass",
      `export const set = (part: HTMLElement, author: string | undefined) => { part.className = author ?? "plate"; };`,
    ),
    invalid(
      passthrough,
      "noClass",
      `export const A = (props: { readonly on: boolean }) => <div className={props.on ? "on" : ""} />;`,
    ),
    invalid(
      passthrough,
      "noClass",
      `export const add = (part: HTMLElement) => part.classList.add("x");`,
    ),
    invalid(
      passthrough,
      "noClass",
      `export const set = (part: HTMLElement) => part.setAttribute("class", "x");`,
    ),
    {
      code: `export const A = () => <div data-slot="plate-choice" />;`,
      errors: [{ messageId: "invalidOptions" }],
      filename: island,
      options: [{ passthrough: [] }],
    },
  ],
  valid: [
    valid(island, `export const A = () => <div data-slot="plate-choice" data-picked="" />;`),
    valid(
      island,
      `export const split = (root: { className: string }) => { const { className } = root; return className; };`,
    ),
    valid(island, `export interface Root { readonly className: string | undefined }`),
    valid(island, `import { Option } from "effect";`),
    valid(island, `export const html = '<html lang="en"><body data-pinned=""></body></html>';`),
    valid(
      framePage,
      `export const html = \`<!DOCTYPE html><html><head><style>${substitution("pins")}</style></head><body></body></html>\`;`,
    ),
    valid(passthrough, `export const root = (author: string) => ({ className: author });`),
    valid(
      passthrough,
      `export const set = (part: HTMLElement, author: string) => { part.className = author; };`,
    ),
    valid(
      passthrough,
      `export const A = (props: { readonly author: string }) => <div className={props.author} />;`,
    ),
    valid(
      island,
      `export const set = (part: HTMLElement) => part.setAttribute("role", "textbox");`,
    ),
    valid(island, `import worker from "./worker.ts?worker";`),
    valid(
      passthrough,
      `export const set = (part: HTMLElement, author: string) => part.setAttribute("class", author);`,
    ),
    valid(
      passthrough,
      `export const add = (part: HTMLElement, author: string) => part.classList.add(author);`,
    ),
    valid(
      passthrough,
      `export const root = (first: string, second: string) => ({ className: \`${substitution("first")} ${substitution("second")}\` });`,
    ),
  ],
};

RuleTester.describe = (_suite, run) => {
  run();
};

RuleTester.it = (_name, run) => {
  run();
};

new RuleTester().run("classes-live-in-styles", classesLiveInStyles, {
  invalid: [...cases.invalid],
  valid: [...cases.valid],
});

console.log(
  `classes-live-in-styles: ${cases.valid.length + cases.invalid.length} cases agree with the rule`,
);
