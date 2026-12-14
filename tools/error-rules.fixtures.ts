/**
 * The workspace plugin's error rules held to their cases by oxlint's rule tester, each case a form
 * the rule's documentation names:
 *
 * - `no-bare-error` refuses `new` of a built-in error constructor and a class extending one, read by
 *   its name or from a global object (`globalThis`, `global`, `self`, `window`) by its name or a
 *   written string, and admits a tagged error, another global's constructor and a member it cannot
 *   name;
 * - `no-built-in-try-catch` refuses a `try` with a `catch` and admits one with a `finally` alone;
 * - `throw-new-error` refuses an error's name called without `new` and fixes it by writing `new`
 *   before the call where `new` would construct the call's callee, a name or a member read plainly,
 *   and reports without a fix a call in an `extends` clause, a callee read through a call
 *   (`getFactory().FooError()`, before which `new` constructs `getFactory`) and an optional call or
 *   link, which no `new` may precede; Effect's tagged error factories and a decorator pass.
 *
 * @module
 */
import { RuleTester } from "oxlint/plugins-dev";
import noBareError from "#tools/no-bare-error.ts";
import noBuiltInTryCatch from "#tools/no-built-in-try-catch.ts";
import throwNewError from "#tools/throw-new-error.ts";

/**
 * The cases a rule tester runs, by what its `run` takes.
 */
type TestCases = Parameters<RuleTester["run"]>[2];

/**
 * A rule's cases, kept read-only: the tester is handed copies of the lists.
 */
interface Cases {
  readonly invalid: readonly TestCases["invalid"][number][];
  readonly valid: readonly TestCases["valid"][number][];
}

/**
 * A module the cases stand in, one of plate's, where `no-bare-error` is on.
 */
const filename = "/qti-pie/packages/plate/src/planted.ts";

/**
 * A case the rule admits.
 *
 * @param code The module's text.
 * @returns The case.
 */
const valid = (code: string) => ({ code, filename });

/**
 * A case `no-bare-error` refuses once, naming the constructor as the code reads it.
 *
 * @param name The constructor, as the report names it.
 * @param code The module's text.
 * @returns The case.
 */
const bare = (name: string, code: string) => ({
  code,
  errors: [{ data: { name }, messageId: "noBareError" }],
  filename,
});

/**
 * A case `no-built-in-try-catch` refuses once.
 *
 * @param code The module's text.
 * @returns The case.
 */
const caught = (code: string) => ({
  code,
  errors: [{ messageId: "noBuiltInTryCatch" }],
  filename,
});

/**
 * A case `throw-new-error` refuses once, with the text its fix writes, or none where it offers
 * none.
 *
 * @param code The module's text.
 * @param output The text the fix writes, or null where there is no fix.
 * @returns The case.
 */
const unconstructed = (code: string, output: string | null) => ({
  code,
  errors: [{ messageId: "throwNewError" }],
  filename,
  output,
});

RuleTester.describe = (_suite, run) => {
  run();
};

RuleTester.it = (_name, run) => {
  run();
};

/**
 * `no-bare-error`'s cases.
 */
const bareCases: Cases = {
  invalid: [
    bare("Error", 'throw new Error("refused");'),
    bare("TypeError", "export class Refused extends TypeError {}"),
    bare("globalThis.Error", 'throw new globalThis.Error("refused");'),
    bare("window.TypeError", 'throw new window.TypeError("refused");'),
    bare("self.RangeError", 'throw new self["RangeError"]("refused");'),
    bare("global.SyntaxError", 'throw new global.SyntaxError("refused");'),
    bare("globalThis.Error", "export class Refused extends globalThis.Error {}"),
    bare("window.Error", 'export const Refused = class extends window["Error"] {};'),
  ],
  valid: [
    valid('export class Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}'),
    valid("throw new Refused();"),
    valid("export const map = new globalThis.Map();"),
    valid("export const made = (name: string) => new globalThis[name]();"),
    valid('throw new errors.Error("refused");'),
  ],
};

/**
 * `no-built-in-try-catch`'s cases.
 */
const tryCases: Cases = {
  invalid: [
    caught("try { run(); } catch { recover(); }"),
    caught("try { run(); } catch (failure) { recover(failure); } finally { close(); }"),
  ],
  valid: [valid("try { run(); } finally { close(); }")],
} as const;

/**
 * `throw-new-error`'s cases.
 */
const throwCases: Cases = {
  invalid: [
    unconstructed("throw FooError();", "throw new FooError();"),
    unconstructed("throw errors.FooError();", "throw new errors.FooError();"),
    unconstructed("throw this.FooError();", "throw new this.FooError();"),
    unconstructed("throw getFactory().FooError();", null),
    unconstructed("throw errors?.FooError();", null),
    unconstructed("throw FooError?.();", null),
    unconstructed("export class Refused extends FooError() {}", null),
  ],
  valid: [
    valid("throw new FooError();"),
    valid('export class Refused extends Data.TaggedError("Refused") {}'),
    valid('export class Refused extends Schema.TaggedError<Refused>()("Refused", {}) {}'),
    valid("@LoggedError() export class Logged {}"),
    valid("throw made();"),
    valid("export const made = (name: string) => errors[name]();"),
  ],
};

new RuleTester().run("no-bare-error", noBareError, {
  invalid: [...bareCases.invalid],
  valid: [...bareCases.valid],
});

new RuleTester().run("no-built-in-try-catch", noBuiltInTryCatch, {
  invalid: [...tryCases.invalid],
  valid: [...tryCases.valid],
});

new RuleTester().run("throw-new-error", throwNewError, {
  invalid: [...throwCases.invalid],
  valid: [...throwCases.valid],
});

console.log(
  `error rules: ${[bareCases, tryCases, throwCases].reduce((count, cases) => count + cases.valid.length + cases.invalid.length, 0)} cases agree with the rules`,
);
