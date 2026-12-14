/**
 * The test support that holds qti-pie to its hosts' browser floor (`#plate/browser-floor.ts`)
 * against MDN's browser compatibility data, at the version qti-pie pins: whether a feature is fully
 * supported at the floor, by its key in the data; the members of JavaScript's built-ins and of the
 * DOM the floor lacks, which the suites take out of the realm they run the PCI frame's code in; the
 * syntax and the globals a script's source names, by their keys; the CSS feature a use of
 * `#plate/test/css-features.ts` is, by its key; and the CSS a module of Alpha's writes.
 *
 * A feature is fully supported at the floor where each of the floor's browsers has shipped it by
 * the floor's version and not removed it since, with no flag, no vendor's prefix, no other name and
 * no partial implementation: the data's own statement of support, read as written, so a feature no
 * one has listed by hand is held all the same.
 *
 * @module
 * @see https://github.com/mdn/browser-compat-data/blob/main/schemas/compat-data-schema.md
 */
import bcd from "@mdn/browser-compat-data" with { type: "json" };
import type {
  CompatStatement,
  Identifier,
  SimpleSupportStatement,
  SupportBlock,
  SupportStatement,
} from "@mdn/browser-compat-data";
import { regex } from "arkregex";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import nodePath from "node:path";
import { Predicate, Schema } from "effect";
import { parseSync, Visitor } from "oxc-parser/src-js";
import type { Node, Program } from "oxc-parser/src-js";
import { browserFloor } from "#plate/browser-floor.ts";
import { cssUsesIn } from "#plate/test/css-features.ts";

/**
 * A browser's release, as the data numbers it: its major version and its minor one, `0` where the
 * data writes none (`131` is `131.0`).
 */
export interface Release {
  readonly major: number;
  readonly minor: number;
}

/**
 * A version as the data writes one for a release: a major version, a minor one or none, and `≤`
 * before it where the feature came by that release at the latest.
 */
const releaseWritten = regex("^≤?(?<major>\\d+)(?:\\.(?<minor>\\d+))?$", "u");

/**
 * Read a version the data writes: a release (`18.1`), or the last release a feature came by at the
 * latest (`≤83`, read as that release), each part a whole number, so `18.10` is a later release
 * than `18.2`; `undefined` for none or a preview. Any other shape (`18.4.1`) is refused, since no
 * order of releases is known for it.
 *
 * @param written The version, as the data writes it.
 * @returns The release.
 * @throws {Error} Where the version has no shape a release is written in.
 */
export const releaseOf = (written: string | false | undefined): Release | undefined => {
  if (written === undefined || written === false || written === "preview") {
    return undefined;
  }

  const parts = releaseWritten.exec(written)?.groups;

  if (parts === undefined) {
    throw new Error(
      `The data writes the version "${written}", which is no release (a major version, a minor one or none, after an optional ≤): read its shape in browser-floor.ts's releaseOf.`,
    );
  }

  return { major: Number(parts.major), minor: Number(parts.minor ?? "0") };
};

/**
 * Whether a release comes before another: an earlier major version, or the same one and an earlier
 * minor one.
 *
 * @param release The release.
 * @param other The other.
 * @returns Whether it does.
 */
export const before = (release: Release, other: Release): boolean =>
  release.major < other.major || (release.major === other.major && release.minor < other.minor);

/**
 * Give a browser's floor release, as a release.
 *
 * @param browser The browser.
 * @returns Its floor's release.
 */
export const floorReleaseOf = (browser: keyof typeof browserFloor): Release => {
  const release = releaseOf(String(browserFloor[browser]));

  if (release === undefined) {
    throw new Error(`The floor names no release of ${browser}: write one in browser-floor.ts.`);
  }

  return release;
};

/**
 * Whether a statement of support says the feature is there at a release, under its own name:
 * shipped by it, not removed by it, with no flag, no prefix and no other name, a partial
 * implementation as well as a full one.
 *
 * @param statement The statement.
 * @param release The release.
 * @returns Whether it does.
 */
const shippedIn = (statement: SimpleSupportStatement, release: Release): boolean => {
  const added = releaseOf(statement.version_added);
  const removed = releaseOf(statement.version_removed);

  return (
    statement.flags === undefined &&
    statement.prefix === undefined &&
    statement.alternative_name === undefined &&
    added !== undefined &&
    !before(release, added) &&
    (removed === undefined || before(release, removed))
  );
};

/**
 * Whether a statement of support is full support at a release: shipped by it, not removed by it,
 * with no flag, no prefix, no other name and no partial implementation.
 *
 * @param statement The statement.
 * @param release The release.
 * @returns Whether it is.
 */
const fullIn = (statement: SimpleSupportStatement, release: Release): boolean =>
  shippedIn(statement, release) && statement.partial_implementation !== true;

/**
 * Whether a browser's support, one statement or several, holds full support at a release.
 *
 * @param support The browser's support, `undefined` where the data gives none.
 * @param release The release.
 * @returns Whether it does.
 */
const fullAt = (support: SupportStatement | undefined, release: Release): boolean => {
  if (support === undefined) {
    return false;
  }

  return (Array.isArray(support) ? support : [support]).some((statement) =>
    fullIn(statement, release),
  );
};

/**
 * Each of the floor's browsers, by its name, as a test of a feature's support at the floor's
 * release of it: a browser the floor comes to name has no test until one is written here.
 */
const floorTests: Readonly<Record<keyof typeof browserFloor, (support: SupportBlock) => boolean>> =
  {
    chrome: (support) => fullAt(support.chrome, floorReleaseOf("chrome")),
    firefox: (support) => fullAt(support.firefox, floorReleaseOf("firefox")),
    safari: (support) => fullAt(support.safari, floorReleaseOf("safari")),
    safari_ios: (support) => fullAt(support.safari_ios, floorReleaseOf("safari_ios")),
  };

/**
 * Give the first release of a browser in which a feature is fully supported and stays so.
 *
 * @param support The browser's support, `undefined` where the data gives none.
 * @returns The release, `undefined` where the browser has none.
 */
export const firstFullRelease = (support: SupportStatement | undefined): Release | undefined => {
  let first: Release | undefined;

  for (const statement of support === undefined || Array.isArray(support)
    ? (support ?? [])
    : [support]) {
    const added = releaseOf(statement.version_added);

    if (
      added !== undefined &&
      statement.version_removed === undefined &&
      fullIn(statement, added) &&
      (first === undefined || before(added, first))
    ) {
      first = added;
    }
  }

  return first;
};

/**
 * Whether a browser's support, one statement or several, has the feature at a release, in part or
 * in full.
 *
 * @param support The browser's support, `undefined` where the data gives none.
 * @param release The release.
 * @returns Whether it does.
 */
const shippedAt = (support: SupportStatement | undefined, release: Release): boolean =>
  support !== undefined &&
  (Array.isArray(support) ? support : [support]).some((statement) => shippedIn(statement, release));

/**
 * Each of the floor's browsers, by its name, as a test of whether a feature is there at the floor's
 * release, in part or in full.
 */
const presentTests: Readonly<
  Record<keyof typeof browserFloor, (support: SupportBlock) => boolean>
> = {
  chrome: (support) => shippedAt(support.chrome, floorReleaseOf("chrome")),
  firefox: (support) => shippedAt(support.firefox, floorReleaseOf("firefox")),
  safari: (support) => shippedAt(support.safari, floorReleaseOf("safari")),
  safari_ios: (support) => shippedAt(support.safari_ios, floorReleaseOf("safari_ios")),
};

/**
 * Whether a feature is there in each of the floor's browsers at its release, in part or in full: a
 * member a browser of the floor has, which its realm holds, whether or not it does all the data
 * says.
 *
 * @param compat The feature's statement in the data.
 * @returns Whether it is.
 */
const presentAtFloor = (compat: CompatStatement): boolean =>
  Object.values(presentTests).every((test) => test(compat.support));

/**
 * Whether a feature is fully supported at the floor, in each of its browsers.
 *
 * @param compat The feature's statement in the data.
 * @returns Whether it is.
 */
export const atFloor = (compat: CompatStatement): boolean =>
  Object.values(floorTests).every((test) => test(compat.support));

/**
 * The data's areas, by name, each a key's first name.
 */
const areas: ReadonlyMap<string, Identifier> = new Map([
  ["api", bcd.api],
  ["css", bcd.css],
  ["html", bcd.html],
  ["javascript", bcd.javascript],
  ["mathml", bcd.mathml],
  ["svg", bcd.svg],
]);

/**
 * Give a feature's entry in the data by its key: its statement and the entries under it.
 *
 * @param key The key, its names joined by `.` (`css.selectors.has`).
 * @returns The entry, `undefined` where the data has no such feature.
 */
const entryOf = (key: string): Identifier | undefined => {
  const [area = "", ...names] = key.split(".");
  let node: Identifier | undefined = areas.get(area);

  for (const name of names) {
    node = node?.[name];
  }

  return node;
};

/**
 * Give a feature's statement in the data by its key.
 *
 * @param key The key, its names joined by `.` (`css.selectors.has`).
 * @returns The statement, `undefined` where the data has no such feature.
 */
export const compatOf = (key: string): CompatStatement | undefined => entryOf(key)?.__compat;

/**
 * Give the entries under a node of the data, each by its name, its statement of support aside.
 *
 * @param node The node.
 * @returns Each entry and its name.
 */
const childrenOf = (node: Identifier): readonly (readonly [string, Identifier])[] =>
  Object.keys(node).flatMap((key) => {
    const child = node[key];

    return key === "__compat" || child === undefined ? [] : [[key, child] as const];
  });

/**
 * A name a script can write as a member: a JavaScript identifier of ASCII letters, digits and `$`.
 */
const memberName = regex("^[A-Za-z$][A-Za-z\\d$]*$", "u");

/**
 * Give the members under a node of the data whose statement `noted` notes, each by its path from
 * the global object (`Promise.try`, `Iterator.map`, `Element.moveBefore`,
 * `Intl.Segmenter.segment`): a member the data names as a JavaScript identifier, a static one by
 * its name without `_static`; the rest of the data's entries (events, behaviours, parameters) name
 * no member.
 *
 * @param node The node.
 * @param owner The path of the node's own object.
 * @param noted What a member's statement is noted with after its path, `undefined` for a member
 *   not given.
 * @returns The paths, each with its note.
 */
const membersUnder = (
  node: Identifier,
  owner: readonly string[],
  noted: (compat: CompatStatement) => string | undefined,
): readonly string[] =>
  childrenOf(node).flatMap(([key, child]) => {
    const name = key.endsWith("_static") ? key.slice(0, -"_static".length) : key;

    if (!memberName.test(name) || name === owner.at(-1)) {
      return [];
    }

    const path = [...owner, name];
    const compat = child.__compat;
    const note = compat === undefined ? undefined : noted(compat);
    const here = note === undefined ? [] : [`${path.join(".")}${note}`];

    return [...here, ...membersUnder(child, path, noted)];
  });

/**
 * The members of JavaScript's built-ins and of the DOM the floor lacks, by their paths from the
 * global object ({@link membersUnder}): each a browser of the floor does not have at all. A member
 * a browser has in part is there, as its realm holds it (iOS's media `volume`, which reads 1 and
 * takes no setting), so a run without the members this gives is that browser's; the source checks
 * (`keysIn`) hold full support, and {@link partialMembers} names the rest.
 */
export const laterMembers: readonly string[] = [bcd.javascript["builtins"] ?? {}, bcd.api].flatMap(
  (area) => membersUnder(area, [], (compat) => (presentAtFloor(compat) ? undefined : "")),
);

/**
 * The members of JavaScript's built-ins and of the DOM that every browser of the floor has, and one
 * has only in part, by their paths from the global object ({@link membersUnder}), each with the
 * browsers that have it in part: the members a run's realm keeps that a browser at the floor does
 * not do all of, which a suite names one by one as reviewed, so a new one fails until it is.
 */
export const partialMembers: readonly string[] = [
  bcd.javascript["builtins"] ?? {},
  bcd.api,
].flatMap((area) =>
  membersUnder(area, [], (compat) => {
    const partly = Object.entries(floorTests).flatMap(([browser, full]) =>
      full(compat.support) ? [] : [browser],
    );

    return presentAtFloor(compat) && partly.length > 0
      ? `: partial in ${partly.join(", ")}`
      : undefined;
  }),
);

/**
 * Take each member out of the realm this function runs in, so code that reaches one meets
 * `undefined`, as code in a browser that lacks it does: the member of its owner's own and of its
 * owner's prototype, and of the global object where its owner is `Window`, whose members a window
 * holds as its own. Every member's holders are found before any is taken out, so a member of an
 * owner that is itself taken out is taken from the owner's prototype all the same, and an instance
 * made by an API at the floor (a byte stream's reader, a touch event) lacks it too. The function
 * reaches nothing outside itself, so its source text runs in any realm: a `node:vm` context's, or a
 * page's in Chrome.
 *
 * @param paths The members' paths, from the global object.
 */
export const removeLaterMembers = (paths: readonly string[]): void => {
  const removals = paths.map((path) => {
    const names = path.split(".");
    const member = names.pop() ?? "";
    let owner: object | undefined = globalThis;

    for (const name of names) {
      const next: unknown =
        owner === undefined ? undefined : Object.getOwnPropertyDescriptor(owner, name)?.value;

      owner = next instanceof Object ? next : undefined;
    }

    const prototype: unknown =
      owner === undefined ? undefined : Object.getOwnPropertyDescriptor(owner, "prototype")?.value;

    return {
      holders: [owner, prototype, names.join(".") === "Window" ? globalThis : undefined],
      member,
    };
  });

  for (const { holders, member } of removals) {
    for (const holder of holders) {
      if (holder instanceof Object) {
        Reflect.deleteProperty(holder, member);
      }
    }
  }
};

/**
 * Give each member the realm this function runs in still has, of some, as {@link
 * removeLaterMembers} reaches them, but one no script can delete, a non-configurable property (the
 * language's well-known symbols, `Symbol.dispose`), which {@link keysIn} holds in a source by
 * name instead. The function reaches nothing outside itself, so its source text runs in any realm.
 *
 * @param paths The members' paths, from the global object.
 * @returns The paths of the members the realm has, joined by `, `, a string that leaves any realm
 *   as itself.
 */
export const reachedMembers = (paths: readonly string[]): string => {
  const reached: string[] = [];

  for (const path of paths) {
    const names = path.split(".");
    const member = names.pop() ?? "";
    let owner: unknown = globalThis;

    for (const name of names) {
      owner =
        owner instanceof Object ? Object.getOwnPropertyDescriptor(owner, name)?.value : undefined;
    }

    const prototype: unknown =
      owner instanceof Object
        ? Object.getOwnPropertyDescriptor(owner, "prototype")?.value
        : undefined;
    const holders = [owner, prototype, names.join(".") === "Window" ? globalThis : undefined];

    if (
      holders.some(
        (holder) =>
          holder instanceof Object &&
          Object.getOwnPropertyDescriptor(holder, member)?.configurable === true,
      )
    ) {
      reached.push(path);
    }
  }

  return reached.join(", ");
};

/**
 * Give a string literal's value.
 *
 * @param node The node, or `undefined` where an argument is missing.
 * @returns The value, `undefined` where the node is no string literal.
 */
const stringOf = (node: Node | undefined): string | undefined => {
  if (node?.type === "TemplateLiteral" && node.expressions.length === 0) {
    return node.quasis[0]?.value.cooked ?? undefined;
  }

  return node?.type === "Literal" && Predicate.isString(node.value) ? node.value : undefined;
};

/**
 * Give the name a member's key writes: an identifier's, or a string literal's value.
 *
 * @param node The key.
 * @returns The name, `undefined` where the key is neither.
 */
const nameOf = (node: Node): string | undefined =>
  node.type === "Identifier" ? node.name : stringOf(node);

/**
 * What a reading of a module's values knows of its source: each `const`, by name, and its
 * initializer, less those the reading has followed already, so a reading ends; and each function's
 * returned expressions, `null` for a bare `return`, its own and not a function's inside it.
 */
interface Bound {
  readonly consts: ReadonlyMap<string, Node>;
  readonly returns: ReadonlyMap<Node, readonly (Node | null)[]>;
}

/**
 * Give the bindings less one name, once a reading has followed it.
 *
 * @param bound The bindings.
 * @param name The name followed.
 * @returns The bindings left.
 */
const followed = (bound: Bound, name: string): Bound => ({
  consts: new Map([...bound.consts].filter(([other]) => other !== name)),
  returns: bound.returns,
});

/**
 * Give the expressions a function returns: a concise body's, and each `return`'s of a block body.
 *
 * @param node The function.
 * @param bound What the reading knows of the source.
 * @returns The expressions, `undefined` where the node is no function or a `return` returns none.
 */
const returnedBy = (node: Node, bound: Bound): readonly Node[] | undefined => {
  if (node.type !== "ArrowFunctionExpression" && node.type !== "FunctionExpression") {
    return undefined;
  }

  if (node.body !== null && node.body.type !== "BlockStatement") {
    return [node.body];
  }

  const returned = bound.returns.get(node) ?? [];

  return returned.every(Predicate.isNotNull) ? returned : undefined;
};

/**
 * Read what a module's source binds: each `const` by name, and each function's returns.
 *
 * @param program The source's program.
 * @returns What a reading knows of it.
 */
const boundIn = (program: Program): Bound => {
  const consts = new Map<string, Node>();
  const returns = new Map<Node, (Node | null)[]>();
  const functions: Node[] = [];
  const entered = (node: Node): void => {
    functions.push(node);
    returns.set(node, []);
  };
  const left = (): void => {
    functions.pop();
  };

  new Visitor({
    ArrowFunctionExpression: entered,
    "ArrowFunctionExpression:exit": left,
    FunctionDeclaration: entered,
    "FunctionDeclaration:exit": left,
    FunctionExpression: entered,
    "FunctionExpression:exit": left,
    ReturnStatement: (node) => {
      const within = functions.at(-1);

      if (within !== undefined) {
        returns.get(within)?.push(node.argument);
      }
    },
    VariableDeclarator: (node) => {
      if (node.id.type === "Identifier" && node.init !== null) {
        consts.set(node.id.name, node.init);
      }
    },
  }).visit(program);

  return { consts, returns };
};

/**
 * Give every text a value a module writes may hold, so a reading of them reads more than the module
 * writes, never less: a string literal's value; a template's text with each expression read as the
 * identifier `x`; both arms of a choice (`a ? b : c`); each element of an array, a spread's too;
 * what a `.join(…)` of one joins, what a `.map(…)`'s function returns, what a call of a function a
 * `const` holds returns; or what a `const` bound to one of those holds, through any number of
 * `const`s.
 *
 * @param node The value written.
 * @param bound The `const`s of the source not yet followed.
 * @returns The texts, `undefined` where the value is none of those.
 */
const textsOf = (node: Node, bound: Bound): readonly string[] | undefined => {
  const all = (nodes: readonly (Node | null)[], within: Bound): readonly string[] | undefined => {
    const texts: string[] = [];

    for (const each of nodes) {
      const read =
        each === null
          ? []
          : each.type === "SpreadElement"
            ? textsOf(each.argument, within)
            : textsOf(each, within);

      if (read === undefined) {
        return undefined;
      }

      for (const text of read) {
        texts.push(text);
      }
    }

    return texts;
  };

  if (node.type === "TemplateLiteral") {
    return [node.quasis.map((quasi) => quasi.value.cooked ?? quasi.value.raw).join("x")];
  }

  if (node.type === "Identifier") {
    const init = bound.consts.get(node.name);

    return init === undefined ? undefined : textsOf(init, followed(bound, node.name));
  }

  if (node.type === "ConditionalExpression") {
    return all([node.consequent, node.alternate], bound);
  }

  if (node.type === "ArrayExpression") {
    return all(node.elements, bound);
  }

  if (node.type !== "CallExpression") {
    const text = stringOf(node);

    return text === undefined ? undefined : [text];
  }

  const { callee } = node;
  const method =
    callee.type === "MemberExpression" && !callee.computed ? nameOf(callee.property) : undefined;

  if (callee.type === "MemberExpression" && method === "join") {
    return textsOf(callee.object, bound);
  }

  if (callee.type === "MemberExpression" && method === "map") {
    const [mapper] = node.arguments;
    const returned = mapper === undefined ? undefined : returnedBy(mapper, bound);

    return returned === undefined ? undefined : all(returned, bound);
  }

  if (callee.type !== "Identifier") {
    return undefined;
  }

  const init = bound.consts.get(callee.name);
  const returned = init === undefined ? undefined : returnedBy(init, bound);

  return returned === undefined ? undefined : all(returned, followed(bound, callee.name));
};

/**
 * Whether a value a module writes is made of text of its own: a string literal or a template, a `+`
 * of which either side is, a choice (`a ? b : c`, `a || b`, `a ?? b`) of which either arm is, or a
 * `const` bound to one, through any number of `const`s. A call's or a member's value is the value
 * it computes, not the text it reads (`String(n)`, `map.get("k")`), so it is none.
 *
 * @param node The value.
 * @param bound What the reading knows of the source.
 * @returns Whether it is.
 */
const madeOfText = (node: Node, bound: Bound): boolean => {
  const value = bare(node);

  if (value.type === "TemplateLiteral") {
    return true;
  }

  if (value.type === "Literal") {
    return Predicate.isString(value.value);
  }

  if (value.type === "BinaryExpression") {
    return (
      value.operator === "+" && (madeOfText(value.left, bound) || madeOfText(value.right, bound))
    );
  }

  if (value.type === "ConditionalExpression") {
    return madeOfText(value.consequent, bound) || madeOfText(value.alternate, bound);
  }

  if (value.type === "LogicalExpression") {
    return madeOfText(value.left, bound) || madeOfText(value.right, bound);
  }

  if (value.type !== "Identifier") {
    return false;
  }

  const init = bound.consts.get(value.name);

  return init !== undefined && madeOfText(init, followed(bound, value.name));
};

/**
 * Turn a DOM property's camel-case name into its CSS property's: `minWidth` into `min-width`.
 *
 * @param name The name.
 * @returns The property.
 */
const kebabOf = (name: string): string => {
  const written: string[] = [];

  for (const char of name) {
    written.push(char >= "A" && char <= "Z" ? `-${char.toLowerCase()}` : char);
  }

  return written.join("");
};

/**
 * The CSS a module's source writes, as one stylesheet, and each way it writes style that the
 * stylesheet cannot hold, refused.
 */
export interface ModuleCss {
  readonly css: string;
  readonly refused: readonly string[];
}

/**
 * Give each value a style property may be given as a module writes it: each text {@link textsOf}
 * reads in it, each expression read as the identifier `x`; a value the module computes from values
 * alone, with no text of its own (a number, a size it measured), as `x`, since it is no feature;
 * `undefined` for a value made of text the reader cannot read (`"oklch(" + v + ")"`), which is
 * refused, since its text could hold a feature.
 *
 * @param node The value.
 * @param bound The `const`s of the source.
 * @returns The values, `undefined` where they cannot be read.
 */
const styleValuesOf = (node: Node | undefined, bound: Bound): readonly string[] | undefined => {
  if (node === undefined) {
    return ["x"];
  }

  return textsOf(node, bound) ?? (madeOfText(node, bound) ? undefined : ["x"]);
};

/**
 * Each method that puts a node or text into an element, which a module may not call on a `style`
 * element it makes: its text is written through `textContent` alone.
 */
const childWriters: ReadonlySet<string> = new Set([
  "append",
  "appendChild",
  "insertAdjacentElement",
  "insertAdjacentText",
  "insertBefore",
  "prepend",
  "replaceChild",
  "replaceChildren",
]);

/**
 * Whether an expression is an element's `style`: `<expression>.style`.
 *
 * @param node The expression.
 * @returns Whether it is.
 */
const styleObject = (node: Node): boolean =>
  node.type === "MemberExpression" && !node.computed && nameOf(node.property) === "style";

/**
 * Each method that parses its argument as HTML into a document, by name, with the place of the
 * argument that holds the HTML.
 */
const htmlMethods: ReadonlyMap<string, number> = new Map([
  ["createContextualFragment", 0],
  ["insertAdjacentHTML", 1],
  ["parseFromString", 0],
  ["parseHTMLUnsafe", 0],
  ["setHTMLUnsafe", 0],
]);

/**
 * Each property whose assignment parses the value as HTML into a document.
 */
const htmlProperties: ReadonlySet<string> = new Set(["innerHTML", "outerHTML"]);

/**
 * Each name of the CSS object model a module styles through past the reader, refused wherever the
 * module names it: a constructed sheet (`CSSStyleSheet`, which `replace` and `replaceSync` alone
 * fill), a sheet adopted (`adoptedStyleSheets`), a rule put in a sheet (`insertRule`, `addRule`)
 * and a rule's selector written (`selectorText`).
 */
const cssomNames: ReadonlySet<string> = new Set([
  "CSSStyleSheet",
  "addRule",
  "adoptedStyleSheets",
  "insertRule",
  "selectorText",
]);

/**
 * A `style` element of an HTML fragment, its text the raw text up to its end tag, as HTML's
 * tokenizer reads a raw text element's.
 */
const styleElement = regex("<style(?:[\\t\\n\\f\\r /][^>]*)?>(?<text>[\\s\\S]*?)</style", "giu");

/**
 * A `style` attribute of a start tag of an HTML fragment, its value double-quoted, single-quoted
 * or unquoted. It is read wherever it stands, in a comment or another attribute's value too, so
 * the reader reads more than a parser would, never less.
 */
const styleAttribute = regex(
  "[\\t\\n\\f\\r /]style[\\t\\n\\f\\r ]*=[\\t\\n\\f\\r ]*(?:\"(?<double>[^\"]*)\"|'(?<single>[^']*)'|(?<bare>[^\\t\\n\\f\\r >]+))",
  "giu",
);

/**
 * Give the CSS an HTML fragment holds: each `style` element's text, and a rule `x{…}` of each
 * `style` attribute's declarations.
 *
 * @param html The fragment.
 * @returns The CSS, one sheet or rule each.
 */
const htmlCssOf = (html: string): readonly string[] => [
  ...[...html.matchAll(styleElement)].map((match) => match.groups?.["text"] ?? ""),
  ...[...html.matchAll(styleAttribute)].map(
    ({ groups }) => `x{${groups?.["double"] ?? groups?.["single"] ?? groups?.["bare"] ?? ""}}`,
  ),
];

/**
 * Give the CSS a module's source writes, as one stylesheet: the text of each `style` element it
 * makes (`createElement("style")`, its `textContent` written), and a rule `x{…}` of each property
 * it writes through an element's `style` (`style.minWidth = …`, `style.setProperty("zoom", …)`),
 * its value as written, each expression in it read as the identifier `x`: what the module computes,
 * a colour or a size, is no feature, and every selector, property, function and unit it writes is
 * its source's own; the CSS of HTML a module writes as a string literal (`innerHTML`, `outerHTML`,
 * `insertAdjacentHTML`, `setHTMLUnsafe` and the other parsers of {@link htmlMethods}), its `style`
 * elements' text and its `style` attributes; and each property it sets in an element's typed style
 * (`attributeStyleMap.set("<property>", …)`). Any other way to write style is refused, so this
 * grammar is the only one a module styles in: a computed property name, `cssText`, `style` written
 * whole, an alias of `style` or a destructuring of it, `Object.assign` onto it,
 * `setAttribute("style", …)`, HTML from anything but a string literal, any other reach of
 * `attributeStyleMap`, every name of {@link cssomNames}, a source the parser cannot read, a style
 * element's text from a value the reader cannot read or written but by `textContent =` (`+=`,
 * `innerText`, `innerHTML`, `append` and the other {@link childWriters}), and a style value that
 * holds text the reader cannot read whole.
 *
 * @param file The source's name, which the parser reads its language from.
 * @param source The source, a script.
 * @returns The stylesheet, and what is refused.
 */
export const moduleCssIn = (file: string, source: string): ModuleCss => {
  const { errors, program } = parseSync(file, source, { lang: "js" });
  const bound = boundIn(program);
  const sheets = new Set<string>();
  const written: string[] = [];
  const declarations: string[] = [];
  const refused: string[] = errors.map((error) => `${file}: parse error: ${error.message}`);
  const declared = (name: string, value: Node | undefined): void => {
    const values = styleValuesOf(value, bound);

    if (values === undefined) {
      refused.push(`${file}: the value of ${name} computed from text the reader cannot read`);
    } else {
      for (const each of values) {
        declarations.push(`${name}:${each}`);
      }
    }
  };
  const typedStyles = new WeakSet<Node>();
  const htmlWritten = (method: string, html: Node | undefined): void => {
    const text = stringOf(html);

    if (text === undefined) {
      refused.push(`${file}: HTML parsed by ${method} from a value, not a string literal`);
    } else {
      for (const css of htmlCssOf(text)) {
        written.push(css);
      }
    }
  };
  const styleWrittenWhole = (method: string, owner: Node, first: Node | undefined): void => {
    if (method === "setAttribute" && stringOf(first)?.toLowerCase() === "style") {
      refused.push(`${file}: style written through setAttribute("style")`);
    } else if (
      method === "assign" &&
      owner.type === "Identifier" &&
      owner.name === "Object" &&
      first !== undefined &&
      styleObject(first)
    ) {
      refused.push(`${file}: style written through Object.assign`);
    }
  };
  const propertySet = (method: string, property: Node | undefined, value: Node | undefined) => {
    const name = stringOf(property);

    if (name === undefined) {
      refused.push(`${file}: style written through ${method} with a computed property`);
    } else {
      declared(name, value);
    }
  };

  new Visitor({
    AssignmentExpression: (node) => {
      const { left: target } = node;

      if (target.type !== "MemberExpression") {
        return;
      }

      const member = target.computed ? stringOf(target.property) : nameOf(target.property);

      if (target.object.type === "Identifier" && sheets.has(target.object.name)) {
        const texts = textsOf(node.right, bound);

        if (member !== "textContent" || node.operator !== "=") {
          refused.push(
            `${file}: a style element's ${member ?? "computed property"} written with ${node.operator}`,
          );
        } else if (texts === undefined) {
          refused.push(`${file}: a style element's text from a value the reader cannot read`);
        } else {
          for (const text of texts) {
            written.push(text);
          }
        }
      } else if (member === "style") {
        refused.push(`${file}: an element's style written whole`);
      } else if (member !== undefined && htmlProperties.has(member)) {
        htmlWritten(member, node.right);
      } else if (styleObject(target.object)) {
        if (member === undefined || member === "cssText") {
          refused.push(`${file}: style written as ${member ?? "a computed property"}`);
        } else {
          declared(kebabOf(member), node.right);
        }
      }
    },
    CallExpression: (node) => {
      const { callee } = node;
      const method = callee.type === "MemberExpression" ? nameOf(callee.property) : undefined;
      const [first, second] = node.arguments;

      if (callee.type !== "MemberExpression") {
        return;
      }

      const htmlAt = method === undefined ? undefined : htmlMethods.get(method);
      const typedStyle =
        method === "set" &&
        callee.object.type === "MemberExpression" &&
        !callee.object.computed &&
        nameOf(callee.object.property) === "attributeStyleMap";

      if (typedStyle) {
        typedStyles.add(callee.object);
      }

      if (
        method !== undefined &&
        childWriters.has(method) &&
        callee.object.type === "Identifier" &&
        sheets.has(callee.object.name)
      ) {
        refused.push(`${file}: a style element's text written through ${method}`);
      } else if (htmlAt !== undefined) {
        htmlWritten(method ?? "", node.arguments[htmlAt]);
      } else if (typedStyle || (method === "setProperty" && styleObject(callee.object))) {
        propertySet(method, first, second);
      } else if (method === "setAttribute" || method === "assign") {
        styleWrittenWhole(method, callee.object, first);
      }
    },
    Identifier: (node) => {
      if (cssomNames.has(node.name)) {
        refused.push(`${file}: ${node.name}`);
      }
    },
    MemberExpression: (node) => {
      const member = node.computed ? stringOf(node.property) : nameOf(node.property);

      if (member === "attributeStyleMap" && !typedStyles.has(node)) {
        refused.push(`${file}: attributeStyleMap reached but to set a property`);
      }
    },
    VariableDeclarator: (node) => {
      if (node.init !== null && styleObject(node.init)) {
        refused.push(`${file}: an alias of an element's style`);
      }

      if (
        node.id.type === "ObjectPattern" &&
        node.id.properties.some(
          (property) => property.type === "Property" && nameOf(property.key) === "style",
        )
      ) {
        refused.push(`${file}: a destructuring of an element's style`);
      }

      if (node.id.type !== "Identifier" || node.init === null) {
        return;
      }

      const { init } = node;

      if (
        init.type === "CallExpression" &&
        init.callee.type === "MemberExpression" &&
        nameOf(init.callee.property) === "createElement" &&
        stringOf(init.arguments[0]) === "style"
      ) {
        sheets.add(node.id.name);
      }
    },
  }).visit(program);

  return { css: [...written, `x{${declarations.join(";")}}`].join("\n"), refused };
};

/**
 * A regular expression's modifier group in its pattern's text: `(?i:`, `(?-m:`, `(?s-i:`.
 */
const modifierGroup = regex("\\(\\?-?[ims]+(?:-[ims]+)?:", "u");

/**
 * A regular expression's named group in its pattern's text: `(?<name>`.
 */
const namedGroup = regex("\\(\\?<[A-Za-z_$]", "u");

/**
 * Give the syntax a regular expression's pattern and flags use, by their keys in the data: a
 * lookbehind, a modifier (`(?i:…)`), a named group, and the `d`, `s` and `v` flags.
 *
 * @param pattern The pattern.
 * @param flags The flags.
 * @returns The keys.
 */
const patternKeys = (pattern: string, flags: string): readonly string[] => [
  ...(pattern.includes("(?<=") || pattern.includes("(?<!")
    ? ["javascript.regular_expressions.lookbehind_assertion"]
    : []),
  ...(modifierGroup.test(pattern) ? ["javascript.regular_expressions.modifier"] : []),
  ...(namedGroup.test(pattern) ? ["javascript.regular_expressions.named_capturing_group"] : []),
  ...(flags.includes("d") ? ["javascript.builtins.RegExp.hasIndices"] : []),
  ...(flags.includes("s") ? ["javascript.builtins.RegExp.dotAll"] : []),
  ...(flags.includes("v") ? ["javascript.builtins.RegExp.unicodeSets"] : []),
];

/**
 * The data's key of each logical assignment operator.
 */
const assignments: ReadonlyMap<string, string> = new Map([
  ["&&=", "javascript.operators.logical_and_assignment"],
  ["??=", "javascript.operators.nullish_coalescing_assignment"],
  ["||=", "javascript.operators.logical_or_assignment"],
]);

/**
 * Give each name a binding of a pattern declares.
 *
 * @param pattern The pattern.
 * @returns The names.
 */
const boundBy = (pattern: Node | null): readonly string[] => {
  if (pattern?.type === "Identifier") {
    return [pattern.name];
  }

  if (pattern?.type === "ObjectPattern") {
    return pattern.properties.flatMap((property) =>
      boundBy(property.type === "RestElement" ? property.argument : property.value),
    );
  }

  if (pattern?.type === "ArrayPattern") {
    return pattern.elements.flatMap((element) => boundBy(element));
  }

  if (pattern?.type === "AssignmentPattern") {
    return boundBy(pattern.left);
  }

  return pattern?.type === "RestElement" ? boundBy(pattern.argument) : [];
};

/**
 * Give an expression without what only types or groups it: parentheses, `as`, `satisfies`, `!` and
 * a `<T>` assertion, none of which changes the value.
 *
 * @param node The expression.
 * @returns The expression inside them.
 */
const bare = (node: Node): Node => {
  if (
    node.type === "ParenthesizedExpression" ||
    node.type === "TSAsExpression" ||
    node.type === "TSSatisfiesExpression" ||
    node.type === "TSNonNullExpression" ||
    node.type === "TSTypeAssertion"
  ) {
    return bare(node.expression);
  }

  return node;
};

/**
 * Give the expressions a value may be, where an expression chooses among them: a sequence's last,
 * each branch of a conditional or of a logical expression; any other expression is itself.
 *
 * @param node The expression, bare.
 * @returns The expressions, bare.
 */
const choicesOf = (node: Node): readonly Node[] => {
  if (node.type === "SequenceExpression") {
    const last = node.expressions.at(-1);

    return last === undefined ? [] : choicesOf(bare(last));
  }

  if (node.type === "ConditionalExpression") {
    return [...choicesOf(bare(node.consequent)), ...choicesOf(bare(node.alternate))];
  }

  if (node.type === "LogicalExpression") {
    return [...choicesOf(bare(node.left)), ...choicesOf(bare(node.right))];
  }

  return [node];
};

/**
 * The names a script reaches the global object by, whose members are globals: `window.fetch` is
 * `fetch`.
 */
const globalObjects: ReadonlySet<string> = new Set(["frames", "globalThis", "self", "window"]);

/**
 * Give the features a script's source uses that the data holds by key: its syntax (a class's
 * private names and static parts, a logical assignment, optional chaining and `??`, a `using`
 * declaration, a numeric separator, a regular expression's lookbehind, modifiers, named groups and
 * flags, whether it is a literal or made from a pattern's text by `new RegExp`, `RegExp(…)` or a
 * maker arkregex exports (`regex(…)`, `regex.as(…)`), each of which compiles its text as `new
 * RegExp` does; a brand check, `#x in o`, is a binary expression whose left is a private name,
 * which the parser's `BinaryExpression` type leaves out, as its `PrivateInExpression`), and each
 * global it names that it does not declare itself, a JavaScript built-in, a DOM interface or
 * function, or a member of `Window`, with each static member it reads of one; and each name the
 * data has no entry for, under `unknown`, so a key this function writes is one the data has. A
 * prototype's member, which the source does not say the owner of, is held by the runs the suites
 * drive the code in, in a realm without the members the floor lacks. A global is reached by its
 * name or as a member of the global object (`window.fetch`, `globalThis["Promise"]`), through any
 * cast or parentheses; a `const` the source declares once, bound to a global's own name or member
 * chain (`const P = Promise`, `const w = window`), is that global, so each use through it (`P.try`,
 * `new P`, `instanceof P`, `w.fetch`) is judged as the global's; every other reach of a global with
 * members of its own is refused, so no static member escapes the check: a destructuring of it, a
 * computed member of it, its binding to any other name (a `let` or a `var`, an assignment, a name
 * the source declares more than once), a member read of an expression that may be it (`(0,
 * Promise).try`, `(a || Promise).try`), and its reach through `Reflect` or
 * `Object.getOwnPropertyDescriptor`.
 *
 * @param file The source's name, which the parser reads its language from.
 * @param source The source, a script or a module.
 * @returns The keys used, each once, sorted, with any parse error as one more.
 */
export const keysIn = (file: string, source: string): readonly string[] => {
  const { errors, program } = parseSync(file, source);
  const found = new Set<string>(errors.map((error) => `parse error: ${error.message}`));
  const declared = new Set<string>();
  const declarations = new Map<string, number>();
  const aliases = new Map<string, string>();
  const keys = new WeakSet<Node>();
  const builtins = bcd.javascript["builtins"] ?? {};
  const { api } = bcd;
  const windowMembers = api["Window"] ?? {};
  const globalKey = (name: string): string | undefined => {
    if (builtins[name] !== undefined) {
      return `javascript.builtins.${name}`;
    }

    if (api[name] !== undefined) {
      return `api.${name}`;
    }

    return windowMembers[name] === undefined ? undefined : `api.Window.${name}`;
  };

  const globalNamed = (written: Node): string | undefined => {
    const node = bare(written);

    if (node.type === "Identifier") {
      return aliases.get(node.name) ?? (declared.has(node.name) ? undefined : node.name);
    }

    if (node.type !== "MemberExpression") {
      return undefined;
    }

    const holder = globalNamed(node.object);
    const member = node.computed ? stringOf(node.property) : nameOf(node.property);

    return holder !== undefined && globalObjects.has(holder) ? member : undefined;
  };
  const ownerNamed = (named: string | undefined): string | undefined => {
    const key = named === undefined ? undefined : globalKey(named);

    if (named !== undefined && globalObjects.has(named)) {
      return named;
    }

    const entry = key === undefined || key.startsWith("api.Window.") ? undefined : entryOf(key);

    return entry !== undefined && childrenOf(entry).length > 0 ? key : undefined;
  };

  const declare = (name: string): void => {
    declared.add(name);
    declarations.set(name, (declarations.get(name) ?? 0) + 1);
  };
  const patternMakers = new Set<string>();
  const patternMade = (callee: Node, written: readonly Node[]): void => {
    const maker = bare(callee);
    const named =
      maker.type === "MemberExpression" && !maker.computed && nameOf(maker.property) === "as"
        ? bare(maker.object)
        : maker;

    if (
      named.type === "Identifier" &&
      (patternMakers.has(named.name) || (named.name === "RegExp" && !declared.has("RegExp")))
    ) {
      const [text, flags] = written;

      for (const key of patternKeys(stringOf(text) ?? "", stringOf(flags) ?? "")) {
        found.add(key);
      }
    }
  };

  new Visitor({
    ArrowFunctionExpression: (node) => {
      for (const parameter of node.params) {
        for (const name of boundBy(parameter)) {
          declare(name);
        }
      }
    },
    CatchClause: (node) => {
      for (const name of boundBy(node.param)) {
        declare(name);
      }
    },
    ClassDeclaration: (node) => {
      for (const name of boundBy(node.id)) {
        declare(name);
      }
    },
    FunctionDeclaration: (node) => {
      for (const name of [
        ...boundBy(node.id),
        ...node.params.flatMap((parameter) => boundBy(parameter)),
      ]) {
        declare(name);
      }
    },
    FunctionExpression: (node) => {
      for (const name of [
        ...boundBy(node.id),
        ...node.params.flatMap((parameter) => boundBy(parameter)),
      ]) {
        declare(name);
      }
    },
    ImportDeclaration: (node) => {
      if (node.source.value === "arkregex") {
        for (const specifier of node.specifiers) {
          patternMakers.add(specifier.local.name);
        }
      }
    },
    ImportSpecifier: (node) => {
      declare(node.local.name);
    },
    TSEnumDeclaration: (node) => {
      declare(node.id.name);
    },
    TSInterfaceDeclaration: (node) => {
      declare(node.id.name);
    },
    TSTypeAliasDeclaration: (node) => {
      declare(node.id.name);
    },
    VariableDeclarator: (node) => {
      for (const name of boundBy(node.id)) {
        declare(name);
      }
    },
  }).visit(program);

  new Visitor({
    VariableDeclaration: (node) => {
      for (const declarator of node.kind === "const" ? node.declarations : []) {
        const named = declarator.init === null ? undefined : globalNamed(declarator.init);

        if (
          declarator.id.type === "Identifier" &&
          declarations.get(declarator.id.name) === 1 &&
          named !== undefined &&
          (globalObjects.has(named) || globalKey(named) !== undefined)
        ) {
          aliases.set(declarator.id.name, named);
        }
      }
    },
  }).visit(program);

  new Visitor({
    AssignmentExpression: (node) => {
      const key = assignments.get(node.operator);
      const owner = ownerNamed(globalNamed(node.right));

      if (key !== undefined) {
        found.add(key);
      }

      if (owner !== undefined) {
        found.add(`refused: ${owner} bound to a name`);
      }
    },
    BinaryExpression: (node) => {
      const left: { readonly type: string } = node.left;

      if (node.operator === "in" && left.type === "PrivateIdentifier") {
        found.add("javascript.classes.private_class_fields_in");
      }
    },
    CallExpression: (node) => {
      const callee = bare(node.callee);
      const [first] = node.arguments;

      patternMade(callee, node.arguments);
      const via =
        callee.type === "MemberExpression" && !callee.computed
          ? `${globalNamed(callee.object) ?? ""}.${nameOf(callee.property) ?? ""}`
          : "";
      const owner = first === undefined ? undefined : ownerNamed(globalNamed(first));

      if (
        owner !== undefined &&
        (via.startsWith("Reflect.") ||
          via === "Object.getOwnPropertyDescriptor" ||
          via === "Object.getOwnPropertyDescriptors")
      ) {
        found.add(`refused: ${owner} reached through ${via}`);
      }
    },
    ChainExpression: () => {
      found.add("javascript.operators.optional_chaining");
    },
    ExportSpecifier: (node) => {
      keys.add(node.local);
      keys.add(node.exported);
    },
    Identifier: (node) => {
      const named = keys.has(node) ? undefined : globalNamed(node);
      const key = named === undefined ? undefined : globalKey(named);

      if (key !== undefined) {
        found.add(key);
      }
    },
    Literal: (node) => {
      if ("regex" in node) {
        for (const key of patternKeys(node.regex.pattern, node.regex.flags)) {
          found.add(key);
        }
      }

      if (Predicate.isNumber(node.value) && node.raw?.includes("_") === true) {
        found.add("javascript.grammar.numeric_separators");
      }
    },
    LogicalExpression: (node) => {
      if (node.operator === "??") {
        found.add("javascript.operators.nullish_coalescing");
      }
    },
    MemberExpression: (node) => {
      if (!node.computed) {
        keys.add(node.property);
      }

      const member = node.computed ? stringOf(node.property) : nameOf(node.property);
      const named = globalNamed(node.object);
      const chosen = choicesOf(bare(node.object));

      if (chosen.length !== 1 || chosen[0] !== bare(node.object)) {
        for (const choice of chosen) {
          const owner = ownerNamed(globalNamed(choice));

          if (owner !== undefined) {
            found.add(`refused: a member of ${owner} read through an expression`);
          }
        }
      }

      if (named !== undefined && globalObjects.has(named)) {
        const key = member === undefined ? undefined : globalKey(member);

        found.add(key ?? (member === undefined ? `refused: a computed member of ${named}` : ""));

        return;
      }

      const ownerKey = named === undefined ? undefined : globalKey(named);

      if (ownerKey === undefined) {
        return;
      }

      if (member === undefined) {
        found.add(`refused: a computed member of ${ownerKey}`);

        return;
      }

      for (const key of [`${ownerKey}.${member}_static`, `${ownerKey}.${member}`]) {
        if (compatOf(key) !== undefined) {
          found.add(key);

          return;
        }
      }
    },
    MethodDefinition: (node) => {
      keys.add(node.key);

      if (node.key.type === "PrivateIdentifier") {
        found.add("javascript.classes.private_class_methods");
      }
    },
    NewExpression: (node) => {
      patternMade(node.callee, node.arguments);
    },
    Property: (node) => {
      if (!node.computed) {
        keys.add(node.key);
      }
    },
    PropertyDefinition: (node) => {
      keys.add(node.key);

      if (node.key.type === "PrivateIdentifier") {
        found.add("javascript.classes.private_class_fields");
      }

      if (node.static) {
        found.add("javascript.classes.static.class_fields");
      }
    },
    StaticBlock: () => {
      found.add("javascript.classes.static.initialization_blocks");
    },
    TSMethodSignature: (node) => {
      keys.add(node.key);
    },
    TSPropertySignature: (node) => {
      keys.add(node.key);
    },
    TSTypeReference: (node) => {
      keys.add(node.typeName);
    },
    VariableDeclaration: (node) => {
      if (node.kind === "using") {
        found.add("javascript.statements.using");
      } else if (node.kind === "await using") {
        found.add("javascript.statements.await_using");
      }
    },
    VariableDeclarator: (node) => {
      const named = node.init === null ? undefined : globalNamed(node.init);
      const key = named === undefined ? undefined : globalKey(named);

      const owner = ownerNamed(named);

      if (node.id.type !== "Identifier" && (key !== undefined || globalObjects.has(named ?? ""))) {
        found.add(`refused: a destructuring of ${key ?? named ?? ""}`);
      } else if (
        owner !== undefined &&
        !(node.id.type === "Identifier" && aliases.has(node.id.name))
      ) {
        found.add(`refused: ${owner} bound to a name`);
      }
    },
  }).visit(program);

  found.delete("");

  return [...found]
    .map((key) =>
      key.startsWith("parse error") || key.startsWith("refused") || compatOf(key) !== undefined
        ? key
        : `unknown ${key}`,
    )
    .toSorted();
};

/**
 * The data's key of each CSS function `#plate/test/css-features.ts` reads whose name the data
 * gives more than one entry, or none under its own name.
 */
const functionKeys: ReadonlyMap<string, string> = new Map([
  ["calc()", "css.types.calc"],
  ["fit-content()", "css.properties.grid-template-columns.fit-content"],
  ["format()", "css.at-rules.font-face.src"],
  ["hsla()", "css.types.color.hsl"],
  ["inset()", "css.types.basic-shape.inset"],
  ["minmax()", "css.properties.grid-template-columns.minmax"],
  ["polygon()", "css.types.basic-shape.polygon"],
  ["rem()", "css.types.rem"],
  ["repeat()", "css.properties.grid-template-columns.repeat"],
  ["rgba()", "css.types.color.rgb"],
  ["scroll()", "css.properties.animation-timeline.scroll"],
  ["type()", "css.types.type"],
]);

/**
 * The data's key of each CSS unit whose entry is not `css.types.length.<unit>`.
 */
const unitKeys: ReadonlyMap<string, string> = new Map([
  ...["cqb", "cqh", "cqi", "cqmax", "cqmin", "cqw"].map(
    (unit) => [unit, "css.types.length.container_query_length_units"] as const,
  ),
  ...["dvb", "dvh", "dvi", "dvmax", "dvmin", "dvw"].map(
    (unit) => [unit, "css.types.length.viewport_percentage_units_dynamic"] as const,
  ),
  ...["lvb", "lvh", "lvi", "lvmax", "lvmin", "lvw"].map(
    (unit) => [unit, "css.types.length.viewport_percentage_units_large"] as const,
  ),
  ...["svb", "svh", "svi", "svmax", "svmin", "svw"].map(
    (unit) => [unit, "css.types.length.viewport_percentage_units_small"] as const,
  ),
  ...["deg", "grad", "rad", "turn"].map((unit) => [unit, `css.types.angle.${unit}`] as const),
  ...["dpcm", "dpi", "dppx", "x"].map((unit) => [unit, `css.types.resolution.${unit}`] as const),
  ["fr", "css.types.flex"],
  ["ms", "css.types.time"],
  ["px", "css.types.length"],
  ["s", "css.types.time"],
]);

/**
 * Give the entries under `css.types` named by a function's name, each by its key.
 *
 * @param node The node to look under.
 * @param path Its key.
 * @param name The function's name.
 * @returns The keys.
 */
const typesNamed = (node: Identifier, path: string, name: string): readonly string[] =>
  childrenOf(node).flatMap(([key, child]) => [
    ...(key.toLowerCase() === name && child.__compat !== undefined ? [`${path}.${key}`] : []),
    ...typesNamed(child, `${path}.${key}`, name),
  ]);

/**
 * Give the data's key of a CSS feature `#plate/test/css-features.ts` reads.
 *
 * @param feature The feature.
 * @returns Its key, `undefined` where the data names it under no single key.
 */
export const cssKeyOf = (feature: string): string | undefined => {
  const named = new Map([
    ["&", "css.selectors.nesting"],
    [":not(…, …)", "css.selectors.not.selector_list"],
    [":nth-child(… of S)", "css.selectors.nth-child.of_syntax"],
    [":nth-last-child(… of S)", "css.selectors.nth-last-child.of_syntax"],
    ["@import … layer()", "css.at-rules.import.layer"],
    ["@media (range)", "css.at-rules.media.range_syntax"],
    ["property --*", "css.properties.custom-property"],
  ]).get(feature);

  if (named !== undefined) {
    return named;
  }

  if (feature.startsWith("<")) {
    return `mathml.elements.${feature.slice(1, -1)}`;
  }

  if (feature.startsWith("descriptor @")) {
    return `css.at-rules.${feature.slice("descriptor @".length).replace(" ", ".")}`;
  }

  if (feature.startsWith("property ")) {
    return `css.properties.${feature.slice("property ".length)}`;
  }

  if (feature.startsWith(":")) {
    return `css.selectors.${feature.replaceAll(":", "").replace("()", "")}`;
  }

  if (feature.startsWith("@")) {
    return `css.at-rules.${feature.slice(1)}`;
  }

  if (feature.endsWith("()")) {
    const candidates = typesNamed(bcd.css["types"] ?? {}, "css.types", feature.slice(0, -2));

    return functionKeys.get(feature) ?? (candidates.length === 1 ? candidates[0] : undefined);
  }

  return unitKeys.get(feature) ?? `css.types.length.${feature}`;
};

/**
 * Give the features a script's source uses that the floor lacks, by their keys, as {@link keysIn}
 * reads them: each key the data holds and the floor does not fully support, each name the data has
 * no entry for, and any parse error.
 *
 * @param file The source's name, which the parser reads its language from.
 * @param source The source.
 * @returns The keys, sorted.
 */
export const lackedIn = (file: string, source: string): readonly string[] =>
  keysIn(file, source).filter((key) => {
    const compat = compatOf(key);

    return compat === undefined || !atFloor(compat);
  });

/**
 * Give each member of {@link partialMembers} a script's source may reach, by name, since a
 * prototype's member names no owner in the source: an interface or a member of `Window` it names
 * as a global, and any other member it reads or calls by its name (`event.repeat`, and as well
 * `"ab".repeat(2)`, which no reader tells apart without the value's type).
 *
 * @param file The source's name, which the parser reads its language from.
 * @param source The source.
 * @returns Each member, `<file>: <path>`, once, in the order of {@link partialMembers}.
 */
export const partialReachedIn = (file: string, source: string): readonly string[] => {
  const { program } = parseSync(file, source);
  const names = new Set<string>();
  const members = new Set<string>();

  new Visitor({
    Identifier: (node) => {
      names.add(node.name);
    },
    MemberExpression: (node) => {
      const member = node.computed ? stringOf(node.property) : nameOf(node.property);

      if (member !== undefined) {
        members.add(member);
      }
    },
  }).visit(program);

  return partialMembers.flatMap((entry) => {
    const [path = ""] = entry.split(":");
    const parts = path.split(".");
    const last = parts.at(-1) ?? "";
    const reached =
      parts.length === 1 || parts[0] === "Window" ? names.has(last) : members.has(last);

    return reached ? [`${file}: ${path}`] : [];
  });
};

/**
 * Give the CSS features a stylesheet uses that the floor lacks, as `#plate/test/css-features.ts`
 * reads them: `open <feature>` for a use nothing guards, `guarded <feature>` for one an `@supports`
 * or an earlier declaration guards, and `unkeyed <feature>` for one the data names under no key of
 * its own.
 *
 * @param css The stylesheet.
 * @returns The uses, each once, sorted.
 */
export const lackedCssIn = (css: string): readonly string[] => {
  const lacked = new Set<string>();

  for (const { feature, guarded } of cssUsesIn(css)) {
    const key = cssKeyOf(feature);
    const compat = key === undefined ? undefined : compatOf(key);

    if (compat === undefined) {
      lacked.add(`unkeyed ${feature}`);
    } else if (!atFloor(compat)) {
      lacked.add(`${guarded ? "guarded" : "open"} ${feature}`);
    }
  }

  return [...lacked].toSorted();
};

/**
 * A package of the workspace, as the closure reads it: its folder and its two maps.
 */
interface WorkspacePackage {
  readonly folder: string;
  readonly imports: Readonly<Record<string, unknown>>;
  readonly exports: Readonly<Record<string, unknown>>;
}

/**
 * A package's manifest, as the closure reads it: its name, and its `"imports"` and `"exports"`
 * maps, each target a path or the targets of conditions, by condition.
 */
const Manifest = Schema.Struct({
  exports: Schema.optionalKey(Schema.Record(Schema.String, Schema.Unknown)),
  imports: Schema.optionalKey(Schema.Record(Schema.String, Schema.Unknown)),
  name: Schema.String,
});

/**
 * The conditions a module the island runs is resolved under, in the order a browser's bundler tries
 * them: the island runs in a page, so `browser` before `default`.
 */
const islandConditions: readonly string[] = ["browser", "import", "default"];

/**
 * Give the path a map's target names under the island's conditions.
 *
 * @param target The target.
 * @returns The path, `undefined` where no condition the island meets is written.
 */
const targetPathOf = (target: unknown): string | undefined => {
  if (Predicate.isString(target)) {
    return target;
  }

  const condition = islandConditions.find((each) => Predicate.hasProperty(target, each));

  return condition === undefined || !Predicate.hasProperty(target, condition)
    ? undefined
    : targetPathOf(target[condition]);
};

/**
 * Give the target a map gives a specifier: its own key's, or a `*` key's whose prefix and suffix
 * hold it, with the part `*` stands for put into the target's `*`.
 *
 * @param map The map.
 * @param specifier The specifier, as the map's keys write it.
 * @returns The path, relative to the package's folder, `undefined` where the map names none.
 */
const mappedPathOf = (
  map: Readonly<Record<string, unknown>>,
  specifier: string,
): string | undefined => {
  const own = map[specifier];

  if (own !== undefined) {
    return targetPathOf(own);
  }

  for (const [key, target] of Object.entries(map)) {
    const [prefix, suffix, ...more] = key.split("*");

    if (
      prefix !== undefined &&
      suffix !== undefined &&
      more.length === 0 &&
      specifier.startsWith(prefix) &&
      specifier.endsWith(suffix) &&
      specifier.length >= prefix.length + suffix.length
    ) {
      const path = targetPathOf(target);

      return path?.replace("*", specifier.slice(prefix.length, specifier.length - suffix.length));
    }
  }

  return undefined;
};

/**
 * The prefix of the specifier of a package of qti-pie's workspace.
 */
const workspaceScope = "@qti-pie/";

/**
 * Read the packages of qti-pie's workspace, each a folder of the folder plate's sits in, by name.
 *
 * @param packages The folder of the workspace's packages.
 * @returns Each package, by its name.
 */
const workspacePackagesIn = (packages: string): ReadonlyMap<string, WorkspacePackage> =>
  new Map(
    readdirSync(packages, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .flatMap((entry) => {
        const folder = nodePath.join(packages, entry.name);
        const manifest = nodePath.join(folder, "package.json");

        if (!existsSync(manifest)) {
          return [];
        }

        const read = Schema.decodeUnknownSync(Schema.fromJsonString(Manifest))(
          readFileSync(manifest, "utf-8"),
        );

        return [
          [
            read.name,
            { exports: read.exports ?? {}, folder, imports: read.imports ?? {} },
          ] as const,
        ];
      }),
  );

/**
 * Give every module of qti-pie's workspace some modules reach, the modules themselves among them:
 * each one a module imports or re-exports by a specifier its own package's `"imports"` map names
 * (`#plate/…`, `#crust/…`) or by a workspace package's name and a subpath its `"exports"` map names
 * (`@qti-pie/processing/value.ts`), resolved under the conditions a browser's bundler meets, its
 * value imports alone, since a type-only import or export runs nothing, and so on until none is
 * new. A dependency outside the workspace is not followed; a specifier of the workspace's that no
 * map names is refused, since its module could not be checked.
 *
 * @param entries The modules to start from, by their paths, each in a package of the workspace.
 * @param packages The folder of the workspace's packages.
 * @returns The modules reached, by their paths, sorted.
 * @throws {Error} Where a module imports a specifier of the workspace's that no map names.
 */
export const importClosure = (entries: readonly string[], packages: string): readonly string[] => {
  const workspace = workspacePackagesIn(packages);
  const owners = [...workspace.values()];
  const ownerOf = (file: string): WorkspacePackage | undefined =>
    owners.find(({ folder }) => file.startsWith(`${folder}${nodePath.sep}`));
  const reached = new Set<string>();
  const waiting = [...entries];
  const resolved = (file: string, specifier: string): string | undefined => {
    const owner = ownerOf(file);

    if (specifier.startsWith("#") && owner !== undefined) {
      const path = mappedPathOf(owner.imports, specifier);

      return path === undefined ? undefined : nodePath.join(owner.folder, path);
    }

    const named = [...workspace.entries()].find(
      ([name]) => specifier === name || specifier.startsWith(`${name}/`),
    );

    if (named === undefined) {
      return undefined;
    }

    const [name, target] = named;
    const path = mappedPathOf(target.exports, `.${specifier.slice(name.length)}`);

    return path === undefined ? undefined : nodePath.join(target.folder, path);
  };

  for (let file = waiting.pop(); file !== undefined; file = waiting.pop()) {
    if (reached.has(file)) {
      continue;
    }

    reached.add(file);

    const { program } = parseSync(file, readFileSync(file, "utf-8"));

    for (const statement of program.body) {
      const specifier =
        (statement.type === "ImportDeclaration" && statement.importKind !== "type") ||
        ((statement.type === "ExportNamedDeclaration" ||
          statement.type === "ExportAllDeclaration") &&
          statement.exportKind !== "type")
          ? statement.source?.value
          : undefined;

      if (specifier === undefined) {
        continue;
      }

      const path = resolved(file, specifier);

      if (path !== undefined) {
        waiting.push(path);
      } else if (specifier.startsWith("#") || specifier.startsWith(workspaceScope)) {
        throw new Error(
          `${file} imports ${specifier}, which no "imports" or "exports" map of qti-pie's workspace names: name it in its package's map, so the closure can follow it.`,
        );
      }
    }
  }

  return [...reached].toSorted();
};
