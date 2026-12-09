import type { Context, Expression, Visitor } from "@bjornpagen/devtools/oxlint/rule";

/**
 * The rule summary exposed by Oxlint configuration and editor tooling.
 */
const description =
  "Fail with a tagged error class, never a bare `Error`, `RangeError` or `TypeError` or a class extending one.";

/**
 * The diagnostic.
 */
const message =
  "`{{name}}` has no tag a caller can match. Declare the failure with `Schema.TaggedError` (or `Data.TaggedError` where no Schema is loaded) and fail with that.";

/**
 * The built-in error constructors, by global name.
 */
const bareErrors: ReadonlySet<string> = new Set([
  "AggregateError",
  "Error",
  "EvalError",
  "RangeError",
  "ReferenceError",
  "SyntaxError",
  "TypeError",
  "URIError",
]);

/**
 * Reports `new Error(…)`, or `new` of any other built-in error constructor, and a class that
 * extends one. A failure a caller can tell apart is a tagged error: its `_tag` is what
 * `Effect.catchTag` and a `Match` read, and a bare error carries none. Its nodes are oxlint's own,
 * typed by the toolchain's rule types, so the plugin is the preset's `Plugin`.
 */
const noBareError = {
  /**
   * @param context Oxlint rule context for reporting diagnostics.
   * @returns Visitor that inspects `new` expressions and classes.
   */
  create(context: Context): Visitor {
    /**
     * @param node What a `new` constructs, or what a class, declared or written as an expression,
     *   extends, none where it extends nothing: reported where it is an identifier naming a
     *   built-in error.
     */
    const reportBare = (node: Expression | null): void => {
      if (node?.type === "Identifier" && bareErrors.has(node.name)) {
        context.report({ data: { name: node.name }, messageId: "noBareError", node });
      }
    };

    return {
      ClassDeclaration: (node) => {
        reportBare(node.superClass);
      },
      ClassExpression: (node) => {
        reportBare(node.superClass);
      },
      NewExpression: (node) => {
        reportBare(node.callee);
      },
    };
  },
  meta: {
    docs: {
      description,
    },
    messages: {
      noBareError: message,
    },
    schema: [],
    type: "problem",
  },
} as const;

export default noBareError;
