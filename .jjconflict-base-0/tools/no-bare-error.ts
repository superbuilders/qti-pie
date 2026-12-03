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
 * Give the built-in error a node names by its global name, if it names one.
 *
 * @param node - The constructed or extended expression, none where a class extends nothing.
 * @returns The name, or undefined for anything but an identifier naming a built-in error.
 */
const bareErrorOf = (node: Expression | null): string | undefined =>
  node?.type === "Identifier" && bareErrors.has(node.name) ? node.name : undefined;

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
     * @param superClass What a class, declared or written as an expression, extends, none where it
     *   extends nothing.
     */
    const checkExtended = (superClass: Expression | null): void => {
      const name = bareErrorOf(superClass);

      if (name !== undefined && superClass !== null) {
        context.report({ data: { name }, messageId: "noBareError", node: superClass });
      }
    };

    return {
      ClassDeclaration: (node) => {
        checkExtended(node.superClass);
      },
      ClassExpression: (node) => {
        checkExtended(node.superClass);
      },
      NewExpression: (node) => {
        const name = bareErrorOf(node.callee);

        if (name !== undefined) {
          context.report({ data: { name }, messageId: "noBareError", node: node.callee });
        }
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
