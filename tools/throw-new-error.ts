import { regex } from "arkregex";
import type { Context, NodeOf, Visitor } from "@bjornpagen/devtools/oxlint/rule";

/**
 * What a call calls: oxlint's own callee node.
 */
type Callee = NodeOf<"CallExpression">["callee"];

/**
 * The rule summary exposed by Oxlint configuration and editor tooling.
 */
const description =
  "Require `new` when creating an error, except through Effect's tagged error class factories.";

/**
 * The diagnostic: unicorn's, which this rule replaces.
 */
const message =
  "Require `new` when throwing an error. Using `new` ensures the error is correctly initialized.";

/**
 * The class factories whose call names an error but builds a class, each its object and member as
 * written: `Data.TaggedError(tag)`, which oxc's rule exempts itself, and
 * `Schema.TaggedError<Self>()`, which it does not.
 */
const factories: ReadonlySet<string> = new Set(["Data.TaggedError", "Schema.TaggedError"]);

/**
 * Decide whether a callee is one of Effect's tagged error class factories.
 *
 * @param callee - The call's callee.
 * @returns Whether it is `Data.TaggedError` or `Schema.TaggedError`.
 */
const isFactory = (callee: Callee): boolean =>
  callee.type === "MemberExpression" &&
  !callee.computed &&
  callee.object.type === "Identifier" &&
  callee.property.type === "Identifier" &&
  factories.has(`${callee.object.name}.${callee.property.name}`);

/**
 * Decide whether a name is an error's: at least five characters, an ASCII capital first, and
 * `Error` last, as oxc's rule decides it.
 *
 * @param name - The called name.
 * @returns Whether it names an error.
 */
const isErrorName = (name: string): boolean =>
  name.length >= 5 && regex("^[A-Z]", "u").test(name) && name.endsWith("Error");

/**
 * Decide whether a call is made by an error's name: an identifier's, or a non-computed member's
 * property. Any other callee, a call or a computed member, names nothing, as oxc reads it.
 *
 * @param callee - The call's callee.
 * @returns Whether its name is an error's.
 */
const callsErrorName = (callee: Callee): boolean => {
  if (callee.type === "Identifier") {
    return isErrorName(callee.name);
  }

  return (
    callee.type === "MemberExpression" &&
    !callee.computed &&
    callee.property.type === "Identifier" &&
    isErrorName(callee.property.name)
  );
};

/**
 * Decide whether an expression reads its value plainly: an identifier or `this`, or a member of
 * one read through no call and no optional link.
 *
 * @param node - The expression.
 * @returns Whether it does.
 */
const readsPlainly = (node: Callee): boolean =>
  node.type === "Identifier" ||
  node.type === "ThisExpression" ||
  (node.type === "MemberExpression" && !node.optional && readsPlainly(node.object));

/**
 * Decide whether writing `new` before a call constructs what the call calls: its callee reads
 * plainly ({@link readsPlainly}) and the call is no optional one. `new` takes the first call it
 * meets as its own, so before `getFactory().FooError()` it constructs `getFactory`, and no
 * optional chain may follow it.
 *
 * @param node - The call.
 * @returns Whether `new` before it constructs its callee.
 */
const constructsCallee = (node: NodeOf<"CallExpression">): boolean =>
  !node.optional && readsPlainly(node.callee);

/**
 * Reports an error constructor called without `new`: oxlint's `unicorn/throw-new-error`, read as
 * oxc implements it (`crates/oxc_linter/src/rules/unicorn/throw_new_error.rs`), which exempts only
 * `Data.TaggedError`, with `Schema.TaggedError` exempt beside it. `Schema.TaggedError<Self>()` is a
 * class factory called once in an `extends` clause and never thrown, and the rule has no option to
 * exempt it. Its nodes are oxlint's own, typed by the toolchain's rule types, so the plugin is the
 * preset's `Plugin`.
 *
 * A call that is a decorator is no construction and is skipped. A call in an `extends` clause, and
 * one before which `new` would construct another callee ({@link constructsCallee}), is reported
 * without a fix, and every other is fixed by writing `new` before it.
 */
const throwNewError = {
  /**
   * @param context Oxlint rule context for reporting diagnostics.
   * @returns Visitor that inspects parsed call expressions.
   */
  create(context: Context): Visitor {
    return {
      CallExpression: (node) => {
        if (
          node.parent.type === "Decorator" ||
          isFactory(node.callee) ||
          !callsErrorName(node.callee)
        ) {
          return;
        }

        if (
          node.parent.type === "ClassDeclaration" ||
          node.parent.type === "ClassExpression" ||
          !constructsCallee(node)
        ) {
          context.report({ messageId: "throwNewError", node });

          return;
        }

        context.report({
          fix: (fixer) => fixer.insertTextBefore(node, "new "),
          messageId: "throwNewError",
          node,
        });
      },
    };
  },
  meta: {
    docs: {
      description,
    },
    fixable: "code",
    messages: {
      throwNewError: message,
    },
    schema: [],
    type: "problem",
  },
} as const;

export default throwNewError;
